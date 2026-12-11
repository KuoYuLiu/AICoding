import { assignSumToN, withDb } from "./db";
import { expect, focusEditor, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-exam-student", email: "e2e-exam-student@example.test", name: "考試同學" };
const COURSE = "e2e-exam-course";
const URL = `/courses/${COURSE}/problems/sum-to-n`;

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`,
      [STUDENT.id, STUDENT.email, STUDENT.name],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '期中考', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE, { title: "期中考" });
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-exam-roster', $1, 'EXAM001', $2, $3, now(), now())`,
      [COURSE, STUDENT.name, STUDENT.id],
    );
  });
});

test.afterAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
  });
});

/** What the browser does when the student switches to another window. */
const leave = (page: import("@playwright/test").Page) => page.evaluate(() => window.dispatchEvent(new Event("blur")));

test("an exam locks with 0 points after too many leaves, and the teacher can unlock it", async ({ teacher, browser, baseURL }) => {
  // The teacher makes the assignment an exam with two allowed leaves.
  await teacher.goto(`/teacher/courses/${COURSE}`);
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "期中考" });
  // Click only once React has hydrated the page (a cold server can be slow).
  await expect(async () => {
    await card.getByRole("button", { name: "編輯「期中考」" }).click();
    await expect(teacher.getByRole("heading", { name: "編輯作業" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await teacher.getByRole("combobox", { name: "類型" }).selectOption("EXAM");
  await teacher.getByRole("spinbutton", { name: /^可違規次數/ }).fill("2");
  await teacher.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已更新「期中考」" })).toBeVisible();
  await expect(card).toContainText("容忍違規 2 次 · 測資 30% · 思路 70%");

  // The student sees it as an exam and reads the rules before starting.
  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", STUDENT);
  await student.goto("/");
  await expect(student.getByTestId("student-course").filter({ hasText: "期中考" })).toContainText("考試進行中");
  await student.goto(`/courses/${COURSE}`);
  await expect(student.getByTestId("student-assignment").filter({ hasText: "期中考" })).toContainText("考試");
  await student.goto(URL);
  const rules = student.getByRole("dialog", { name: "開始前請先閱讀" });
  await expect(rules).toContainText("最多可違規 2 次");
  await rules.getByRole("button", { name: "開始考試" }).click();
  await expect(student.getByTestId("exam-badge")).toHaveText("考試模式 · 違規 0 / 2 次");

  // Leaving once warns; the second leave locks the attempt.
  await leave(student);
  const warning = student.getByRole("alertdialog", { name: "你離開了考試畫面" });
  await expect(warning).toContainText("第 1 次");
  await expect(warning).toContainText("還可違規 1 次；達到 2 次時本題會鎖定，不能再作答與提交");
  await warning.getByRole("button", { name: "我知道了，回到考試" }).click();
  await expect(student.getByTestId("exam-badge")).toHaveText("考試模式 · 違規 1 / 2 次");
  await student.waitForTimeout(2_100); // events closer together count as one leave
  await leave(student);
  await expect(student.getByRole("alertdialog", { name: "本題已鎖定" })).toContainText("不能再作答與提交");
  await expect(student.getByTestId("closed-notice")).toContainText("本題已鎖定");
  await expect(student.getByRole("button", { name: "執行" })).toBeDisabled();
  await student.goto(`/courses/${COURSE}`);
  await expect(student.getByTestId("student-assignment").filter({ hasText: "期中考" })).toContainText("已鎖定");

  // The teacher sees the leaves and the 0-point grade, and unlocks.
  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0].id as string);
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  const events = teacher.getByTestId("exam-events");
  await expect(events.getByRole("listitem")).toHaveCount(3);
  await expect(events).toContainText("達到上限，已鎖定");
  await expect(teacher.getByTestId("grade-total")).toContainText("0");
  await expect(teacher.getByRole("note").filter({ hasText: "系統已記 0 分並鎖定" })).toBeVisible();
  await teacher.getByRole("button", { name: "解鎖，讓學生繼續作答" }).click();
  await teacher.getByRole("button", { name: "確定解鎖" }).click();
  await expect(teacher).toHaveURL(new RegExp(`/teacher/courses/${COURSE}\\?tab=review$`));

  // The student can continue, with the count reset.
  await student.goto(URL);
  await expect(student.getByRole("dialog", { name: "開始前請先閱讀" })).toContainText("最多可違規 2 次");
  await student.getByRole("button", { name: "開始考試" }).click();
  await expect(student.getByTestId("exam-badge")).toHaveText("考試模式 · 違規 0 / 2 次");

  // Another window on top takes the focus even when the browser sends no blur: the page checks every second.
  await student.waitForTimeout(2_100);
  await student.evaluate(() => {
    Object.defineProperty(document, "hasFocus", { value: () => false, configurable: true });
  });
  await expect(student.getByRole("alertdialog", { name: "你離開了考試畫面" })).toContainText("第 1 次");
  // Still covered a few seconds later: the same time away counts once.
  await student.waitForTimeout(3_000);
  await expect(student.getByTestId("exam-badge")).toHaveText("考試模式 · 違規 1 / 2 次");
  await context.close();
});

test("when the exam time is up, the answer is submitted and scored as tests 30% plus thinking 70%", async ({ teacher, browser, baseURL }) => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`UPDATE "Assignment" SET mode = 'EXAM', "leaveLimit" = 5, "testWeight" = 30, "endsAt" = now() + interval '25 seconds' WHERE "courseId" = $1`, [COURSE]);
  });

  // The teacher sees the weight and end time.
  await teacher.goto(`/teacher/courses/${COURSE}`);
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "期中考" });
  await expect(card).toContainText("測資 30% · 思路 70%");
  await expect(card.getByTestId("assignment-window")).toContainText("截止");
  await expect(card.getByTestId("assignment-state")).toHaveText("進行中");

  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", STUDENT);
  await student.goto(URL);
  await expect(student.getByRole("dialog", { name: "開始前請先閱讀" })).toContainText("時間到會自動送出");
  await student.getByRole("button", { name: "開始考試" }).click();
  await expect(student.getByTestId("exam-remaining")).toContainText("剩 00:");

  // The student submits a correct answer but never presses finish.
  await focusEditor(student);
  await student.keyboard.type("n = int(input())\nprint(n * (n + 1) // 2)");
  await student.getByRole("button", { name: "提交測試" }).click();
  await expect(student.getByTestId("reflection-banner")).toBeVisible({ timeout: 30_000 });

  // Time runs out: the attempt is finished and graded.
  await expect(student.getByTestId("closed-notice")).toContainText("作答已結束", { timeout: 40_000 });
  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0].id as string);
  await expect
    .poll(async () => withDb(async (db) => (await db.query(`SELECT status FROM "Grade" WHERE "attemptId" = $1`, [attemptId])).rows[0]?.status), { timeout: 20_000 })
    .toBe("AI_GRADED");
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  await expect(teacher.getByTestId("exam-events")).toContainText("考試時間到，自動送出");
  await expect(teacher.getByTestId("exam-breakdown")).toContainText("測資 30 / 30");
  await expect(teacher.getByTestId("exam-breakdown")).toContainText("/ 70");
  await context.close();
});

test("the leave report rejects unknown attempts and kinds", async ({ signedIn: student }) => {
  const attempt = await student.request.post("/api/attempts/not-an-attempt/leave", { data: { kind: "blur" } });
  expect(attempt.status()).toBe(404);
  const bad = await student.request.post("/api/attempts/not-an-attempt/leave", { data: { kind: "sneeze" } });
  expect(bad.status()).toBe(400);
});
