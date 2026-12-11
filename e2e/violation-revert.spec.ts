import { assignSumToN, withDb } from "./db";
import { editorText, expect, focusEditor, openCourseTab, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-violation-student", email: "e2e-violation-student@example.test", name: "違規同學" };
const COURSE = "e2e-violation-course";
const PATH = `/courses/${COURSE}/problems/sum-to-n`;
const SHOTS = process.env.E2E_SCREENSHOTS;

const attempts = () =>
  withDb(async (db) => (await db.query(`SELECT id, status, "leaveCount", code FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows as { id: string; status: string; leaveCount: number; code: string }[]);

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-violation-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '違規鎖定測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE, { title: "第一次小考", mode: "EXAM" });
    await db.query(`UPDATE "Assignment" SET "leaveLimit" = 3 WHERE "courseId" = $1`, [COURSE]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-violation-roster', $1, 'V001', $2, $3, now(), now())`,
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

/** 61 characters, none of them brackets (Monaco would close those itself): more than a hand types in 2 seconds. */
const BURST = "total = n + n * n - n * n + n * 2 - n * 2 + 0 + 1 - 1 + 2 - 2";

test("each violation warns, puts the work back and says what is left; at the limit the problem locks and the teacher unlocks it from the list", async ({ page, browser, baseURL }) => {
  expect(BURST.length).toBe(61);
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);
  await page.goto(PATH);
  const rules = page.getByRole("dialog", { name: "開始前請先閱讀" });
  await expect(rules).toContainText("程式回到異常發生前的狀態");
  await expect(rules).toContainText("不能再作答與提交");
  await rules.getByRole("button", { name: "開始考試" }).click();

  // The student's own typing, then (2.5 s later) text arriving faster than any hand: an extension typing the clipboard.
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("n = int(input())", { delay: 40 });
  await page.waitForTimeout(2_500);
  await page.keyboard.press("Enter");
  await page.keyboard.type(BURST);

  const warning = page.getByTestId("violation-warning");
  await expect(warning).toContainText("偵測到疑似貼上的文字");
  await expect(warning).toContainText("已記錄第 1 次違規（上限 3 次）");
  await expect(warning).toContainText("疑似貼上的內容已移除");
  await expect(warning).toContainText("還可違規 2 次；達到 3 次時本題會鎖定，不能再作答與提交");
  await expect.poll(() => editorText(page)).toBe("n = int(input())");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/paste-reverted-warning.png` });
  await warning.getByRole("button", { name: "我知道了，回到考試" }).click();
  await expect(page.getByTestId("exam-badge")).toContainText("違規 1 / 3 次");
  // Ctrl+Z cannot bring the removed text back.
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+Z");
  await expect.poll(() => editorText(page)).toBe("n = int(input())");
  await expect(page.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });
  expect((await attempts())[0].code).toBe("n = int(input())");

  // Text pasted into the assistant's box through an extension: taken out of the box and counted.
  const input = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await page.waitForTimeout(2_100); // the same kind closer together counts once
  await input.click();
  await page.keyboard.type("我想問", { delay: 40 });
  await input.evaluate((textarea: HTMLTextAreaElement) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    setValue?.call(textarea, "我想問print(sum(range(int(input()) + 1)))");
    textarea.dispatchEvent(new InputEvent("input", { inputType: "insertFromPaste", bubbles: true }));
  });
  await expect(warning).toContainText("已記錄第 2 次違規（上限 3 次）");
  await expect(warning).toContainText("還可違規 1 次");
  await expect(input).toHaveValue("我想問");
  await warning.getByRole("button", { name: "我知道了，回到考試" }).click();

  // Switching to another window is the third: the problem locks and cannot be answered or submitted.
  await page.waitForTimeout(2_100);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  const locked = page.getByRole("alertdialog", { name: "本題已鎖定" });
  await expect(locked).toContainText("違規次數已達 3 次，本題已鎖定，不能再作答與提交");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/locked-student.png` });
  await locked.getByRole("button", { name: "我知道了" }).click();
  await expect(page.getByTestId("closed-notice")).toContainText("本題已鎖定");
  await expect(page.getByRole("button", { name: "提交測試" })).toBeDisabled();
  const [attempt] = await attempts();
  expect(attempt).toMatchObject({ status: "LOCKED", leaveCount: 3 });
  const submit = await page.request.post(`/api/attempts/${attempt.id}/submit`, { data: { code: "print(1)" } });
  expect(submit.ok()).toBe(false);

  // The teacher sees who is locked in which exam, and why, on the course's review tab, and unlocks there.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const teacher = await context.newPage();
  await signIn(teacher, baseURL ?? "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await teacher.goto(`/teacher/courses/${COURSE}?tab=review`);
  const list = teacher.getByTestId("locked-attempts");
  await expect(list).toContainText("被鎖定的作答 1 份");
  await expect(list).toContainText("第一次小考");
  const row = list.getByTestId("locked-row");
  await expect(row).toContainText("V001");
  await expect(row).toContainText("違規同學");
  await expect(row).toContainText("違規 3 / 3 次（疑似貼上 2、切換視窗 1）");
  if (SHOTS) {
    await teacher.waitForLoadState("networkidle");
    await expect(list).toBeVisible();
    await teacher.screenshot({ path: `${SHOTS}/locked-teacher-list.png` });
  }
  await expect(async () => {
    await row.getByRole("button", { name: "解鎖" }).click();
    await expect(row.getByRole("button", { name: "確定解鎖" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await row.getByRole("button", { name: "確定解鎖" }).click();
  await expect(list).toHaveCount(0);
  expect((await attempts())[0]).toMatchObject({ status: "IN_PROGRESS", leaveCount: 0 });
  await context.close();

  // The student continues with the count back at zero and the code kept.
  await page.goto(PATH);
  await page.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
  await expect(page.getByTestId("exam-badge")).toContainText("違規 0 / 3 次");
  await expect.poll(() => editorText(page)).toBe("n = int(input())");
});

test("assistants see the locked list without the unlock button", async ({ browser, baseURL }) => {
  const [attempt] = await attempts();
  await withDb(async (db) => {
    await db.query(`UPDATE "Attempt" SET status = 'LOCKED', "leaveCount" = 3, "finishedAt" = now() WHERE id = $1`, [attempt.id]);
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ('e2e-violation-ta', 'e2e-violation-ta@example.test', '助教', 'TA', now()) ON CONFLICT (id) DO NOTHING`);
    await db.query(`INSERT INTO "CourseStaff" ("courseId", "userId") VALUES ($1, 'e2e-violation-ta') ON CONFLICT DO NOTHING`, [COURSE]);
  });
  const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 900 } });
  const ta = await context.newPage();
  await signIn(ta, baseURL ?? "http://localhost:3100", { id: "e2e-violation-ta", email: "e2e-violation-ta@example.test", name: "助教" }, "TA");
  await ta.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(ta, "審核作答");
  const list = ta.getByTestId("locked-attempts");
  await expect(list).toContainText("只有開課老師能解鎖");
  await expect(list.getByTestId("locked-row")).toContainText("違規同學");
  await expect(list.getByRole("button", { name: "解鎖" })).toHaveCount(0);
  if (SHOTS) {
    await ta.waitForLoadState("networkidle");
    await expect(list).toBeVisible();
    await ta.screenshot({ path: `${SHOTS}/locked-ta-dark.png` });
  }
  await context.close();
});
