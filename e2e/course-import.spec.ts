import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_ADMIN, E2E_TA, E2E_TEACHER } from "./users";

const NEW_TEACHER = "e2e-import-teacher@example.test";
const NAMES = ["E2E 匯入課甲", "E2E 匯入課乙", "E2E 匯入課丙"];

async function cleanUp() {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Course" WHERE name = ANY($1)`, [NAMES]);
    await db.query(`DELETE FROM "User" WHERE email = $1`, [NEW_TEACHER]);
  });
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await cleanUp();
  await withDb(async (db) => {
    for (const [user, role] of [
      [E2E_ADMIN, "ADMIN"],
      [E2E_TA, "TA"],
    ] as const) {
      await db.query(
        `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = EXCLUDED.role`,
        [user.id, user.email, user.name, role],
      );
    }
    // Already exists: the import skips it.
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ('e2e-import-existing', $1, '115-1', 'python-3', $2, now())`, [NAMES[2], E2E_TEACHER.id]);
  });
});

test.afterAll(cleanUp);

test("an administrator previews and imports several courses with their teachers and assistants", async ({ page }) => {
  await signIn(page, "http://localhost:3100", E2E_ADMIN, "ADMIN");
  await page.goto("/teacher/courses");
  await page.getByText("批次匯入課程").click();
  const section = page.getByTestId("course-import");

  // The template downloads with a BOM so Excel reads the Chinese headers.
  const [download] = await Promise.all([page.waitForEvent("download"), section.getByRole("button", { name: "下載範本" }).click()]);
  expect(download.suggestedFilename()).toBe("課程匯入範本.csv");

  await section.getByLabel("課程清單").fill(`課程名稱,學期,程式語言,授課教師Gmail,教師姓名,助教Gmail,自學模式\n${NAMES[0]},115-1,Ruby,${NEW_TEACHER},新老師,,否`);
  await section.getByRole("button", { name: "預覽" }).click();
  await expect(section.getByTestId("course-import-error")).toContainText("第 2 行：不支援的程式語言「Ruby」");

  await section.getByLabel("課程清單").fill(
    [
      "課程名稱,學期,程式語言,授課教師Gmail,教師姓名,助教Gmail,自學模式",
      `${NAMES[0]},115-1,Python,${NEW_TEACHER},匯入新老師,${E2E_TA.email},否`,
      `${NAMES[1]},115-1,C++,${E2E_TEACHER.email},,,是`,
      `${NAMES[2]},115-1,Python,${E2E_TEACHER.email},,,否`,
    ].join("\n"),
  );
  await section.getByRole("button", { name: "預覽" }).click();
  const preview = section.getByTestId("course-import-preview");
  await expect(preview).toContainText("將建立 2 門課，略過 1 門已存在的課，新建 1 個帳號");
  await expect(preview.getByTestId("course-import-row").nth(0)).toContainText("新建教師帳號");
  await expect(preview.getByTestId("course-import-row").nth(1)).toContainText("C++ · 自學模式");
  await expect(preview.getByTestId("course-import-row").nth(2)).toContainText("已存在，略過");
  await page.screenshot({ path: "test-results/course-import-preview.png", fullPage: true });

  await preview.getByRole("button", { name: "確認建立 2 門課" }).click();
  const result = section.getByTestId("course-import-result");
  await expect(result).toContainText("已建立 2 門課，略過 1 門已存在的課，新建 1 個帳號");
  await expect(result.getByRole("link")).toHaveCount(2);
  await expect(page.getByTestId("course-card").filter({ hasText: NAMES[0] })).toContainText("開課 · 匯入新老師");
  await expect(page.getByTestId("course-card").filter({ hasText: NAMES[0] })).toContainText("開放加入");
  await page.screenshot({ path: "test-results/course-import-result.png", fullPage: true });

  await withDb(async (db) => {
    const { rows } = await db.query(
      `SELECT c.name, c."languageId", c."selfStudy", u.email, u.role, (SELECT count(*)::int FROM "CourseStaff" s WHERE s."courseId" = c.id) AS staff
       FROM "Course" c JOIN "User" u ON u.id = c."ownerId" WHERE c.name = ANY($1)`,
      [NAMES.slice(0, 2)],
    );
    expect(rows.sort((a, b) => NAMES.indexOf(a.name) - NAMES.indexOf(b.name))).toEqual([
      { name: NAMES[0], languageId: "python-3", selfStudy: false, email: NEW_TEACHER, role: "TEACHER", staff: 1 },
      { name: NAMES[1], languageId: "cpp-gpp", selfStudy: true, email: E2E_TEACHER.email, role: "TEACHER", staff: 0 },
    ]);
  });

  // Importing the same file again creates nothing.
  await section.getByLabel("課程清單").fill(`${NAMES[0]},115-1,Python,${NEW_TEACHER}`);
  await section.getByRole("button", { name: "預覽" }).click();
  await expect(preview).toContainText("將建立 0 門課，略過 1 門已存在的課");
  await expect(preview.getByRole("button", { name: "確認建立 0 門課" })).toBeDisabled();
});

test("teachers do not see the course import", async ({ page }) => {
  await signIn(page, "http://localhost:3100", E2E_TEACHER, "TEACHER");
  await page.goto("/teacher/courses");
  await expect(page.getByRole("heading", { name: "我的課程" })).toBeVisible();
  await expect(page.getByText("批次匯入課程")).toHaveCount(0);
});
