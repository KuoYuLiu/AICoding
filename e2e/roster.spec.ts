import { withDb } from "./db";
import { expect, openCourseTab, signIn, test } from "./fixtures";
import { E2E_NEW_STUDENT, E2E_NEW_STUDENT_NUMBER, E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const LINKED_COURSE = "e2e-roster-linked";
const OTHER_NAME_COURSE = "e2e-roster-other-name";
test.beforeAll(() =>
  withDb(async (db) => {
    await db.query(`DELETE FROM "Course" WHERE id = ANY($1)`, [[LINKED_COURSE, OTHER_NAME_COURSE]]);
    await db.query(`DELETE FROM "RosterLog" WHERE "courseId" = ANY($1)`, [[LINKED_COURSE, OTHER_NAME_COURSE]]);
  }),
);

test("teacher opens a course, imports the roster and a new student joins with the join code", async ({ teacher, browser, baseURL }) => {
  // The teacher opens a course.
  await teacher.goto("/teacher/courses");
  await expect(teacher.getByRole("heading", { name: "我的課程" })).toBeVisible();
  const courseName = `新課程 ${Date.now()}`;
  await teacher.getByRole("textbox", { name: "課程名稱" }).fill(courseName);
  await teacher.getByRole("textbox", { name: "學期" }).fill("115-2");
  await teacher.getByRole("button", { name: "開設課程" }).click();
  await expect(teacher.getByRole("heading", { name: courseName, level: 1 })).toBeVisible();
  const courseId = teacher.url().split("/").pop() ?? "";

  // It imports a list (header row, Excel-style tab) and opens joining.
  await openCourseTab(teacher, "名單");
  await teacher.getByRole("textbox", { name: "名單內容" }).fill(`學號\t姓名\n${E2E_NEW_STUDENT_NUMBER}\t${E2E_NEW_STUDENT.name}`);
  await teacher.getByRole("button", { name: "匯入", exact: true }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "新增 1 位" })).toBeVisible();
  const row = teacher.getByTestId("roster-row").filter({ hasText: E2E_NEW_STUDENT_NUMBER });
  await expect(row).toContainText("尚未綁定");
  await expect(teacher.getByTestId("join-code")).toHaveCount(0);
  await teacher.getByRole("button", { name: "產生代碼，開放綁定" }).click();
  await expect(teacher.getByTestId("join-code")).toHaveText(/^[A-Z0-9]{6}$/);
  const joinCode = (await teacher.getByTestId("join-code").textContent()) ?? "";

  // The new student signs in, is asked to join a course, and cannot open a problem yet.
  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", E2E_NEW_STUDENT);
  await student.goto("/problems/sum-to-n");
  await expect(student).toHaveURL(/\/$/);
  await expect(student.getByRole("heading", { name: "加入課程" })).toBeVisible();
  await expect(student.getByText(E2E_NEW_STUDENT.email)).toBeVisible();

  // A wrong name gets the generic message.
  const code = student.getByRole("textbox", { name: "課程代碼" });
  await code.fill(joinCode.toLowerCase());
  await student.getByRole("textbox", { name: "學號", exact: true }).fill(E2E_NEW_STUDENT_NUMBER);
  await student.getByRole("textbox", { name: "姓名" }).fill("別人");
  await student.getByRole("button", { name: "加入課程" }).click();
  await expect(student.getByRole("alert").filter({ hasText: "不符" })).toBeVisible();

  // The right name joins; the course has no problems yet.
  await student.getByRole("textbox", { name: "姓名" }).fill(` ${E2E_NEW_STUDENT.name} `);
  await student.getByRole("button", { name: "加入課程" }).click();
  // Joining leads to the placement test of the course language; the student skips it for now.
  await expect(student).toHaveURL(new RegExp(`/courses/${courseId}/placement\\?from=join$`));
  await expect(student.getByRole("heading", { name: "Python 起點檢測" })).toBeVisible();
  await student.getByRole("button", { name: "先略過" }).click();
  await expect(student.getByRole("heading", { name: "我的課程" })).toBeVisible();
  await expect(student.getByTestId("placement-prompt")).toHaveCount(0);
  const course = student.getByTestId("student-course").filter({ hasText: courseName });
  await expect(course).toContainText("還沒有作業");
  await student.goto(`/courses/${courseId}/problems/sum-to-n`);
  await expect(student.getByText("找不到這個題目")).toBeVisible();

  // The teacher creates an assignment with the problem, and the student can open it inside the course.
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await teacher.getByRole("textbox", { name: "作業名稱" }).fill("第一次作業");
  await teacher.getByRole("checkbox", { name: "從 1 加到 n" }).check();
  await teacher.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已建立「第一次作業」，共 1 題" })).toBeVisible();
  await student.goto("/");
  await expect(course.getByTestId("course-summary")).toContainText("1 份進行中，待完成 1 題");
  await course.getByRole("link", { name: /^作業與考試/ }).click();
  await expect(student).toHaveURL(new RegExp(`/courses/${courseId}$`));
  await student.getByRole("link", { name: /從 1 加到 n/ }).click();
  await expect(student).toHaveURL(new RegExp(`/courses/${courseId}/problems/sum-to-n$`));
  await expect(student.locator(".monaco-editor")).toBeVisible();

  // Two more courses list the same student number: the one with the same name joins on its own, also
  // a roster added after the first binding; a different name still needs the join code.
  await withDb(async (db) => {
    for (const [id, name, rosterName] of [
      [LINKED_COURSE, "資料結構", ` ${E2E_NEW_STUDENT.name}`],
      [OTHER_NAME_COURSE, "演算法", "別的同學"],
    ]) {
      await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, '115-2', 'python-3', $3, now())`, [id, name, E2E_TEACHER.id]);
      await db.query(`INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "updatedAt") VALUES ($1 || '-r', $1, $2, $3, now())`, [id, E2E_NEW_STUDENT_NUMBER, rosterName]);
    }
  });
  await student.goto("/");
  await expect(student.getByTestId("courses-linked")).toHaveText("老師的名單上有你，已自動加入：資料結構");
  const linked = student.getByTestId("student-course").filter({ hasText: "資料結構" });
  await expect(linked.getByTestId("course-linked")).toHaveText("新加入");
  await expect(student.getByTestId("student-course").filter({ hasText: "演算法" })).toHaveCount(0);
  await student.screenshot({ path: "test-results/roster-auto-linked.png", fullPage: true });
  await student.reload();
  await expect(student.getByTestId("courses-linked")).toHaveCount(0);
  await expect(student.getByTestId("student-course")).toHaveCount(2);
  await expect(student.getByTestId("course-linked")).toHaveCount(0);

  // The teacher sees the binding on the course page and the course list, and can undo it.
  await teacher.reload();
  await openCourseTab(teacher, "名單");
  await expect(row).toContainText(E2E_NEW_STUDENT.email);
  await expect(teacher.getByTestId("bound-count")).toHaveText("1");
  await row.getByRole("button", { name: /解除/ }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已解除" })).toBeVisible();
  await expect(row).toContainText("尚未綁定");

  // Unbinding also takes back the course it added on its own.
  await student.goto("/");
  await expect(student.getByRole("heading", { name: "加入課程" })).toBeVisible();
  const actions = await withDb(async (db) => (await db.query(`SELECT action FROM "RosterLog" WHERE "courseId" = $1 ORDER BY "createdAt"`, [LINKED_COURSE])).rows.map((row) => row.action));
  expect(actions).toEqual(["auto_bound", "auto_unbound"]);
  await withDb((db) => db.query(`DELETE FROM "Course" WHERE id = ANY($1)`, [[LINKED_COURSE, OTHER_NAME_COURSE]]));
  await context.close();
});

test("a teacher cannot see another teacher's course or its attempts", async ({ teacher }) => {
  // A course owned by another account (the new student's, standing in for another teacher).
  await withDb((db) =>
    db.query(
      `INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ('e2e-other-course', '別人的課', 'python-3', $1, now()) ON CONFLICT (id) DO NOTHING`,
      [E2E_NEW_STUDENT.id],
    ),
  );
  await withDb((db) =>
    db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, "finishedAt") SELECT 'e2e-other-attempt', $1, id, 'e2e-other-course', 'COMPLETED', now() FROM "Problem" WHERE slug = 'sum-to-n' ON CONFLICT (id) DO NOTHING`,
      [E2E_NEW_STUDENT.id],
    ),
  );
  // The page streams, so the status is already sent; the not-found page replaces the course.
  await teacher.goto("/teacher/courses/e2e-other-course");
  await expect(teacher.getByText("404")).toBeVisible();
  await expect(teacher.getByText("別人的課")).toHaveCount(0);
  await teacher.goto("/teacher/courses");
  await expect(teacher.getByTestId("course-card").filter({ hasText: "別人的課" })).toHaveCount(0);

  await teacher.goto("/teacher/attempts/e2e-other-attempt");
  await expect(teacher.getByText("404")).toBeVisible();
  await teacher.goto("/teacher?course=e2e-other-course");
  await expect(teacher.getByText("404")).toBeVisible();
  await expect(teacher.getByTestId("queue-row").filter({ hasText: "新同學" })).toHaveCount(0);
});
