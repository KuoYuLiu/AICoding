import type { Client } from "pg";
import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const COURSE = { id: "e2e-student-course", name: "程式設計（一）" };
const STUDENT = { id: "e2e-sc-student", email: "e2e-sc-student@example.test", name: "張小雨", number: "S2026001" };
const OPEN_PROBLEM = "e2e-sc-loop";
const UPCOMING_PROBLEM = "e2e-sc-dicts";

async function cleanup(db: Client) {
  await db.query(`DELETE FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id]);
  await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE.id]);
  await db.query(`DELETE FROM "Problem" WHERE slug = ANY($1)`, [[OPEN_PROBLEM, UPCOMING_PROBLEM]]);
}

async function addProblem(db: Client, slug: string, title: string, concepts: string[]) {
  await db.query(
    `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, "updatedAt") VALUES ($1, $1, $2, '題目說明', 'python-3', '', $3, now())`,
    [slug, title, concepts],
  );
}

test.beforeAll(() =>
  withDb(async (db) => {
    await cleanup(db);
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, '115-1', 'python-3', $3, now())`, [COURSE.id, COURSE.name, E2E_TEACHER.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())`,
      [`${COURSE.id}-roster`, COURSE.id, STUDENT.number, STUDENT.name, STUDENT.id],
    );

    // An open assignment the student has worked on, and one that has not started (its concepts stay off the map).
    await addProblem(db, OPEN_PROBLEM, "從 1 加到 n", ["input", "type-conversion", "for-range", "accumulator"]);
    await addProblem(db, UPCOMING_PROBLEM, "單字次數統計", ["dicts"]);
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "createdAt", "updatedAt") VALUES ($1, $2, '第一週：迴圈', now() - interval '3 days', now())`, [`${COURSE.id}-hw1`, COURSE.id]);
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "startsAt", "updatedAt") VALUES ($1, $2, '第二週：字典', now() + interval '5 days', now())`, [`${COURSE.id}-hw2`, COURSE.id]);
    await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") VALUES ($1, $2, $3), ($1, $4, $5)`, [COURSE.id, OPEN_PROBLEM, `${COURSE.id}-hw1`, UPCOMING_PROBLEM, `${COURSE.id}-hw2`]);

    const attemptId = `${COURSE.id}-attempt`;
    await db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, "startedAt", "finishedAt", "updatedAt") VALUES ($1, $2, $3, $4, 'COMPLETED', now() - interval '2 days', now() - interval '2 days' + interval '30 minutes', now())`,
      [attemptId, STUDENT.id, OPEN_PROBLEM, COURSE.id],
    );
    const notes: [string, string, string][] = [
      ["type-conversion", "STRUGGLING", "以為 input() 讀到的就是整數"],
      ["for-range", "UNDERSTOOD", "能說明 range(1, n + 1) 會跑到 n"],
    ];
    for (const [order, [conceptId, signal, evidence]] of notes.entries()) {
      await db.query(`INSERT INTO "ConceptObservation" (id, "attemptId", "conceptId", signal, evidence) VALUES ($1, $2, $3, $4, $5)`, [`${attemptId}-o${order}`, attemptId, conceptId, signal, evidence]);
    }

    await db.query(
      `INSERT INTO "CourseMaterial" (id, "courseId", kind, title, url, content, "createdAt", "updatedAt") VALUES
        ($1 || '-m1', $1, 'TEXT', '第 1 週講義：for 迴圈', NULL, $2, now() - interval '2 days', now()),
        ($1 || '-m2', $1, 'LINK', '影片：累加變數', 'https://example.com/accumulator', '8 分鐘，講 total = 0 為什麼要放在迴圈前。', now() - interval '1 day', now())`,
      [COURSE.id, "## range 的範圍\n\n`range(1, n + 1)` 會產生 1 到 n。\n\n- 起點包含\n- 終點**不**包含"],
    );
  }),
);
test.afterAll(() => withDb(cleanup));

test("a student opens a course page with assignments, their learning map and the teacher's materials", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);

  // The home page lists the courses only; the assignments are inside each course.
  await page.goto("/");
  const section = page.getByTestId("student-course").filter({ hasText: COURSE.name });
  await expect(section.getByTestId("course-links")).toContainText("參考資料2");
  await expect(section.getByTestId("course-summary")).toContainText("1 份進行中，都已交");
  await expect(page.getByTestId("student-assignment")).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1, name: "我的課程" })).toBeVisible();
  await page.screenshot({ path: "test-results/student-course-home.png", fullPage: true });
  await section.getByRole("link", { name: COURSE.name, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/courses/${COURSE.id}$`));
  await expect(page.getByRole("heading", { level: 1, name: COURSE.name })).toBeVisible();

  // Assignments come first; the upcoming one keeps its problems hidden.
  await expect(page.getByRole("tab", { name: /作業/ })).toHaveAttribute("aria-selected", "true");
  // Every tab's panel stays mounted; role queries see only the visible one.
  const panel = page.getByRole("tabpanel");
  const assignments = panel.getByTestId("student-assignment");
  await expect(assignments).toHaveCount(2);
  await expect(assignments.filter({ hasText: "第二週：字典" })).toContainText("尚未開始");
  await expect(page.getByRole("link", { name: /從 1 加到 n/ })).toBeVisible();
  await page.screenshot({ path: "test-results/student-course-assignments.png", fullPage: true });

  // The learning map shows mastery without a published report, and none of the assistant's notes.
  await page.getByRole("tab", { name: "學習地圖" }).click();
  await expect(page).toHaveURL(/tab=learning/);
  const map = page.getByTestId("concept-map");
  await expect(map.getByTestId("map-node-for-range")).toHaveAttribute("data-level", "MASTERED");
  await expect(map.getByTestId("map-node-type-conversion")).toHaveAttribute("data-level", "DEVELOPING");
  await expect(map.getByTestId("map-node-dicts")).toHaveAttribute("data-level", "NOT_COVERED");
  await expect(page.getByTestId("progress-tiles")).toContainText("共 4 個知識點");
  const concepts = page.getByTestId("progress-concept");
  await expect(concepts).toHaveCount(4);
  await expect(concepts.filter({ hasText: "型別與轉型" })).toContainText("發展中 50%");
  await expect(page.getByRole("meter", { name: "for 迴圈與 range熟練度" })).toHaveAttribute("aria-valuenow", "100");
  await expect(page.getByText("以為 input() 讀到的就是整數")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "我的學習報告" })).toHaveCount(0);
  await page.screenshot({ path: "test-results/student-course-learning.png", fullPage: true });

  // Materials: a note opens in place, a link opens in a new tab.
  await page.getByRole("tab", { name: /參考資料/ }).click();
  const items = page.getByTestId("material-item");
  await expect(items).toHaveCount(2);
  const link = page.getByRole("link", { name: /影片：累加變數/ });
  await expect(link).toHaveAttribute("href", "https://example.com/accumulator");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("tab", { name: /參考資料/ })).toHaveAttribute("aria-selected", "true");
  await page.getByText("第 1 週講義：for 迴圈").click();
  await expect(page.getByRole("heading", { name: "range 的範圍" })).toBeVisible();
  await page.screenshot({ path: "test-results/student-course-materials.png", fullPage: true });

  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("tab", { name: "學習地圖" }).click();
  await expect(page.getByRole("tab", { name: "學習地圖" })).toHaveAttribute("aria-selected", "true");
  await page.screenshot({ path: "test-results/student-course-learning-dark.png", fullPage: true });
  await page.getByRole("tab", { name: /參考資料/ }).click();
  await expect(page.getByRole("tab", { name: /參考資料/ })).toHaveAttribute("aria-selected", "true");
  await page.screenshot({ path: "test-results/student-course-materials-dark.png", fullPage: true });
  await context.close();

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mobile = await phone.newPage();
  await signIn(mobile, baseURL ?? "http://localhost:3100", STUDENT);
  await mobile.goto(`/courses/${COURSE.id}?tab=learning`);
  await expect(mobile.getByTestId("progress-concepts")).toBeVisible();
  await mobile.screenshot({ path: "test-results/student-course-learning-mobile.png", fullPage: true });
  await mobile.goto(`/courses/${COURSE.id}?tab=materials`);
  await expect(mobile.getByTestId("material-item")).toHaveCount(2);
  await mobile.screenshot({ path: "test-results/student-course-materials-mobile.png", fullPage: true });
  await phone.close();
});

test("a student cannot open a course they are not in, and teachers go to their own course page", async ({ signedIn: other, teacher }) => {
  await other.goto(`/courses/${COURSE.id}`);
  await expect(other.getByText("404")).toBeVisible();
  await teacher.goto(`/courses/${COURSE.id}`);
  await expect(teacher).toHaveURL(/\/teacher\/courses$/);
});
