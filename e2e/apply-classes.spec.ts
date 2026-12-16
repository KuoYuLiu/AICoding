import { withDb } from "./db";
import { expect, openCourseTab, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const OTHER_TEACHER = { id: "e2e-apply-teacher-b", email: "e2e-apply-teacher-b@example.test", name: "乙班老師" };
const STUDENT = { id: "e2e-apply-student", email: "e2e-apply-student@example.test", name: "乙班同學" };
const SOURCE = "e2e-apply-a";
const TARGET = "e2e-apply-b";
const SHOTS = process.env.E2E_SCREENSHOTS;

test.beforeAll(async () => {
  await withDb(async (db) => {
    for (const user of [
      { ...OTHER_TEACHER, role: "TEACHER" },
      { ...STUDENT, role: "STUDENT" },
    ]) {
      await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, $4, now()) ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role`, [user.id, user.email, user.name, user.role]);
    }
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-apply-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" IN ($1, $2)`, [SOURCE, TARGET]);
    await db.query(`DELETE FROM "Course" WHERE id IN ($1, $2)`, [SOURCE, TARGET]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '計概 甲班', 'python-3', $2, now())`, [SOURCE, E2E_TEACHER.id]);
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, '計概 乙班', '115-1', 'python-3', $2, now())`, [TARGET, OTHER_TEACHER.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-apply-roster', $1, 'B001', $2, $3, now(), now())`,
      [TARGET, STUDENT.name, STUDENT.id],
    );
  });
});

test.afterAll(async () => {
  if (process.env.E2E_KEEP) return;
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" IN ($1, $2)`, [SOURCE, TARGET]);
    await db.query(`DELETE FROM "Course" WHERE id IN ($1, $2)`, [SOURCE, TARGET]);
  });
});

test("a teacher applies an exam to another teacher's class: it stays in step, that class cannot edit it, and grades stay separate", async ({ teacher, browser, baseURL }) => {
  // Teacher A builds an exam in 甲班, picks Sonnet for the assistant and applies it to 乙班.
  await teacher.goto(`/teacher/courses/${SOURCE}`);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  const form = teacher.getByRole("form", { name: "建立作業" });
  await form.getByRole("textbox", { name: "作業名稱" }).fill("期中考");
  await form.getByRole("combobox", { name: "類型" }).selectOption("EXAM");
  await expect(form.getByTestId("assistant-model-haiku")).toBeChecked();
  await expect(form).toContainText("每位學生每題約 US$0.16");
  await form.getByTestId("assistant-model-sonnet").check();
  const apply = form.getByTestId("apply-to");
  await expect(apply).toContainText("乙班老師");
  await apply.getByRole("checkbox", { name: /計概 乙班/ }).check();
  await expect(apply).toContainText("已選 1 班");
  await form.getByRole("button", { name: "加入「從 1 加到 n」" }).click();
  if (SHOTS) await form.screenshot({ path: `${SHOTS}/apply-form.png` });
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已建立「期中考」，共 1 題，並套用到 1 個班級" })).toBeVisible();
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "期中考" });
  await expect(card.getByTestId("assignment-applied")).toHaveText("已套用到：計概 乙班");
  await expect(card.getByTestId("assignment-model")).toHaveText("AI 助理：Claude Sonnet 5.5");

  // Teacher B sees it in 乙班 as applied from 甲班, with no edit button; the student there can open it.
  const contextB = await browser.newContext();
  const teacherB = await contextB.newPage();
  await signIn(teacherB, baseURL ?? "http://localhost:3100", OTHER_TEACHER, "TEACHER");
  await teacherB.goto(`/teacher/courses/${TARGET}`);
  await openCourseTab(teacherB, "作業");
  const copy = teacherB.getByTestId("assignment-card").filter({ hasText: "期中考" });
  await expect(copy.getByTestId("assignment-source")).toContainText("由「計概 甲班」（測試老師）套用");
  await expect(copy.getByRole("button", { name: /^編輯/ })).toHaveCount(0);
  await expect(copy.getByRole("button", { name: "把「期中考」移出本班" })).toBeVisible();
  if (SHOTS) await teacherB.screenshot({ path: `${SHOTS}/apply-copy-card.png`, fullPage: true });
  // The API refuses an edit from 乙班 too.
  const copyId = await withDb(async (db) => (await db.query(`SELECT id FROM "Assignment" WHERE "courseId" = $1`, [TARGET])).rows[0].id as string);
  const refused = await teacherB.request.put(`/api/teacher/courses/${TARGET}/assignments/${copyId}`, { data: { title: "改掉", mode: "EXAM", problemIds: [] } });
  expect(refused.status()).toBeGreaterThanOrEqual(400);

  const contextS = await browser.newContext();
  const student = await contextS.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", STUDENT);
  await student.goto(`/courses/${TARGET}`);
  await expect(student.getByTestId("student-assignment").filter({ hasText: "期中考" })).toBeVisible();
  await student.goto(`/courses/${TARGET}/problems/sum-to-n`);
  await student.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
  await expect(student.locator(".monaco-editor")).toBeVisible();
  // The attempt belongs to 乙班 only: 甲班's review list does not have it.
  const attempt = await withDb(async (db) => (await db.query(`SELECT "courseId" FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id])).rows);
  expect(attempt).toEqual([{ courseId: TARGET }]);

  // Teacher A renames it: 乙班 follows.
  await card.getByRole("button", { name: "編輯「期中考」" }).click();
  const edit = teacher.getByRole("form", { name: "編輯作業" });
  await expect(edit.getByTestId("apply-to").getByRole("checkbox", { name: /計概 乙班/ })).toBeChecked();
  await edit.getByRole("textbox", { name: "作業名稱" }).fill("期中考（修正版）");
  await edit.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已更新「期中考（修正版）」" })).toBeVisible();
  await teacherB.reload();
  await openCourseTab(teacherB, "作業");
  await expect(teacherB.getByTestId("assignment-card").filter({ hasText: "期中考（修正版）" }).getByTestId("assignment-source")).toBeVisible();

  // Teacher B takes it out of 乙班; 甲班 keeps it and no longer lists 乙班. The student's attempt stays.
  const renamed = teacherB.getByTestId("assignment-card").filter({ hasText: "期中考（修正版）" });
  await renamed.getByRole("button", { name: "把「期中考（修正版）」移出本班" }).click();
  await renamed.getByRole("button", { name: "確定移出本班" }).click();
  await expect(teacherB.getByText("還沒有作業。按「建立作業」從題庫挑題目。")).toBeVisible();
  await teacher.reload();
  await openCourseTab(teacher, "作業");
  await expect(teacher.getByTestId("assignment-card").filter({ hasText: "期中考（修正版）" }).getByTestId("assignment-applied")).toHaveCount(0);
  expect(await withDb(async (db) => (await db.query(`SELECT count(*)::int AS n FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id])).rows[0].n)).toBe(1);

  await contextB.close();
  await contextS.close();
});
