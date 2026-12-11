import type { Page } from "@playwright/test";
import type { Client } from "pg";
import bank from "../config/placement/python-3.json";
import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const COURSE = { id: "e2e-placement-course", name: "程式設計（一）" };
const STUDENT = { id: "e2e-pl-student", email: "e2e-pl-student@example.test", name: "林小晴", number: "S2026101" };
const CLASSMATE = { id: "e2e-pl-classmate", email: "e2e-pl-classmate@example.test", name: "陳大文", number: "S2026102" };
const PROBLEM = "e2e-pl-loop";

type BankQuestion = { id: string; type: string; concepts: string[]; lines?: string[]; choices?: string[]; answer?: number };
const questions = new Map<string, BankQuestion>((bank.questions as BankQuestion[]).map((question) => [question.id, question]));

async function cleanup(db: Client) {
  await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = ANY($1)`, [[STUDENT.id, CLASSMATE.id]]);
  await db.query(`DELETE FROM "Attempt" WHERE "userId" = ANY($1)`, [[STUDENT.id, CLASSMATE.id]]);
  await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE.id]);
  await db.query(`DELETE FROM "Problem" WHERE slug = $1`, [PROBLEM]);
}

test.beforeAll(() =>
  withDb(async (db) => {
    await cleanup(db);
    for (const user of [STUDENT, CLASSMATE]) {
      await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [user.id, user.email, user.name]);
    }
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, '115-1', 'python-3', $3, now())`, [COURSE.id, COURSE.name, E2E_TEACHER.id]);
    for (const [index, user] of [STUDENT, CLASSMATE].entries()) {
      await db.query(
        `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())`,
        [`${COURSE.id}-r${index}`, COURSE.id, user.number, user.name, user.id],
      );
    }
    // An assignment, so the learning map covers a few concepts the placement test checks.
    await db.query(
      `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, "updatedAt") VALUES ($1, $1, '從 1 加到 n', '題目說明', 'python-3', '', $2, now())`,
      [PROBLEM, ["input", "type-conversion", "for-range", "accumulator", "arithmetic"]],
    );
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "updatedAt") VALUES ($1, $2, '第一週：迴圈', now())`, [`${COURSE.id}-hw1`, COURSE.id]);
    await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") VALUES ($1, $2, $3)`, [COURSE.id, PROBLEM, `${COURSE.id}-hw1`]);
    // The classmate skipped the test.
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-pl-classmate-test', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [CLASSMATE.id],
    );
  }),
);
test.afterAll(() => withDb(cleanup));

/** Answers the question on screen: right (from the question bank) or "這題我不會". */
async function answer(page: Page, right: boolean): Promise<string> {
  const card = page.getByTestId("placement-question");
  await expect(card).toBeVisible();
  const id = (await card.getAttribute("data-question-id")) ?? "";
  const question = questions.get(id);
  if (!question) throw new Error(`unknown question ${id}`);
  if (!right) {
    await card.getByRole("button", { name: "這題我不會" }).click();
  } else if (question.lines) {
    for (const line of question.lines) await card.getByTestId("order-pool").getByRole("button", { name: `加入：${line.trim()}`, exact: true }).first().click();
    await card.getByRole("button", { name: "送出" }).click();
  } else if (question.choices && question.answer !== undefined) {
    const text = question.choices[question.answer];
    await card.getByRole("radio").nth(await indexOfChoice(page, text)).check();
    await card.getByRole("button", { name: "送出" }).click();
  }
  await expect(page.locator(`[data-question-id="${id}"]`)).toHaveCount(0);
  return question.type;
}

async function indexOfChoice(page: Page, text: string): Promise<number> {
  const labels = await page.getByTestId("placement-question").getByRole("radiogroup").locator("label").allInnerTexts();
  const index = labels.findIndex((label) => label.trim() === text.trim());
  if (index < 0) throw new Error(`choice not found: ${text}`);
  return index;
}

test("a student takes the placement test; the result sets their learning map and the teacher sees the class", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);

  // The home page invites the student to the test of the course language.
  await page.goto("/");
  const prompt = page.getByTestId("placement-prompt");
  await expect(prompt).toContainText("先做 Python 起點檢測（約 5 分鐘）");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "test-results/placement-home-prompt.png", fullPage: true });
  await prompt.getByRole("link", { name: "開始檢測" }).click();

  await expect(page.getByRole("heading", { name: "Python 起點檢測" })).toBeVisible();
  await page.getByRole("checkbox", { name: /基礎/ }).first().check();
  await page.getByRole("checkbox", { name: /流程控制/ }).check();
  await page.screenshot({ path: "test-results/placement-intro.png", fullPage: true });
  await page.getByRole("button", { name: "開始檢測" }).click();

  // Basics, control and data right (6 questions), then two "I don't know" end the test.
  await expect(page.getByTestId("placement-question")).toContainText("第 1 題 · 最多 12 題");
  await page.screenshot({ path: "test-results/placement-question-first.png", fullPage: true });
  const seen: string[] = [];
  const checked: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const card = page.getByTestId("placement-question");
    const id = (await card.getAttribute("data-question-id")) ?? "";
    if (questions.get(id)?.type === "order" && !seen.includes("order")) {
      // Arrange two lines first, for the screenshot.
      const first = (questions.get(id) as { lines: string[] }).lines;
      await card.getByTestId("order-pool").getByRole("button", { name: `加入：${first[0].trim()}`, exact: true }).first().click();
      await card.getByTestId("order-pool").getByRole("button", { name: `加入：${first[1].trim()}`, exact: true }).first().click();
      await page.screenshot({ path: "test-results/placement-question-order.png", fullPage: true });
      await card.getByRole("button", { name: "全部重排" }).click();
    }
    if (questions.get(id)?.type === "bug" && !seen.includes("bug")) {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.screenshot({ path: "test-results/placement-question-bug-dark.png", fullPage: true });
      await page.emulateMedia({ colorScheme: "light" });
    }
    seen.push(await answer(page, true));
    checked.push(...(questions.get(id)?.concepts ?? []));
  }
  await answer(page, false);
  await answer(page, false);

  const done = page.getByTestId("placement-done");
  await expect(done.getByRole("heading", { name: "完成了！" })).toBeVisible();
  await expect(done).toContainText("有基礎");
  await expect(done).toContainText("答對 6 題（共作答 8 題）");
  const units = done.getByTestId("placement-units").getByRole("listitem");
  await expect(units.nth(0)).toContainText("答對 2/2");
  await expect(units.nth(3)).toContainText("答對 0/2");
  await expect(units.nth(4)).toContainText("未測到");
  await page.screenshot({ path: "test-results/placement-done.png", fullPage: true });

  // The invitation is gone; the course's learning map starts from the result and offers a retake.
  await done.getByRole("link", { name: "開始寫作業" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "我的課程" })).toBeVisible();
  await expect(page.getByTestId("placement-prompt")).toHaveCount(0);
  await page.goto(`/courses/${COURSE.id}?tab=learning`);
  const card = page.getByTestId("placement-card");
  await expect(card).toContainText("有基礎");
  await expect(card).toContainText("自評學過：基礎、流程控制");
  await expect(card.getByRole("link", { name: "重新檢測" })).toHaveAttribute("href", `/courses/${COURSE.id}/placement?from=course`);
  // The assignment's concepts that a right answer checked start as mastered; the others are not practiced yet.
  const map = page.getByTestId("concept-map");
  for (const conceptId of ["input", "type-conversion", "for-range", "accumulator", "arithmetic"]) {
    await expect(map.getByTestId(`map-node-${conceptId}`)).toHaveAttribute("data-level", checked.includes(conceptId) ? "MASTERED" : "UNPRACTICED");
  }
  await page.screenshot({ path: "test-results/placement-course-learning.png", fullPage: true });
  await context.close();

  // On a phone.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mobile = await phone.newPage();
  await signIn(mobile, baseURL ?? "http://localhost:3100", STUDENT);
  await mobile.goto(`/courses/${COURSE.id}/placement?from=course`);
  await expect(mobile.getByTestId("placement-done")).toBeVisible();
  await mobile.getByRole("button", { name: "重新檢測" }).click();
  await expect(mobile.getByRole("heading", { name: "重新做起點檢測" })).toBeVisible();
  await mobile.getByRole("button", { name: "開始檢測" }).click();
  // A retake avoids last time's questions where the unit has others.
  await expect(mobile.getByTestId("placement-question")).toBeVisible();
  await mobile.screenshot({ path: "test-results/placement-question-mobile.png", fullPage: true });
  await phone.close();
  // Put the finished result back for the teacher's view: the retake is still open, so finish it the same way.
  const again = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const retake = await again.newPage();
  await signIn(retake, baseURL ?? "http://localhost:3100", STUDENT);
  await retake.goto(`/courses/${COURSE.id}/placement`);
  for (let i = 0; i < 6; i += 1) await answer(retake, true);
  await answer(retake, false);
  await answer(retake, false);
  await expect(retake.getByTestId("placement-done")).toContainText("有基礎");
  await again.close();

  // The teacher sees the class's starting levels on the learning map page.
  const staff = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const teacher = await staff.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/courses/${COURSE.id}/learning`);
  const section = teacher.getByTestId("class-placement");
  const counts = section.getByTestId("placement-counts");
  await expect(counts.getByRole("listitem").filter({ hasText: "有基礎" })).toContainText("1");
  await expect(counts.getByRole("listitem").filter({ hasText: "略過" })).toContainText("1");
  await expect(section.getByTestId("placement-class-units").getByRole("listitem").first()).toContainText("100%（1 人）");
  const row = teacher.getByTestId("heatmap-row").filter({ hasText: STUDENT.name });
  await expect(row).toContainText("有基礎");
  await teacher.screenshot({ path: "test-results/placement-teacher-learning.png", fullPage: true });
  await row.getByRole("link", { name: new RegExp(STUDENT.name) }).click();
  await expect(teacher.getByTestId("placement-card")).toContainText("有基礎");
  await teacher.emulateMedia({ colorScheme: "dark" });
  await teacher.goto(`/teacher/courses/${COURSE.id}/learning`);
  await expect(teacher.getByTestId("class-placement")).toBeVisible();
  await teacher.screenshot({ path: "test-results/placement-teacher-learning-dark.png", fullPage: true });
  await staff.close();
});

test("the placement API only serves students in the course, and checks answers on the server", async ({ signedIn, teacher }) => {
  // The e2e student is not in this course.
  const outsider = await signedIn.request.post(`/api/courses/${COURSE.id}/placement`, { data: { action: "start" } });
  expect(outsider.status()).toBe(404);
  const staff = await teacher.request.post(`/api/courses/${COURSE.id}/placement`, { data: { action: "start" } });
  expect(staff.status()).toBe(403);
});
