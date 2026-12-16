import { withDb } from "./db";
import { expect, openCourseTab, test } from "./fixtures";
import { E2E_COURSE, E2E_TEACHER } from "./users";

const TITLE = "E2E 知識點題";
const clean = () => withDb((db) => db.query(`DELETE FROM "Problem" WHERE "authorId" = $1`, [E2E_TEACHER.id]));
test.beforeAll(clean);
test.afterAll(clean);

test("a teacher picks a problem's knowledge points, then filters the bank and the assignment picker by them", async ({ teacher }) => {
  test.setTimeout(90_000);
  await teacher.goto("/teacher/problems/new");
  const concepts = teacher.getByRole("region", { name: /知識點/ });
  const mode = teacher.getByTestId("concepts-mode");

  // Until the teacher picks, the boxes follow the reference solution.
  await teacher.getByRole("textbox", { name: "參考解答程式碼" }).fill("n = int(input())\nprint(n * 2)");
  await expect(mode).toContainText("自動");
  await expect(concepts.getByRole("checkbox", { name: "輸出 print" })).toBeChecked();
  await expect(concepts.getByRole("checkbox", { name: "讀取輸入 input" })).toBeChecked();
  await expect(concepts.getByRole("checkbox", { name: "除錯與邊界情況" })).not.toBeChecked();

  // Changing a box makes the choice the teacher's own.
  await concepts.getByRole("checkbox", { name: "除錯與邊界情況" }).check({ force: true });
  await concepts.getByRole("checkbox", { name: "輸出 print" }).uncheck({ force: true });
  await expect(mode).toContainText("手動");
  await teacher.getByRole("textbox", { name: "參考解答程式碼" }).fill("n = int(input())\nfor i in range(1):\n    print(n * 2)");
  await expect(concepts.getByRole("checkbox", { name: "for 迴圈與 range" })).not.toBeChecked();

  // The options follow the language; points both languages have stay picked.
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption({ label: "C" });
  await expect(concepts.getByRole("checkbox", { name: "指標與位址" })).toBeVisible();
  await expect(concepts.getByRole("checkbox", { name: "除錯與邊界情況" })).toBeChecked();
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption({ label: "Python" });
  await expect(concepts.getByRole("checkbox", { name: "串列 list" })).toBeVisible();

  await teacher.getByRole("textbox", { name: "題目名稱" }).fill(TITLE);
  await teacher.getByRole("textbox", { name: "題目說明（Markdown）" }).fill("讀入 n，輸出 2n。");
  // Difficulty: 1–5 stars; choosing the same star again clears it.
  await teacher.getByRole("radio", { name: "4 顆星（進階）" }).check({ force: true });
  await expect(teacher.getByTestId("difficulty-value")).toHaveText("4 顆星・進階");
  await teacher.getByRole("radio", { name: "4 顆星（進階）" }).click({ force: true });
  await expect(teacher.getByTestId("difficulty-value")).toHaveText("未設定");
  await teacher.getByRole("radio", { name: "3 顆星（中等）" }).check({ force: true });
  await teacher.getByRole("textbox", { name: "範例測資 1輸入" }).fill("3");
  await teacher.getByRole("textbox", { name: "範例測資 1預期輸出" }).fill("6");
  await teacher.getByRole("textbox", { name: "隱藏測資 1輸入" }).fill("10");
  await teacher.getByRole("textbox", { name: "隱藏測資 1預期輸出" }).fill("20");
  await teacher.getByRole("button", { name: "驗證並新增到題庫" }).click();
  await expect(teacher.getByRole("status")).toContainText("題目已通過驗證並加入題庫", { timeout: 30_000 });
  const saved = await withDb(async (db) => (await db.query(`SELECT concepts, difficulty FROM "Problem" WHERE title = $1`, [TITLE])).rows[0] as { concepts: string[]; difficulty: number });
  expect(saved.concepts).toEqual(["variables", "input", "type-conversion", "arithmetic", "debugging"]);
  expect(saved.difficulty).toBe(3);

  // The bank shows each problem's knowledge points and filters by language, then by knowledge point.
  const row = teacher.getByTestId("bank-problem").filter({ hasText: TITLE });
  const seeded = teacher.getByTestId("bank-problem").filter({ hasText: "從 1 加到 n" });
  await expect(row.getByRole("list", { name: "知識點" })).toHaveText(/讀取輸入 input.*除錯與邊界情況/);
  await expect(teacher.getByText("先選程式語言，就能再依單元與知識點篩選。")).toBeVisible();
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption("python-3");
  await expect(teacher).toHaveURL(/language=python-3/);
  await expect(seeded).toBeVisible();
  await teacher.getByRole("checkbox", { name: /^除錯與邊界情況/ }).click({ force: true });
  await expect(teacher).toHaveURL(/concept=debugging/);
  await expect(row).toBeVisible();
  await expect(seeded).toHaveCount(0);
  // The bundled practice set (problems/py-debugging-*) also has this knowledge point.
  const debuggingCount = await withDb(async (db) => Number((await db.query(`SELECT count(*) FROM "Problem" WHERE "languageId" = 'python-3' AND 'debugging' = ANY(concepts)`)).rows[0].count));
  await expect(teacher.getByTestId("bank-count")).toHaveText(new RegExp(`符合 ${debuggingCount} 題`));
  // The filtered list is an address: it survives a reload.
  await teacher.reload();
  await expect(teacher.getByRole("checkbox", { name: /^除錯與邊界情況/ })).toBeChecked();
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption("c-gcc");
  // Another language starts over without knowledge points: the Python problem goes away and the
  // bundled C practice set (problems/c-*) shows instead.
  await expect(row).toHaveCount(0);
  const cCount = await withDb(async (db) => Number((await db.query(`SELECT count(*) FROM "Problem" WHERE "languageId" = 'c-gcc'`)).rows[0].count));
  await expect(teacher.getByTestId("bank-count")).toHaveText(new RegExp(`符合 ${cCount} 題`));
  await teacher.getByRole("button", { name: "清除篩選" }).click();
  await expect(row).toBeVisible();
  await expect(seeded).toBeVisible();

  // Each problem shows its stars, and the bank filters by them.
  await expect(row.getByRole("img", { name: "難易度 3 顆星（中等）" })).toBeVisible();
  await expect(seeded.getByRole("img", { name: "難易度 1 顆星（入門）" })).toBeVisible();
  await teacher.getByRole("combobox", { name: "難易度" }).selectOption("3");
  await expect(teacher).toHaveURL(/difficulty=3/);
  await expect(seeded).toHaveCount(0);
  await expect(row).toBeVisible();
  await teacher.getByRole("combobox", { name: "難易度" }).selectOption("1");
  await expect(row).toHaveCount(0);
  await expect(seeded).toBeVisible();
  await teacher.getByRole("button", { name: "清除篩選" }).click();
  await expect(row).toBeVisible();

  // The edit form opens with the saved choice.
  await row.getByRole("link", { name: `編輯「${TITLE}」` }).click();
  await expect(teacher.getByTestId("concepts-mode")).toContainText("手動");
  await expect(teacher.getByRole("radio", { name: "3 顆星（中等）" })).toBeChecked();
  await expect(teacher.getByRole("region", { name: /知識點/ }).getByRole("checkbox", { name: "除錯與邊界情況" })).toBeChecked();
  await expect(teacher.getByRole("region", { name: /知識點/ }).getByRole("checkbox", { name: "輸出 print" })).not.toBeChecked();

  // Picking problems for an assignment can be narrowed the same way.
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await expect(teacher.getByTestId("picker-bank-item").filter({ hasText: "從 1 加到 n" })).toBeVisible();
  await teacher.getByRole("checkbox", { name: "篩選知識點：除錯與邊界情況" }).check({ force: true });
  await expect(teacher.getByTestId("picker-bank-item").filter({ hasText: "從 1 加到 n" })).toHaveCount(0);
  await expect(teacher.getByTestId("picker-bank-item").filter({ hasText: TITLE })).toBeVisible();
  await expect(teacher.getByTestId("picker-count")).toContainText(`符合 ${debuggingCount} 題`);
  await teacher.getByRole("checkbox", { name: "篩選知識點：除錯與邊界情況" }).uncheck({ force: true });
  await teacher.getByRole("combobox", { name: "難易度" }).selectOption("1");
  await expect(teacher.getByTestId("picker-bank-item").filter({ hasText: "從 1 加到 n" })).toBeVisible();
  await expect(teacher.getByTestId("picker-bank-item").filter({ hasText: TITLE })).toHaveCount(0);
});

test("the server refuses knowledge points from another language's catalog", async ({ teacher }) => {
  const response = await teacher.request.post("/api/teacher/problems", {
    data: {
      title: "E2E 錯誤知識點",
      languageId: "python-3",
      statement: "x",
      referenceSolution: "print(1)",
      samples: [{ input: "", output: "1" }],
      hidden: [{ input: "", output: "1" }],
      concepts: ["pointers"],
    },
  });
  expect(response.status()).toBe(400);
  expect((await response.json()).error).toBe("有知識點不屬於所選的程式語言，請重新勾選");
});
