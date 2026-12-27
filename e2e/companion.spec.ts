import type { Page } from "@playwright/test";
import type { Client } from "pg";
import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const COURSE = { id: "e2e-companion", name: "程式設計（夥伴）" };
const STUDENTS = [
  { id: "e2e-cp-1", email: "e2e-cp-1@example.test", name: "陳一心", number: "C001" },
  { id: "e2e-cp-2", email: "e2e-cp-2@example.test", name: "林二寶", number: "C002" },
  { id: "e2e-cp-3", email: "e2e-cp-3@example.test", name: "王三思", number: "C003" },
];
const [NEW, TOP, OTHER] = STUDENTS;
const DONE = "e2e-cp-loop";
const OPEN = "e2e-cp-dict";
const EXAM = "e2e-cp-exam";

async function cleanup(db: Client) {
  await db.query(`DELETE FROM "Attempt" WHERE "userId" = ANY($1)`, [STUDENTS.map((student) => student.id)]);
  await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE.id]);
  await db.query(`DELETE FROM "Problem" WHERE slug = ANY($1)`, [[DONE, OPEN, EXAM]]);
  await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = ANY($1)`, [STUDENTS.map((student) => student.id)]);
}

test.beforeAll(() =>
  withDb(async (db) => {
    await cleanup(db);
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, '115-1', 'python-3', $3, now())`, [COURSE.id, COURSE.name, E2E_TEACHER.id]);
    for (const student of STUDENTS) {
      await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [student.id, student.email, student.name]);
      await db.query(`INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())`, [`${student.id}-r`, COURSE.id, student.number, student.name, student.id]);
    }
    for (const [slug, title, concepts, difficulty] of [
      [DONE, "從 1 加到 n", ["for-range", "accumulator"], 2],
      [OPEN, "單字次數統計", ["dicts"], 3],
      [EXAM, "期中考題", ["conditionals"], 3],
    ] as const) {
      await db.query(
        `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, difficulty, "updatedAt") VALUES ($1, $1, $2, '題目說明', 'python-3', '', $3, $4, now())`,
        [slug, title, concepts, difficulty],
      );
    }
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "updatedAt") VALUES ('e2e-cp-hw', $1, '第一週', now())`, [COURSE.id]);
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, mode, "startsAt", "endsAt", "updatedAt") VALUES ('e2e-cp-mid', $1, '期中考', 'EXAM', now() - interval '3 days', now() - interval '2 days', now())`, [COURSE.id]);
    await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") VALUES ($1, $2, 'e2e-cp-hw'), ($1, $3, 'e2e-cp-hw'), ($1, $4, 'e2e-cp-mid')`, [COURSE.id, DONE, OPEN, EXAM]);
    // Work done before the companion was chosen counts.
    await db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, stage, "startedAt", "finishedAt", "updatedAt") VALUES ('e2e-cp-a1', $1, $2, $3, 'COMPLETED', 5, now() - interval '4 days', now() - interval '4 days', now())`,
      [NEW.id, DONE, COURSE.id],
    );
    // Exam results: the first is 0 (never opened), the others 95 and 88. The last is not published yet.
    for (const [student, total, status] of [[TOP, 95, "PUBLISHED"], [OTHER, 88, "TEACHER_CONFIRMED"]] as const) {
      const attempt = `${student.id}-exam`;
      await db.query(`INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, "startedAt", "finishedAt", "updatedAt") VALUES ($1, $2, $3, $4, 'COMPLETED', now() - interval '60 hours', now() - interval '59 hours', now())`, [attempt, student.id, EXAM, COURSE.id]);
      await db.query(`INSERT INTO "Grade" (id, "attemptId", version, status, total, "updatedAt") VALUES ($1, $1, 1, $2, $3, now())`, [attempt, status, total]);
      await db.query(`INSERT INTO "Companion" (id, "userId", "courseId", species, name, stage, "stageSeen", "updatedAt") VALUES ($1, $1, $2, $3, $4, 3, 3, now())`, [student.id, COURSE.id, student === TOP ? "star-fox" : "cloud-dragon", student === TOP ? "小星" : "阿雲"]);
    }
  }),
);
test.afterAll(() => withDb(cleanup));

const view = (page: Page) => page.getByTestId("companion-view");

/** Answers 提交測試 in the browser, so the celebration does not need a code runner. */
async function fakeSubmits(page: Page, results: number[]) {
  await page.route("**/api/attempts/*/submit", async (route) => {
    const passed = results.shift() ?? 0;
    const cases = Array.from({ length: 5 }, (_, index) => ({ index: index + 1, verdict: index < passed ? "accepted" : "wrong_answer", ...(index < passed ? {} : { mismatch: { kind: "numbers_differ", firstDiffLine: 1 } }) }));
    await route.fulfill({ json: { kind: "submit", passed, total: 5, createdAt: new Date().toISOString(), cases } });
  });
}

test("a student chooses a companion, hatches it and sees earlier work counted", async ({ page, baseURL }) => {
  await signIn(page, baseURL ?? "", NEW);
  await page.goto(`/courses/${COURSE.id}`);
  await page.getByTestId("companion-invite").getByRole("link", { name: "選夥伴" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "選一位陪你學程式的夥伴" })).toBeVisible();
  await expect(view(page)).toHaveAttribute("data-mode", "3d");
  await page.getByRole("radio", { name: /雲龍/ }).check({ force: true });
  await expect(view(page)).toHaveAttribute("data-species", "cloud-dragon");
  await page.getByRole("button", { name: "神獸級完全體" }).click();
  await expect(view(page)).toHaveAttribute("data-stage", "4");
  await expect(view(page)).toHaveAttribute("data-mode", "3d");
  await page.screenshot({ path: "test-results/companion-choose.png", fullPage: true });
  await page.getByLabel(/幫夥伴取名字/).fill("小雲");
  await page.getByRole("button", { name: "選雲龍當夥伴" }).click();

  // Still an egg, with the finished problem already counted: 40 for two stars, and two concepts mastered.
  const mine = page.getByTestId("my-companion");
  await expect(mine.getByTestId("companion-stage")).toHaveText("雲龍 · 蛋");
  await expect(mine.getByTestId("companion-xp")).toHaveText("120");
  await expect(page.getByTestId("companion-invite")).toHaveCount(0);
  await mine.getByRole("link", { name: "去做起點檢測" }).click();
  await page.getByRole("button", { name: "先略過" }).click();
  await page.waitForURL((url) => !url.pathname.endsWith("/placement"));
  const watched = page.waitForResponse((response) => response.request().method() === "PATCH" && Boolean(response.request().postData()?.includes("stageSeen")));
  await page.goto(`/courses/${COURSE.id}?tab=companion`);
  await expect(mine.getByTestId("evolved")).toHaveText("小雲孵化了！");
  await watched;
  await expect(mine.getByTestId("companion-stage")).toHaveText("雲龍 · 幼年");
  await expect(mine.getByTestId("next-stage")).toContainText("120 / 1,000");
  // An exam that was missed is 0 and shows as such.
  await expect(mine.getByTestId("mythic-xp")).toHaveText("0");

  // The evolution plays once; the name can be changed.
  await page.reload();
  await expect(mine.getByTestId("companion-stage")).toBeVisible();
  await expect(mine.getByTestId("evolved")).toHaveCount(0);
  await mine.getByRole("button", { name: "改名" }).click();
  await mine.getByLabel("夥伴的名字").fill("雲朵");
  await mine.getByRole("button", { name: "儲存" }).click();
  await expect(mine.getByRole("heading", { name: "雲朵" })).toBeVisible();

  // Chosen once: the page leads back.
  await page.goto(`/courses/${COURSE.id}/companion`);
  await expect(page).toHaveURL(/tab=companion/);
});

test("the companion celebrates a passed submission and folds away", async ({ page, baseURL }) => {
  await signIn(page, baseURL ?? "", NEW);
  await fakeSubmits(page, [1, 3, 2, 5, 5]);
  await page.goto(`/courses/${COURSE.id}/problems/${OPEN}`);
  const panel = page.getByTestId("companion-panel");
  const words = page.getByTestId("companion-words");
  const submit = page.getByRole("button", { name: "提交測試" });
  await expect(panel).toBeVisible();
  await expect(view(page)).toHaveAttribute("data-mode", "3d");

  await submit.click();
  await expect(page.getByText("1/5")).toBeVisible();
  // The first result has nothing to compare with: no comment.
  await expect(panel).toHaveAttribute("data-moment", "");
  await submit.click();
  await expect(words).toHaveText("比上次多通過 2 筆，繼續！");
  await submit.click();
  await expect(panel).toHaveAttribute("data-moment", "");
  // Three failures before this pass: the special celebration.
  await submit.click();
  await expect(panel).toHaveAttribute("data-moment", "celebrate-special");
  await expect(words).toHaveText("試了這麼多次都沒放棄，終於全部通過了！");
  await page.getByRole("button", { name: "略過動畫" }).click();
  await expect(panel).toHaveAttribute("data-moment", "");
  await submit.click();
  await expect(words).toHaveText("還是全部通過，很穩！");

  await page.getByLabel("輸入訊息給 AI 助理").focus();
  await expect(view(page)).toHaveAttribute("data-action", "listen");

  await page.getByRole("button", { name: "收合夥伴" }).click();
  await expect(view(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "展開夥伴" })).toBeVisible();
});

test("less motion shows the picture; exams have no companion", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await signIn(page, baseURL ?? "", NEW);
  await fakeSubmits(page, [5]);
  await page.goto(`/courses/${COURSE.id}/problems/${OPEN}`);
  await expect(view(page)).toHaveAttribute("data-mode", "image");
  await page.getByRole("button", { name: "提交測試" }).click();
  await expect(page.getByTestId("companion-words")).toContainText("通過");
  await expect(view(page).locator("canvas")).toHaveCount(0);
  await context.close();

  // The ended exam, opened to look back at it.
  const other = await browser.newContext();
  const exam = await other.newPage();
  await signIn(exam, baseURL ?? "", TOP);
  await exam.goto(`/courses/${COURSE.id}/problems/${EXAM}`);
  await expect(exam.getByTestId("view-only-banner")).toBeVisible();
  await expect(exam.getByTestId("companion-panel")).toHaveCount(0);
  await other.close();
});

test("the teacher settles the mythic stage once, after every exam grade is published", async ({ teacher, browser, baseURL }) => {
  await teacher.goto(`/teacher/courses/${COURSE.id}/learning`);
  await teacher.getByRole("link", { name: "學習夥伴與神獸結算" }).click();
  const settle = teacher.getByTestId("mythic-settle");
  await expect(settle).toContainText("期中考（1 人）");
  await expect(settle.getByRole("button", { name: "結算神獸" })).toBeDisabled();

  await withDb((db) => db.query(`UPDATE "Grade" SET status = 'PUBLISHED' WHERE id = $1`, [`${OTHER.id}-exam`]));
  await teacher.reload();
  const rows = teacher.getByTestId("mythic-row");
  await expect(rows.first()).toContainText(TOP.name);
  await expect(rows.first()).toContainText("將入選");
  await expect(rows.filter({ hasText: OTHER.name })).toContainText("符合資格");
  await expect(rows.filter({ hasText: NEW.name })).toContainText("還不是完全體");
  await teacher.screenshot({ path: "test-results/companion-mythic-list.png", fullPage: true });

  await teacher.getByLabel(/本學期預計作業題數/).fill("40");
  await teacher.getByRole("button", { name: "儲存設定" }).click();
  await expect(teacher.getByTestId("mythic-settings").getByRole("status")).toHaveText("已儲存");

  await settle.getByRole("button", { name: "結算神獸" }).click();
  await expect(settle.getByRole("group", { name: "確認結算" })).toContainText(TOP.name);
  await settle.getByRole("button", { name: "確定結算" }).click();
  await expect(settle).toContainText("入選最低為 950 神獸經驗值");
  await expect(teacher.getByRole("button", { name: "儲存設定" })).toHaveCount(0);

  // A correction afterwards that reaches the lowest chosen result can be granted, past the quota.
  await withDb((db) => db.query(`INSERT INTO "Grade" (id, "attemptId", version, status, total, "updatedAt") VALUES ($1 || '-2', $1, 2, 'PUBLISHED', 96, now())`, [`${OTHER.id}-exam`]));
  await teacher.reload();
  await teacher.getByRole("button", { name: `補發神獸給${OTHER.name}` }).click();
  await expect(rows.filter({ hasText: OTHER.name })).toContainText("神獸");
  await expect(teacher.getByRole("button", { name: /補發/ })).toHaveCount(0);

  // The student sees the new stage and may show it to the class; it is private until then.
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, baseURL ?? "", TOP);
  await page.goto(`/courses/${COURSE.id}?tab=companion`);
  await expect(page.getByTestId("evolved")).toContainText("小星進化成神獸級完全體・天狐了！");
  await expect(page.getByTestId("mythic-card")).not.toContainText("阿雲");
  await expect(page.getByTestId("mythic-mark")).toHaveAttribute("data-lit", "true");
  const share = page.getByRole("checkbox", { name: /讓同班同學看到/ });
  await expect(share).not.toBeChecked();
  const saved = page.waitForResponse((response) => response.url().endsWith("/companion") && response.request().method() === "PATCH" && Boolean(response.request().postData()?.includes("mythicPublic")));
  await share.check();
  expect((await saved).ok()).toBe(true);
  await signIn(page, baseURL ?? "", NEW);
  await page.goto(`/courses/${COURSE.id}?tab=companion`);
  await expect(page.getByTestId("mythic-card")).toContainText(TOP.name);
  await expect(page.getByTestId("mythic-card")).not.toContainText(OTHER.name);
  await context.close();
});

test("companion routes refuse what is not allowed", async ({ page, signedIn, teacher }) => {
  const url = `/api/courses/${COURSE.id}/companion`;
  // Not in this course.
  expect((await signedIn.request.post(url, { data: { species: "star-fox", name: "小狐" } })).status()).toBe(404);
  expect((await teacher.request.post(url, { data: { species: "star-fox", name: "小狐" } })).status()).toBe(403);
  expect((await signedIn.request.post(`/api/teacher/courses/${COURSE.id}/mythic`, { data: { action: "settle", expected: [] } })).status()).toBe(403);
  expect((await teacher.request.post(`/api/teacher/courses/${COURSE.id}/mythic`, { data: { action: "settle", expected: [] } })).status()).toBe(409);
  await signIn(page, "http://localhost:3100", NEW);
  expect((await page.request.post(url, { data: { species: "star-fox", name: "小狐" } })).status()).toBe(409);
  // Only a mythic companion can be shown to the class.
  expect((await page.request.patch(url, { data: { mythicPublic: true } })).status()).toBe(400);
});
