import type { Page } from "@playwright/test";
import { withDb } from "./db";
import { expect, openCourseTab, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-assign-student", email: "e2e-assign-student@example.test", name: "作業同學" };
const COURSE = "e2e-assign-course";
const URL = `/courses/${COURSE}/problems/sum-to-n`;

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`,
      [STUDENT.id, STUDENT.email, STUDENT.name],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '作業測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-assign-roster', $1, 'ASG001', $2, $3, now(), now())`,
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

/** A datetime-local value `days` from now, in the browser's own time zone. */
const localInput = (page: Page, days: number) =>
  page.evaluate((offset) => {
    const date = new Date(Date.now() + offset * 86_400_000);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }, days);

test("a teacher creates an assignment that opens at its start time and closes at its deadline", async ({ teacher, browser, baseURL }) => {
  // The teacher creates homework that starts tomorrow.
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "作業");
  await expect(teacher.getByText("還沒有作業。按「建立作業」從題庫挑題目。")).toBeVisible();
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  const form = teacher.getByRole("form", { name: "建立作業" });
  await form.getByRole("textbox", { name: "作業名稱" }).fill("第二週 迴圈");
  // Editor suggestions: on for homework, off once it becomes an exam, back on for homework.
  const hints = form.getByRole("checkbox", { name: /編輯器語法提示/ });
  await expect(hints).toBeChecked();
  await form.getByRole("combobox", { name: "類型" }).selectOption("EXAM");
  await expect(hints).not.toBeChecked();
  await form.getByRole("combobox", { name: "類型" }).selectOption("HOMEWORK");
  await expect(hints).toBeChecked();
  await form.getByLabel("開始時間").fill(await localInput(teacher, 1));
  await form.getByLabel("截止時間").fill(await localInput(teacher, 2));
  // Without a problem it is not saved.
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(form.getByRole("alert")).toHaveText("請至少選一題。");
  // Preview opens a small dialog with the statement and samples, not the workspace; the form stays filled.
  await form.getByRole("button", { name: "預覽「從 1 加到 n」" }).click();
  const preview = teacher.getByRole("dialog", { name: "從 1 加到 n" });
  await expect(preview).toContainText("請計算 1 + 2 + 3 + … + n 的總和");
  await expect(preview.getByRole("heading", { name: "範例" })).toBeVisible();
  await expect(teacher).toHaveURL(new RegExp(`/teacher/courses/${COURSE}`));
  await expect(teacher.locator(".monaco-editor")).toHaveCount(0);
  await teacher.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await expect(form.getByRole("textbox", { name: "作業名稱" })).toHaveValue("第二週 迴圈");
  await form.getByRole("checkbox", { name: "從 1 加到 n" }).check();
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已建立「第二週 迴圈」，共 1 題" })).toBeVisible();
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "第二週 迴圈" });
  await expect(card.getByTestId("assignment-state")).toHaveText("尚未開始");
  await card.getByRole("button", { name: "預覽「從 1 加到 n」" }).click();
  await expect(teacher.getByRole("dialog", { name: "從 1 加到 n" })).toContainText("範例 1");
  await teacher.getByRole("dialog").getByRole("button", { name: "關閉" }).click();
  await expect(teacher.getByRole("dialog")).toBeHidden();
  await expect(card.getByTestId("assignment-hints")).toHaveText("語法提示：開");
  await expect(card.getByTestId("assignment-window")).toHaveText(/^\d+\/\d+ \d\d:\d\d – \d+\/\d+ \d\d:\d\d$/);
  await expect(teacher.getByRole("tab", { name: /^作業/ })).toContainText("1");

  // A problem sits in one assignment per course: a second assignment cannot take it.
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await expect(teacher.getByRole("checkbox", { name: "從 1 加到 n" })).toBeDisabled();
  await expect(teacher.getByRole("form", { name: "建立作業" })).toContainText("已在「第二週 迴圈」");
  await teacher.getByRole("button", { name: "取消" }).click();

  // Before the start the student sees the assignment but not its problems.
  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", STUDENT);
  await student.goto(`/courses/${COURSE}`);
  const assignment = student.getByTestId("student-assignment").filter({ hasText: "第二週 迴圈" });
  await expect(assignment).toContainText("尚未開始");
  await expect(assignment).toContainText("共 1 題，開始後就能作答。");
  await expect(assignment.getByRole("link")).toHaveCount(0);
  await student.goto(URL);
  await expect(student.getByRole("heading", { name: "「第二週 迴圈」還沒開始" })).toBeVisible();

  // The teacher opens it now by clearing the start time.
  await card.getByRole("button", { name: "編輯「第二週 迴圈」" }).click();
  const edit = teacher.getByRole("form", { name: "編輯作業" });
  await expect(edit.getByRole("textbox", { name: "作業名稱" })).toHaveValue("第二週 迴圈");
  await edit.getByLabel("開始時間").fill("");
  await edit.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已更新「第二週 迴圈」" })).toBeVisible();
  await expect(card.getByTestId("assignment-state")).toHaveText("進行中");
  await expect(card.getByTestId("assignment-window")).toHaveText(/^截止 /);

  // The student can open the problem.
  await student.goto(`/courses/${COURSE}`);
  await assignment.getByRole("link", { name: /從 1 加到 n/ }).click();
  await expect(student).toHaveURL(new RegExp(`${URL}$`));
  await expect(student.locator(".monaco-editor")).toBeVisible();

  // At the deadline the open attempt is handed in: nothing written gives a confirmed 0.
  await withDb((db) => db.query(`UPDATE "Assignment" SET "endsAt" = now() - interval '1 minute' WHERE "courseId" = $1`, [COURSE]));
  await student.goto(`/courses/${COURSE}`);
  await expect(assignment).toContainText("已截止");
  await expect(assignment).toContainText("未完成");
  const status = await withDb(async (db) => (await db.query(`SELECT status FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0]?.status);
  expect(status).toBe("INCOMPLETE");

  // Deleting the assignment takes its problem out of the course; the attempt stays.
  await teacher.reload();
  await card.getByRole("button", { name: "刪除「第二週 迴圈」" }).click();
  await card.getByRole("button", { name: "確定刪除" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已刪除「第二週 迴圈」" })).toBeVisible();
  await expect(card).toHaveCount(0);
  await student.goto("/");
  await expect(student.getByTestId("student-course").filter({ hasText: "作業測試課" })).toContainText("還沒有作業");
  const attempts = await withDb(async (db) => (await db.query(`SELECT count(*)::int AS n FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows[0].n);
  expect(attempts).toBe(1);
  await context.close();
});

test("a teacher finds problems by name, orders the picked ones and removes one", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  const form = teacher.getByRole("form", { name: "建立作業" });
  await form.getByRole("textbox", { name: "作業名稱" }).fill("挑題測試");
  const bank = form.getByTestId("picker-bank");
  const picked = form.getByTestId("picked-problem");
  await expect(form.getByTestId("picker-selected")).toContainText("還沒有選題目");

  // Searching narrows the bank (從 1 加到 n is already in another assignment); picks stay when the search changes.
  const search = form.getByRole("searchbox", { name: "搜尋題目" });
  await search.fill("加到 n");
  await expect(bank.getByTestId("picker-count")).toContainText("符合");
  await bank.getByRole("checkbox", { name: /^1 加到 n 的偶數/ }).check();
  await search.fill("總和");
  await bank.getByRole("checkbox", { name: /^n 個數的總和/ }).check();
  await search.fill("連乘積");
  await bank.getByRole("checkbox", { name: /^連乘積/ }).check();
  await expect(picked).toHaveCount(3);
  await expect(picked.nth(0)).toContainText("1 加到 n 的偶數");

  // The right pane decides the order: move the last one to the top, then remove the first pick.
  await picked.nth(2).getByRole("button", { name: "上移「連乘積」" }).click();
  await picked.nth(1).getByRole("button", { name: "上移「連乘積」" }).click();
  await expect(picked.nth(0)).toContainText("連乘積");
  await form.getByRole("button", { name: "移除「1 加到 n 的偶數」" }).click();
  await expect(picked).toHaveCount(2);
  await search.fill("加到 n");
  await expect(bank.getByRole("checkbox", { name: /^1 加到 n 的偶數/ })).not.toBeChecked();

  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已建立「挑題測試」，共 2 題" })).toBeVisible();
  const order = await withDb(async (db) =>
    (
      await db.query(
        `SELECT p.title FROM "CourseProblem" cp JOIN "Problem" p ON p.id = cp."problemId" JOIN "Assignment" a ON a.id = cp."assignmentId" WHERE cp."courseId" = $1 AND a.title = '挑題測試' ORDER BY cp."order"`,
        [COURSE],
      )
    ).rows.map((row: { title: string }) => row.title),
  );
  expect(order).toEqual(["連乘積", "n 個數的總和"]);
});
