import type { Browser, Page } from "@playwright/test";
import { withDb } from "./db";
import { expect, focusEditor, openCourseTab, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

// AI_PROVIDER=fake: the grader gives level 3 everywhere (75 points) with confidence 中 and no flags.
test.describe.configure({ mode: "serial" });

const COURSE = "e2e-auto";
const STUDENT = { id: "e2e-auto-student", email: "e2e-auto-student@example.test", name: "自動同學" };
const SHOTS = process.env.E2E_SCREENSHOTS;

async function resetAttempts() {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id]));
}

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-auto-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '自動套用班', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-auto-roster', $1, 'A001', $2, $3, now(), now())`,
      [COURSE, STUDENT.name, STUDENT.id],
    );
  });
});

test.afterAll(async () => {
  if (process.env.E2E_KEEP) return;
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
  });
});

async function studentPage(browser: Browser, baseURL: string | undefined): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);
  return page;
}

/** The student solves sum-to-n, talks to the assistant `messages` times, passes and finishes. */
async function solveAndFinish(page: Page, messages: string[]) {
  await page.goto(`/courses/${COURSE}/problems/sum-to-n`);
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("n = int(input())\nprint(n * (n + 1) // 2)");
  const box = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  for (const [index, text] of messages.entries()) {
    await box.fill(text);
    await box.press("Enter");
    await expect(page.getByTestId("chat-assistant")).toHaveCount(index + 2, { timeout: 15_000 });
  }
  await page.getByRole("button", { name: "提交測試" }).click();
  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "結束並送交" }).click();
  // A grade published right away replaces the closed notice with the grade.
  await expect(page.getByTestId("closed-notice").or(page.getByTestId("grade-card"))).toBeVisible();
}

async function attemptId(): Promise<string> {
  return withDb(async (db) => (await db.query<{ id: string }>(`SELECT id FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id])).rows[0].id);
}

async function gradeStatus(): Promise<string | null> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ status: string }>(
      `SELECT g.status FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1 ORDER BY g.version DESC LIMIT 1`,
      [STUDENT.id],
    );
    return rows[0]?.status ?? null;
  });
}

test("a teacher turns on applying AI grades directly in the assignment form", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  const form = teacher.getByRole("form", { name: "建立作業" });
  await form.getByRole("textbox", { name: "作業名稱" }).fill("第一週");
  await expect(form.getByTestId("auto-publish")).not.toBeChecked();
  await expect(form.getByRole("spinbutton", { name: "高分門檻（含）" })).toHaveCount(0);
  await form.getByTestId("auto-publish").check();
  await expect(form.getByRole("spinbutton", { name: "高分門檻（含）" })).toHaveValue("90");
  await expect(form.getByRole("spinbutton", { name: "低分門檻（含）" })).toHaveValue("50");
  await form.getByRole("button", { name: "加入「從 1 加到 n」" }).click();
  if (SHOTS) {
    const box = form.getByTestId("auto-publish-box");
    await box.screenshot({ path: `${SHOTS}/auto-publish-form.png` });
    await teacher.emulateMedia({ colorScheme: "dark" });
    await box.screenshot({ path: `${SHOTS}/auto-publish-form-dark.png` });
    await teacher.emulateMedia({ colorScheme: "light" });
  }
  // Thresholds in the wrong order are refused.
  await form.getByRole("spinbutton", { name: "低分門檻（含）" }).fill("95");
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(form.getByRole("alert")).toContainText("低分門檻要小於高分門檻");
  await form.getByRole("spinbutton", { name: "低分門檻（含）" }).fill("50");
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已建立「第一週」" })).toBeVisible();
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "第一週" });
  await expect(card.getByTestId("assignment-auto-publish")).toHaveText("直接套用 AI 評分（90 分以上、50 分以下或有疑慮的留給老師審核）");
  if (SHOTS) await card.screenshot({ path: `${SHOTS}/auto-publish-card.png` });
});

test("an ordinary AI grade is published right away and the student sees it", async ({ teacher, browser, baseURL }) => {
  await resetAttempts();
  const student = await studentPage(browser, baseURL);
  await solveAndFinish(student, ["我用公式 n(n+1)/2", "n 很大也不用迴圈，直接算"]);
  await expect.poll(gradeStatus, { timeout: 15_000 }).toBe("PUBLISHED");

  await student.reload();
  await expect(student.getByTestId("grade-card")).toContainText("75");

  await teacher.goto(`/teacher/courses/${COURSE}?tab=review`);
  const group = teacher.getByTestId("review-group");
  await expect(group.getByTestId("review-status-published")).toHaveText("已公佈1");
  await expect(group.getByTestId("review-status-ai-graded")).toHaveText("AI 已評0");
  await teacher.goto(`/teacher/attempts/${await attemptId()}`);
  await expect(teacher.getByTestId("auto-published")).toContainText("這份成績由 AI 評分直接公佈");
  await expect(teacher.getByText("直接套用 AI 評分，已公佈")).toBeVisible();
  if (SHOTS) await teacher.screenshot({ path: `${SHOTS}/auto-published-review.png`, fullPage: true });
  await student.context().close();
});

test("a grade with a concern stays for the teacher, with the reasons", async ({ teacher, browser, baseURL }) => {
  await resetAttempts();
  const student = await studentPage(browser, baseURL);
  // One message only: almost no conversation while solving.
  await solveAndFinish(student, ["我用公式"]);
  await expect.poll(gradeStatus, { timeout: 15_000 }).toBe("AI_GRADED");
  await student.reload();
  await expect(student.getByTestId("grade-card")).toHaveCount(0);

  await teacher.goto(`/teacher/courses/${COURSE}?tab=review`);
  const group = teacher.getByTestId("review-group");
  await expect(group.getByTestId("review-status-ai-graded")).toHaveText("AI 已評1");
  await group.getByTestId("review-problem").getByRole("button").click();
  await group.getByTestId("queue-row").filter({ hasText: STUDENT.name }).getByRole("link", { name: "審核" }).click();
  const held = teacher.getByTestId("auto-publish-held");
  await expect(held).toContainText("這份作業設定直接套用 AI 評分，這份留給你審核");
  await expect(held).toContainText("解題過程幾乎沒有和 AI 助理對話");
  if (SHOTS) await teacher.screenshot({ path: `${SHOTS}/auto-publish-held.png`, fullPage: true });
  await student.context().close();
});
