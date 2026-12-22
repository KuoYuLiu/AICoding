import { withDb } from "./db";
import { expect, openCourseTab, signIn, test } from "./fixtures";
import { E2E_ADMIN, E2E_COURSE, E2E_TEACHER } from "./users";

const TITLE = "E2E 兩倍";
const clean = () => withDb((db) => db.query(`DELETE FROM "Problem" WHERE "authorId" = $1`, [E2E_TEACHER.id]));
test.beforeAll(clean);
test.afterAll(clean);

test("a teacher adds a problem to the bank only once the reference solution passes every case", async ({ teacher }) => {
  test.setTimeout(90_000);
  await teacher.goto("/teacher/problems");
  await expect(teacher.getByRole("heading", { name: "題庫", level: 1 })).toBeVisible();
  await expect(teacher.getByTestId("bank-problem").filter({ hasText: "從 1 加到 n" })).toContainText("內建題目");
  await teacher.getByRole("link", { name: "新增題目" }).click();

  await teacher.getByRole("textbox", { name: "題目名稱" }).fill(TITLE);
  await teacher.getByRole("textbox", { name: "題目說明（Markdown）" }).fill("讀入一個整數 n，輸出 n 的兩倍。");
  await teacher.getByRole("textbox", { name: "範例測資 1輸入" }).fill("3");
  await teacher.getByRole("textbox", { name: "範例測資 1預期輸出" }).fill("6");
  await teacher.getByRole("textbox", { name: "隱藏測資 1輸入" }).fill("10");
  await teacher.getByRole("textbox", { name: "隱藏測資 1預期輸出" }).fill("20");
  await teacher.getByRole("button", { name: "＋ 新增隱藏測資" }).click();
  await teacher.getByRole("textbox", { name: "隱藏測資 2輸入" }).fill("-4");
  await teacher.getByRole("textbox", { name: "隱藏測資 2預期輸出" }).fill("-8");

  // A wrong reference solution is caught case by case, and nothing is saved.
  await teacher.getByRole("textbox", { name: "參考解答程式碼" }).fill("n = int(input())\nprint(n + n if n > 0 else n)");
  await teacher.getByRole("button", { name: "驗證並新增到題庫" }).click();
  const alert = teacher.getByRole("alert").filter({ hasText: "沒通過" });
  await expect(alert).toContainText("參考解答有 1 筆測資沒通過，題目尚未儲存", { timeout: 30_000 });
  await expect(alert.getByTestId("verify-failure")).toHaveCount(1);
  await expect(alert.getByTestId("verify-failure")).toContainText("隱藏測資 2：答案不符");
  expect(await withDb(async (db) => (await db.query(`SELECT 1 FROM "Problem" WHERE title = $1`, [TITLE])).rowCount)).toBe(0);

  // Fixed, it is verified and saved.
  await teacher.getByRole("textbox", { name: "參考解答程式碼" }).fill("n = int(input())\nprint(n * 2)");
  await teacher.getByRole("button", { name: "驗證並新增到題庫" }).click();
  await expect(teacher.getByRole("status")).toContainText("題目已通過驗證並加入題庫", { timeout: 30_000 });
  const row = teacher.getByTestId("bank-problem").filter({ hasText: TITLE });
  await expect(row).toContainText("我出的題");
  await expect(row).toContainText("範例 1 筆、隱藏 2 筆");

  // Students' view shows the statement and the sample only.
  await row.getByRole("link", { name: `預覽「${TITLE}」` }).click();
  await expect(teacher.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
  await expect(teacher.getByText("讀入一個整數 n，輸出 n 的兩倍。").first()).toBeVisible();
  // Hidden cases (10→20, -4→-8) never reach the page. (The form just left stays hidden in the DOM.)
  await expect(teacher.getByText("-8", { exact: true }).filter({ visible: true })).toHaveCount(0);
  await expect(teacher.getByText("20", { exact: true }).filter({ visible: true })).toHaveCount(0);

  // It can be picked for an assignment in a course of the same language.
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await expect(teacher.getByRole("button", { name: `加入「${TITLE}」` })).toBeVisible();

  // The author edits it; the reference solution is checked again.
  await teacher.goto("/teacher/problems");
  await row.getByRole("link", { name: `編輯「${TITLE}」` }).click();
  await expect(teacher.getByRole("textbox", { name: "隱藏測資 2預期輸出" })).toHaveValue("-8");
  await teacher.getByRole("textbox", { name: "題目名稱" }).fill(`${TITLE}（改）`);
  await teacher.getByRole("button", { name: "驗證並儲存" }).click();
  await expect(teacher.getByRole("status")).toContainText("題目已通過驗證並更新", { timeout: 30_000 });

  // Unused, the author can delete it.
  const edited = teacher.getByTestId("bank-problem").filter({ hasText: `${TITLE}（改）` });
  await edited.getByRole("button", { name: `刪除「${TITLE}（改）」` }).click();
  await edited.getByRole("button", { name: `確定刪除「${TITLE}（改）」` }).click();
  await expect(edited).toHaveCount(0);
});

test("other teachers' and seeded problems cannot be edited or deleted", async ({ teacher }) => {
  const seeded = await withDb(async (db) => (await db.query(`SELECT id FROM "Problem" WHERE slug = 'sum-to-n'`)).rows[0].id as string);
  await teacher.goto("/teacher/problems");
  const row = teacher.getByTestId("bank-problem").filter({ hasText: "從 1 加到 n" });
  await expect(row.getByRole("link", { name: /編輯/ })).toHaveCount(0);
  expect((await teacher.request.delete(`/api/teacher/problems/${seeded}`)).status()).toBe(404);
  expect((await teacher.request.put(`/api/teacher/problems/${seeded}`, { data: {} })).status()).toBe(404);
  await teacher.goto(`/teacher/problems/${seeded}/edit`);
  await expect(teacher.getByText("404")).toBeVisible();
});

test("an administrator edits a built-in problem, and it is marked as changed", async ({ page, baseURL }) => {
  test.setTimeout(60_000);
  const remove = () => withDb((db) => db.query(`DELETE FROM "Problem" WHERE slug = 'e2e-built-in'`));
  await remove();
  await withDb(async (db) => {
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'ADMIN', now())
       ON CONFLICT (id) DO UPDATE SET role = 'ADMIN'`,
      [E2E_ADMIN.id, E2E_ADMIN.email, E2E_ADMIN.name],
    );
    await db.query(
      `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, "updatedAt")
       VALUES ('e2e-built-in', 'e2e-built-in', 'E2E 內建題', '讀入 n，輸出 n 的兩倍。', 'python-3', 'print(int(input()) * 2)', '{print,input}', now())`,
    );
    await db.query(
      `INSERT INTO "TestCase" (id, "problemId", name, input, "expectedOutput", hidden, "order")
       VALUES ('e2e-built-in-1', 'e2e-built-in', 'sample-1', '3', '6', false, 0), ('e2e-built-in-2', 'e2e-built-in', 'secret-1', '5', '10', true, 1)`,
    );
  });
  try {
    await signIn(page, baseURL ?? "http://localhost:3100", E2E_ADMIN, "ADMIN");
    await page.goto("/teacher/problems");
    await page.getByTestId("bank-problem").filter({ hasText: "E2E 內建題" }).getByRole("link", { name: "編輯「E2E 內建題」" }).click();
    await expect(page.getByTestId("shared-problem-note")).toContainText("這是內建題目");
    await page.getByRole("textbox", { name: "預設程式碼" }).fill("MORSE = {}");
    await page.getByRole("button", { name: "驗證並儲存" }).click();
    await expect(page.getByRole("status")).toContainText("題目已通過驗證並更新", { timeout: 30_000 });
    const row = page.getByTestId("bank-problem").filter({ hasText: "E2E 內建題" });
    await expect(row).toContainText("內建題目（已修改）");
    await expect(row.getByRole("button", { name: /刪除/ })).toHaveCount(0);
    const saved = await withDb(async (db) => (await db.query(`SELECT "starterCode", "authorId", "editedAt" FROM "Problem" WHERE slug = 'e2e-built-in'`)).rows[0]);
    expect(saved).toMatchObject({ starterCode: "MORSE = {}\n", authorId: null, editedAt: expect.any(Date) });
  } finally {
    await remove();
  }
});

test("a DOMjudge problem package fills the form, then saves after the usual check", async ({ teacher }) => {
  test.setTimeout(90_000);
  const { strToU8, zipSync } = await import("fflate");
  const files: Record<string, string> = {
    "triple/problem.yaml": "name: E2E 三倍\n",
    "triple/statement/problem.md": "# E2E 三倍\n讀入 n，輸出 3n。\n\nInput\n一個整數 n。\n\nOutput\n輸出 3n。\n\nSample Input 1\n2\nSample Output 1\n6\n",
    "triple/data/sample/1.in": "2\n",
    "triple/data/sample/1.ans": "6\n",
    "triple/data/secret/1.in": "5\n",
    "triple/data/secret/1.ans": "15\n",
    "triple/data/secret/2.in": "0\n",
    "triple/data/secret/2.ans": "0\n",
    "triple/submissions/accepted/a.py": "print(int(input()) * 3)\n",
    "triple/submissions/accepted/b.py": "n = int(input())\nprint(n + n + n)\n",
  };
  const buffer = Buffer.from(zipSync(Object.fromEntries(Object.entries(files).map(([name, text]) => [name, strToU8(text)]))));

  await teacher.goto("/teacher/problems/new");
  const importer = teacher.getByRole("region", { name: "從 DOMjudge 題目檔匯入（選用）" });
  const fileInput = teacher.getByLabel("DOMjudge 題目 zip 檔");
  // Choose a file only once React has hydrated the input; a change before that is lost.
  await expect.poll(() => fileInput.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$"))), { timeout: 20_000 }).toBe(true);
  // A file that is not a zip is refused.
  await teacher.getByLabel("DOMjudge 題目 zip 檔").setInputFiles({ name: "notes.zip", mimeType: "application/zip", buffer: Buffer.from("hello") });
  await expect(importer.getByRole("alert")).toHaveText("這不是 zip 檔");

  await teacher.getByLabel("DOMjudge 題目 zip 檔").setInputFiles({ name: "triple.zip", mimeType: "application/zip", buffer });
  await expect(importer.getByRole("status")).toContainText("已讀入「E2E 三倍」：範例 1 筆、隱藏 2 筆");
  await expect(teacher.getByTestId("import-notes")).toContainText("有 2 份正確解答，使用 a.py 當參考解答");
  await expect(teacher.getByRole("textbox", { name: "題目名稱" })).toHaveValue("E2E 三倍");
  // Sections become headings, and the sample is left to the sample test cases.
  const statement = teacher.getByRole("textbox", { name: "題目說明（Markdown）" });
  await expect(statement).toHaveValue("## 題目敘述\n\n讀入 n，輸出 3n。\n\n## 輸入說明\n\n一個整數 n。\n\n## 輸出說明\n\n輸出 3n。");
  // The same tidy-up is a button, for statements typed or pasted by hand.
  await statement.fill("讀入 n，輸出 3n。\n輸入：一個整數 n。\n輸出：3n。\n範例輸入\n2");
  await teacher.getByRole("button", { name: "整理成分段格式" }).click();
  await expect(statement).toHaveValue("## 題目敘述\n\n讀入 n，輸出 3n。\n\n## 輸入說明\n\n一個整數 n。\n\n## 輸出說明\n\n3n。");
  await expect(teacher.getByTestId("statement-format-note")).toContainText("已整理成");
  await expect(teacher.getByRole("textbox", { name: "隱藏測資 2預期輸出" })).toHaveValue("0\n");
  await expect(teacher.getByRole("textbox", { name: "參考解答程式碼" })).toHaveValue("print(int(input()) * 3)\n");

  await teacher.getByRole("button", { name: "驗證並新增到題庫" }).click();
  await expect(teacher.getByRole("status")).toContainText("題目已通過驗證並加入題庫", { timeout: 30_000 });
  await expect(teacher.getByTestId("bank-problem").filter({ hasText: "E2E 三倍" })).toContainText("範例 1 筆、隱藏 2 筆");

  // The problem page shows each section under its own heading.
  await teacher.getByRole("link", { name: "預覽「E2E 三倍」" }).first().click();
  await expect(teacher.getByRole("heading", { name: "輸入說明" })).toBeVisible();
  await expect(teacher.getByRole("heading", { name: "輸出說明" })).toBeVisible();
});
