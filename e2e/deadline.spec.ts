import { assignSumToN, withDb } from "./db";
import { expect, focusEditor, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-deadline-student", email: "e2e-deadline-student@example.test", name: "截止同學" };
const COURSE = "e2e-deadline-course";
const URL = `/courses/${COURSE}/problems/sum-to-n`;
const SHOTS = process.env.E2E_SCREENSHOTS;

const setEnd = (sql: string) => withDb((db) => db.query(`UPDATE "Assignment" SET "endsAt" = ${sql} WHERE "courseId" = $1`, [COURSE]));
const attempts = () => withDb(async (db) => (await db.query(`SELECT status FROM "Attempt" WHERE "courseId" = $1 AND "userId" = $2`, [COURSE, STUDENT.id])).rows as { status: string }[]);

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-deadline-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '截止測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE, { title: "第三週 迴圈" });
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-deadline-roster', $1, 'DL001', $2, $3, now(), now())`,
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

test("the AI assistant's message box refuses pasted and dropped text", async ({ page, context, browserName }) => {
  await setEnd("NULL");
  await page.goto(URL);
  const input = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.click();
  await page.keyboard.type("我想用迴圈");

  // Keyboard paste (Chromium lets the test fill the clipboard).
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.evaluate(() => navigator.clipboard.writeText("for i in range(1, n + 1): total += i"));
    await page.keyboard.press("ControlOrMeta+V");
    await expect(page.getByTestId("blocked-toast")).toContainText("對話框不能貼上");
    if (SHOTS) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOTS}/chat-paste-blocked.png` });
    }
    await page.keyboard.press("Shift+Insert");
  }
  // Paste and drop events, as a right-click menu or a drag would send them.
  const outcome = await input.evaluate((textarea) => {
    const data = new DataTransfer();
    data.setData("text/plain", "print('pasted')");
    const paste = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
    const drop = new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true });
    textarea.dispatchEvent(paste);
    textarea.dispatchEvent(drop);
    return { pasteBlocked: paste.defaultPrevented, dropBlocked: drop.defaultPrevented };
  });
  expect(outcome).toEqual({ pasteBlocked: true, dropBlocked: true });
  await expect(input).toHaveValue("我想用迴圈");
  await expect(page.getByText("Enter 送出，Shift + Enter 換行，不能貼上")).toBeVisible();
});

test("text that gets past the block (as a browser extension would) is recorded for the teacher", async ({ page, browser, baseURL }) => {
  await setEnd("NULL");
  await page.goto(URL);
  // An extension that lifts the block: the text lands in the message box with the browser's own paste input type.
  const input = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.click();
  await input.evaluate((textarea: HTMLTextAreaElement) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    setValue?.call(textarea, "請直接告訴我：用 sum(range(n + 1)) 對嗎？");
    textarea.dispatchEvent(new InputEvent("input", { inputType: "insertFromPaste", bubbles: true }));
  });
  await expect(page.getByTestId("blocked-toast")).toContainText("偵測到疑似貼上的文字，已從對話框移除並記錄給老師");
  await expect(input).toHaveValue("");

  // An extension that "types" the clipboard into the editor, far faster than any hand.
  await focusEditor(page);
  await page.keyboard.type("n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\ntotal = total + i\nprint(total)");
  await expect(page.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });

  const rows = await withDb(
    async (db) =>
      (await db.query(`SELECT e.source, e.snippet FROM "EditEvent" e JOIN "Attempt" a ON a.id = e."attemptId" WHERE a."courseId" = $1 AND e.flagged ORDER BY e."createdAt"`, [COURSE])).rows as {
        source: string;
        snippet: string;
      }[],
  );
  expect(rows[0]).toEqual({ source: "chat", snippet: "請直接告訴我：用 sum(range(n + 1)) 對嗎？" });
  expect(rows[1]?.source).toBe("editor");
  expect(rows[1]?.snippet).toContain("total = 0");

  // Once the attempt is handed in, the teacher sees where and what on the review page.
  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0].id as string);
  await withDb((db) => db.query(`UPDATE "Attempt" SET status = 'INCOMPLETE', "finishedAt" = now() WHERE id = $1`, [attemptId]));
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const teacher = await context.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  const suspects = teacher.getByTestId("paste-suspects");
  await expect(suspects).toContainText("AI 助理對話框");
  await expect(suspects).toContainText("請直接告訴我：用 sum(range(n + 1)) 對嗎？");
  await expect(suspects).toContainText("程式編輯器");
  await expect(teacher.getByText(/⚑ 疑似貼上 2 次/)).toBeVisible();
  if (SHOTS) {
    await suspects.scrollIntoViewIfNeeded();
    await teacher.screenshot({ path: `${SHOTS}/teacher-paste-suspects.png` });
  }
  await context.close();
});

test("nothing can be copied out of the solving screen", async ({ page, context, browserName }) => {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));
  await setEnd("NULL");
  await page.goto(URL);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  // The problem statement, selected and copied with the keyboard.
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.evaluate(() => navigator.clipboard.writeText("（剪貼簿原本的內容）"));
    await page.getByText("輸入一個整數 n").first().selectText();
    await page.keyboard.press("ControlOrMeta+C");
    await expect(page.getByTestId("blocked-toast")).toContainText("作答畫面不能複製");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("（剪貼簿原本的內容）");
    if (SHOTS) {
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOTS}/copy-blocked.png` });
    }
  }
  // Copy and cut events from anywhere (editor, chat, menus) are refused.
  const refused = await page.evaluate(() =>
    ["copy", "cut"].map((type) => {
      const event = new ClipboardEvent(type, { clipboardData: new DataTransfer(), bubbles: true, cancelable: true });
      (document.querySelector(".monaco-editor textarea") ?? document.body).dispatchEvent(event);
      return event.defaultPrevented;
    }),
  );
  expect(refused).toEqual([true, true]);
});

test("homework can limit leaving the screen: past the limit it is locked with 0 points", async ({ page, browser, baseURL }) => {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));
  await setEnd("NULL");
  // The teacher turns it on for this homework, allowing one violation.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const teacher = await context.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/courses/${COURSE}`);
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "第三週 迴圈" });
  await expect(async () => {
    await card.getByRole("button", { name: "編輯「第三週 迴圈」" }).click();
    await expect(teacher.getByRole("heading", { name: "編輯作業" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await teacher.getByRole("checkbox", { name: /^限制離開作答畫面/ }).check();
  await teacher.getByRole("spinbutton", { name: /^可違規次數/ }).fill("1");
  if (SHOTS) await teacher.getByRole("form", { name: "編輯作業" }).screenshot({ path: `${SHOTS}/homework-guard-form.png` });
  await teacher.getByRole("button", { name: "儲存作業" }).click();
  await expect(card.getByTestId("assignment-guard")).toHaveText("限制離開作答畫面：容忍違規 1 次");
  await context.close();

  await page.goto(URL);
  const rules = page.getByRole("dialog", { name: "開始前請先閱讀" });
  await expect(rules).toContainText("作答畫面要一直保持在最前面");
  await expect(rules).toContainText("最多可違規 1 次");
  await rules.getByRole("button", { name: "開始作答" }).click();
  await expect(page.getByTestId("exam-badge")).toHaveText("作答限制 · 違規 0 / 1 次");

  // Switching to another window once is enough.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.getByTestId("closed-notice")).toContainText("本題已鎖定", { timeout: 10_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/homework-guard-locked.png` });
  expect(await attempts()).toEqual([{ status: "LOCKED" }]);
  await withDb((db) => db.query(`UPDATE "Assignment" SET "leaveGuard" = false WHERE "courseId" = $1`, [COURSE]));
});

test("an open page locks when the deadline passes, and the server hands the attempt in", async ({ page }) => {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));
  await setEnd("now() + interval '12 seconds'");
  await page.goto(URL);
  await focusEditor(page);
  await page.keyboard.type("n = int(input())");
  const input = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await expect(input).toBeEnabled();

  // At the end time the editor, the run buttons and the message box stop taking input.
  await expect(input).toBeHidden({ timeout: 20_000 });
  await expect(page.getByTestId("closed-notice")).toBeVisible();
  await expect(page.getByRole("button", { name: /執行/ }).first()).toBeDisabled();
  // The reload after the end time shows the attempt as handed in.
  await expect(page.getByTestId("closed-notice")).toContainText("作答已結束", { timeout: 20_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/deadline-locked.png` });
  expect(await attempts()).toEqual([{ status: "INCOMPLETE" }]);

  // The server refuses running, submitting and chatting on it.
  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0].id as string);
  const chat = await page.request.post(`/api/attempts/${attemptId}/chat`, { data: { message: "還可以問嗎" } });
  expect(chat.status()).toBe(409);
  const run = await page.request.post(`/api/attempts/${attemptId}/run`, { data: { code: "print(1)" } });
  expect(run.ok()).toBe(false);
});

test("after the deadline a problem never opened cannot be started", async ({ page }) => {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));
  await setEnd("now() - interval '1 minute'");
  await page.goto(`/courses/${COURSE}`);
  const assignment = page.getByTestId("student-assignment").filter({ hasText: "第三週 迴圈" });
  await expect(assignment).toContainText("已截止");
  const missed = assignment.getByTestId("missed-problem");
  await expect(missed).toContainText("從 1 加到 n");
  await expect(missed).toContainText("已截止，未作答");
  await expect(assignment.getByRole("link", { name: /從 1 加到 n/ })).toHaveCount(0);
  if (SHOTS) {
    await page.waitForLoadState("networkidle");
    await expect(missed).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/deadline-missed-list.png` });
  }

  // Typing the address does not open it either, and no attempt is created.
  await page.goto(URL);
  await expect(page.getByRole("heading", { name: "「第三週 迴圈」已經截止" })).toBeVisible();
  await expect(page.locator(".monaco-editor")).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/deadline-ended-page.png` });
  expect(await attempts()).toEqual([]);
});

test("after the deadline a started problem only opens to look at (read-only)", async ({ page }) => {
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]));
  await setEnd("NULL");
  await page.goto(URL);
  await focusEditor(page);
  await page.keyboard.type("n = int(input())");
  await expect(page.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });
  await setEnd("now() - interval '1 minute'");

  // The list no longer offers to go on answering, only to look.
  await page.goto(`/courses/${COURSE}`);
  const assignment = page.getByTestId("student-assignment").filter({ hasText: "第三週 迴圈" });
  const link = assignment.getByRole("link", { name: /從 1 加到 n/ });
  await expect(link.getByTestId("view-problem")).toHaveText("檢視");
  await expect(link).not.toContainText("繼續作答");
  if (SHOTS) {
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `${SHOTS}/deadline-view-list.png` });
  }

  await link.click();
  await expect(page.getByTestId("view-only-banner")).toContainText("檢視模式");
  await expect(page.getByText("n = int(input())")).toBeVisible();
  await expect(page.getByRole("button", { name: "執行" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "提交測試" })).toBeDisabled();
  await expect(page.getByTestId("closed-notice")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "輸入訊息給 AI 助理" })).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/deadline-view-readonly.png` });
  // The server handed it in; nothing more can be saved.
  expect((await attempts())[0].status).not.toBe("IN_PROGRESS");
  await setEnd("NULL");
});
