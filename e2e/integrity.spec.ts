import { createHash } from "node:crypto";
import { assignSumToN, withDb } from "./db";
import { expect, focusEditor, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-integrity-student", email: "e2e-integrity-student@example.test", name: "防弊同學" };
const COURSE = "e2e-integrity-course";
const PATH = `/courses/${COURSE}/problems/sum-to-n`;
const SHOTS = process.env.E2E_SCREENSHOTS;
const CONFIG_KEY = "5f".repeat(32);

const attempts = () =>
  withDb(async (db) => (await db.query(`SELECT id, status, "leaveCount" FROM "Attempt" WHERE "courseId" = $1 AND "userId" = $2`, [COURSE, STUDENT.id])).rows as { id: string; status: string; leaveCount: number }[]);
const setAssignment = (sql: string) => withDb((db) => db.query(`UPDATE "Assignment" SET ${sql} WHERE "courseId" = $1`, [COURSE]));
const reset = () => withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-integrity-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '防弊測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE, { title: "期中考", mode: "EXAM" });
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-integrity-roster', $1, 'IN001', $2, $3, now(), now())`,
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

test.beforeEach(async ({ page, baseURL }) => {
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);
});

async function openAsTeacher(browser: import("@playwright/test").Browser, baseURL: string | undefined, attemptId: string) {
  // The review page shows finished attempts.
  await withDb((db) => db.query(`UPDATE "Attempt" SET status = 'INCOMPLETE', "finishedAt" = now() WHERE id = $1`, [attemptId]));
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const teacher = await context.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  return { context, teacher };
}

test("an extension that switches off the paste and copy blocks is caught and counted in an exam", async ({ page, browser, baseURL }) => {
  await reset();
  await setAssignment(`mode = 'EXAM', "leaveLimit" = 3, "sebOnly" = false, "sebConfigKey" = NULL`);
  // What paste-unblocking extensions do: stop the page's own listeners before they run.
  await page.addInitScript(() => {
    for (const type of ["paste", "copy"]) window.addEventListener(type, (event) => event.stopImmediatePropagation(), true);
  });
  await page.goto(PATH);
  await page.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
  const warning = page.getByRole("alertdialog", { name: "偵測到禁止複製貼上的功能被關閉" });
  await expect(warning).toContainText("已記錄第 1 次違規（上限 3 次）", { timeout: 15_000 });
  await expect(warning).toContainText("請停用瀏覽器外掛後重新整理");
  await expect(page.getByTestId("exam-badge")).toContainText("違規 1 / 3 次", { timeout: 10_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/tamper-student.png` });
  const [attempt] = await attempts();
  expect(attempt.leaveCount).toBe(1);
  const events = await withDb(async (db) => (await db.query(`SELECT kind, detail FROM "ExamEvent" WHERE "attemptId" = $1 ORDER BY "createdAt"`, [attempt.id])).rows as { kind: string; detail: string }[]);
  // One switched-off block is one violation, however many places it breaks.
  expect(events).toEqual([{ kind: "tamper", detail: "程式編輯器的禁止貼上失效；AI 助理對話框的禁止貼上失效；作答畫面的禁止複製失效" }]);

  const { context, teacher } = await openAsTeacher(browser, baseURL, attempt.id);
  const record = teacher.getByTestId("exam-events");
  await expect(record).toContainText("防複製貼上的保護被移除或改寫");
  await expect(record).toContainText("程式編輯器的禁止貼上失效");
  if (SHOTS) {
    await record.scrollIntoViewIfNeeded();
    await teacher.screenshot({ path: `${SHOTS}/tamper-teacher.png` });
  }
  await context.close();
});

test("normal students raise nothing, and homework keeps findings for the teacher without counting them", async ({ page }) => {
  await reset();
  await setAssignment(`mode = 'HOMEWORK', "leaveGuard" = false`);
  await page.goto(PATH);
  await focusEditor(page);
  await page.keyboard.type("n = 1");
  // Past the first check (3 s): nothing found.
  await page.waitForTimeout(4_500);
  await expect(page.getByTestId("blocked-toast")).toHaveCount(0);
  const [attempt] = await attempts();
  expect(await withDb(async (db) => (await db.query(`SELECT count(*)::int AS n FROM "ExamEvent" WHERE "attemptId" = $1`, [attempt.id])).rows[0].n)).toBe(0);

  // An automated browser reported in homework: kept, not counted.
  const response = await page.request.post(`/api/attempts/${attempt.id}/integrity`, { data: { kind: "automation", detail: "navigator.webdriver 為 true（瀏覽器由自動化程式控制）" } });
  expect(await response.json()).toEqual({ recorded: true });
  expect((await attempts())[0]).toMatchObject({ status: "IN_PROGRESS", leaveCount: 0 });
});

test("the teacher replays how the code was typed, with typing statistics", async ({ page, browser, baseURL }) => {
  await reset();
  await setAssignment(`mode = 'HOMEWORK', "leaveGuard" = false`);
  await page.goto(PATH);
  await focusEditor(page);
  await page.keyboard.type("n = int(input())\nprint(n)", { delay: 30 });
  await page.keyboard.press("Backspace");
  await page.keyboard.type("n * (n + 1) // 2)", { delay: 30 });
  await expect(page.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });
  const [attempt] = await attempts();
  const finalCode = await withDb(async (db) => (await db.query(`SELECT code FROM "Attempt" WHERE id = $1`, [attempt.id])).rows[0].code as string);

  const { context, teacher } = await openAsTeacher(browser, baseURL, attempt.id);
  const replay = teacher.getByTestId("typing-replay");
  await expect(replay).toBeVisible();
  // The full replay rebuilds exactly the final code (no warning shown).
  await expect(replay.getByTestId("replay-code")).toHaveText(finalCode);
  await expect(replay).not.toContainText("回放的結果和最終程式碼不完全一樣");
  await expect(teacher.getByTestId("typing-stats")).toContainText("刪除");
  // Back to the start, then step forward.
  await replay.getByRole("slider", { name: "回放位置" }).fill("0");
  await expect(replay.getByTestId("replay-code")).toHaveText("（空白）");
  await replay.getByRole("button", { name: "下一步" }).click();
  await expect(replay.getByTestId("replay-code")).toHaveText("n");
  await replay.getByRole("slider", { name: "回放位置" }).fill("10");
  await expect(replay.getByTestId("replay-code")).toContainText("n = int(");
  await expect(replay.getByTestId("replay-position")).toContainText("第 10 /");
  if (SHOTS) {
    await teacher.getByRole("heading", { name: "打字過程" }).scrollIntoViewIfNeeded();
    await teacher.screenshot({ path: `${SHOTS}/typing-replay.png` });
  }
  await context.close();
});

test("an exam that allows only Safe Exam Browser refuses other browsers and checks SEB's Config Key", async ({ page, browser, baseURL }) => {
  await reset();
  await setAssignment(`mode = 'EXAM', "leaveLimit" = 3, "leaveGuard" = true, "sebOnly" = false, "sebConfigKey" = NULL`);
  // The teacher turns it on in the exam's settings.
  const teacherContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const teacher = await teacherContext.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/courses/${COURSE}`);
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "期中考" });
  await expect(async () => {
    await card.getByRole("button", { name: "編輯「期中考」" }).click();
    await expect(teacher.getByRole("heading", { name: "編輯作業" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await teacher.getByRole("checkbox", { name: /^只能用 Safe Exam Browser 作答/ }).check();
  await teacher.getByRole("textbox", { name: /^Config Key/ }).fill("not a key");
  await teacher.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByText("Config Key 要是 64 個英數字")).toBeVisible();
  await teacher.getByRole("textbox", { name: /^Config Key/ }).fill(CONFIG_KEY.toUpperCase());
  await teacher.getByText("怎麼設定 Safe Exam Browser").click();
  if (SHOTS) await teacher.getByRole("form", { name: "編輯作業" }).screenshot({ path: `${SHOTS}/seb-form.png` });
  await teacher.getByRole("button", { name: "儲存作業" }).click();
  await expect(card.getByTestId("assignment-seb")).toHaveText("只能用 Safe Exam Browser 作答（驗證 Config Key）");
  await teacherContext.close();

  // A normal browser sees why, not the problem.
  await page.goto(PATH);
  await expect(page.getByTestId("seb-required")).toContainText("「期中考」只能用 Safe Exam Browser 作答");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/seb-required.png` });
  expect(await attempts()).toEqual([]);

  // SEB with the exam's configuration: its header hashes the URL it asks for with the Config Key.
  const sebContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const seb = await sebContext.newPage();
  await signIn(seb, baseURL ?? "http://localhost:3100", STUDENT);
  const url = `${baseURL ?? "http://localhost:3100"}${PATH}`;
  await seb.setExtraHTTPHeaders({ "X-SafeExamBrowser-ConfigKeyHash": createHash("sha256").update(url + CONFIG_KEY).digest("hex") });
  await seb.goto(url);
  await seb.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
  await focusEditor(seb);
  await seb.keyboard.type("n = 1");
  // Its API calls carry a header for the page's URL, not theirs: the page's cookie lets them through.
  await expect(seb.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });
  const [attempt] = await attempts();
  expect(await withDb(async (db) => (await db.query(`SELECT code FROM "Attempt" WHERE id = $1`, [attempt.id])).rows[0].code)).toBe("n = 1");

  // The student's other browser cannot answer through the API either.
  const refused = await page.request.post(`/api/attempts/${attempt.id}/autosave`, { data: { code: "print(1)", edits: [] } });
  expect(refused.status()).toBe(403);
  expect(await refused.json()).toMatchObject({ error: "這份考試只能用 Safe Exam Browser 作答" });
  await sebContext.close();
  await setAssignment(`"sebOnly" = false, "sebConfigKey" = NULL`);
});
