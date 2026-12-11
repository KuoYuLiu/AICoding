import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

const STUDENT = { id: "e2e-order-student", email: "e2e-order-student@example.test", name: "收合同學" };
const COURSE = "e2e-order-course";

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '收合測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-order-roster', $1, 'ORD001', $2, $3, now(), now())`,
      [COURSE, STUDENT.name, STUDENT.id],
    );
    // Created in this order on purpose: the list follows start times, not creation.
    const assignments: [string, string, string, string[]][] = [
      ["week2", "第二週 條件", "now() - interval '2 days'", ["py-conditionals-01", "py-conditionals-02"]],
      ["week1", "第一週 輸出", "now() - interval '9 days'", ["py-print-01", "py-print-02"]],
      ["week3", "第三週 迴圈", "now() + interval '5 days'", ["py-for-range-01"]],
    ];
    for (const [id, title, startsAt, slugs] of assignments) {
      await db.query(`INSERT INTO "Assignment" (id, "courseId", title, mode, "startsAt", "updatedAt") VALUES ($1, $2, $3, 'HOMEWORK', ${startsAt}, now())`, [`${COURSE}-${id}`, COURSE, title]);
      for (const slug of slugs) {
        await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") SELECT $1, id, $2 FROM "Problem" WHERE slug = $3`, [COURSE, `${COURSE}-${id}`, slug]);
      }
    }
  });
});

test.afterAll(() => withDb((db) => db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE])));

test("the bank is grouped by knowledge point by default and can be ordered by difficulty or newest", async ({ teacher }) => {
  await teacher.goto("/teacher/problems?language=python-3");
  const groups = teacher.getByTestId("bank-group");
  await expect(teacher.getByTestId("bank-sort")).toHaveValue("concept");
  // Catalog order: print comes first, and a group lists easier problems first.
  await expect(groups.first().getByRole("heading")).toContainText("輸出 print");
  await expect(groups.first().getByTestId("bank-problem").first()).toContainText("★");
  await expect(groups.nth(1).getByRole("heading")).toContainText("變數與指定");

  await teacher.getByTestId("bank-sort").selectOption("difficulty");
  await expect(teacher).toHaveURL(/sort=difficulty/);
  await expect(teacher).toHaveURL(/language=python-3/);
  await expect(groups.first().getByRole("heading")).toContainText("★ 入門");
  await expect(groups.nth(1).getByRole("heading")).toContainText("★★ 基礎");

  // Sorting keeps the other filters, and newest first has no headings.
  await teacher.goto("/teacher/problems?language=python-3&difficulty=2&sort=newest");
  await expect(teacher.getByTestId("bank-sort")).toHaveValue("newest");
  await expect(groups).toHaveCount(0);
  await expect(teacher.getByTestId("bank-problem").first()).toBeVisible();
  await teacher.getByTestId("bank-sort").selectOption("concept");
  await expect(teacher).not.toHaveURL(/sort=/);
  await expect(teacher).toHaveURL(/difficulty=2/);
});

test("a student's newest started assignment is open on top and the others are collapsed", async ({ browser, baseURL }) => {
  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", STUDENT);
  await student.goto(`/courses/${COURSE}`);
  const assignments = student.getByTestId("student-assignment");
  await expect(assignments.locator("summary h3")).toHaveText(["第三週 迴圈", "第二週 條件", "第一週 輸出"]);

  const [upcoming, newest, oldest] = [assignments.nth(0), assignments.nth(1), assignments.nth(2)];
  await expect(upcoming).not.toHaveAttribute("open");
  await expect(upcoming.getByTestId("assignment-progress")).toHaveText("1 題");
  await expect(newest).toHaveAttribute("open");
  await expect(newest.getByRole("link")).toHaveCount(2);
  await expect(newest.getByTestId("assignment-progress")).toHaveText("已交 0／2 題");
  await expect(oldest).not.toHaveAttribute("open");
  await expect(oldest.getByRole("link").first()).toBeHidden();

  // The title opens and closes it, with the mouse or the keyboard.
  await oldest.locator("summary").click();
  await expect(oldest.getByRole("link")).toHaveCount(2);
  await expect(oldest.getByRole("link").first()).toBeVisible();
  await newest.locator("summary").focus();
  await student.keyboard.press("Enter");
  await expect(newest).not.toHaveAttribute("open");
  await context.close();
});

test("a teacher narrows the bank to a unit, then to knowledge points in it", async ({ teacher }) => {
  await teacher.goto("/teacher/problems?language=python-3");
  await expect(teacher.getByTestId("bank-unit-basics")).toContainText("格式化輸出");
  await teacher.getByTestId("bank-unit").selectOption("oop");
  await expect(teacher).toHaveURL(/unit=oop/);
  await expect(teacher.getByTestId("bank-count")).toContainText("符合 44 題");
  await expect(teacher.getByRole("checkbox", { name: /繼承/ })).toBeAttached();
  await expect(teacher.getByRole("checkbox", { name: /串列 list/ })).toHaveCount(0);
  await teacher.getByRole("checkbox", { name: /繼承/ }).click({ force: true });
  await expect(teacher).toHaveURL(/concept=inheritance/);
  await expect(teacher.getByTestId("bank-count")).toContainText("符合 22 題");
  await expect(teacher.getByRole("heading", { name: /物件導向 › 繼承/ })).toBeVisible();
  await teacher.screenshot({ path: "test-results/bank-unit-oop.png", fullPage: false });
});

test("the bundled C practice set fills every unit of the C map", async ({ teacher }) => {
  await teacher.goto("/teacher/problems?language=c-gcc");
  await teacher.getByTestId("bank-unit").selectOption("functions");
  await expect(teacher).toHaveURL(/unit=functions/);
  await expect(teacher.getByTestId("bank-count")).toContainText("符合 80 題");
  await teacher.getByRole("checkbox", { name: /遞迴/ }).click({ force: true });
  await expect(teacher).toHaveURL(/concept=recursion/);
  await expect(teacher.getByTestId("bank-count")).toContainText("符合 21 題");
  await expect(teacher.getByRole("heading", { name: /函式與演算法 › 遞迴/ })).toBeVisible();
  await expect(teacher.getByRole("link", { name: "河內塔" })).toBeVisible();
  await teacher.screenshot({ path: "test-results/bank-c-recursion.png", fullPage: false });
});
