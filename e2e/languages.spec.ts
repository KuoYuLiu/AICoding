import type { Page } from "@playwright/test";
import { withDb } from "./db";
import { expect, focusEditor, openCourseTab, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const TITLE = "E2E C 語言兩倍";
const COURSE = `C 語言課 ${Date.now()}`;
const clean = () =>
  withDb(async (db) => {
    await db.query(`DELETE FROM "Course" WHERE "ownerId" = $1 AND name LIKE 'C 語言課%'`, [E2E_TEACHER.id]);
    await db.query(`DELETE FROM "Attempt" WHERE "problemId" IN (SELECT id FROM "Problem" WHERE title = $1)`, [TITLE]);
    await db.query(`DELETE FROM "Problem" WHERE title = $1`, [TITLE]);
  });
test.beforeAll(clean);
test.afterAll(clean);

async function replaceCode(page: Page, code: string) {
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(code);
}

test("a teacher opens a C course, adds a C problem and runs C code in the editor", async ({ teacher }) => {
  test.setTimeout(120_000);
  // The teacher opens a course in C.
  await teacher.goto("/teacher/courses");
  await expect(teacher.getByRole("combobox", { name: "程式語言" })).toContainText("Python");
  await teacher.getByRole("textbox", { name: "課程名稱" }).fill(COURSE);
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption({ label: "C" });
  await teacher.getByRole("button", { name: "開設課程" }).click();
  await expect(teacher.getByRole("heading", { name: COURSE, level: 1 })).toBeVisible();
  await expect(teacher.getByText(/^C$|· C$/).first()).toBeVisible();
  const courseUrl = teacher.url();

  // A C problem goes into the bank once its C reference solution passes.
  await teacher.goto("/teacher/problems/new");
  await teacher.getByRole("textbox", { name: "題目名稱" }).fill(TITLE);
  await teacher.getByRole("combobox", { name: "程式語言" }).selectOption({ label: "C" });
  await teacher.getByRole("textbox", { name: "題目說明（Markdown）" }).fill("讀入一個整數 n，輸出 n 的兩倍。");
  await teacher.getByRole("textbox", { name: "範例測資 1輸入" }).fill("3");
  await teacher.getByRole("textbox", { name: "範例測資 1預期輸出" }).fill("6");
  await teacher.getByRole("textbox", { name: "隱藏測資 1輸入" }).fill("-4");
  await teacher.getByRole("textbox", { name: "隱藏測資 1預期輸出" }).fill("-8");
  await teacher.getByRole("textbox", { name: "參考解答程式碼" }).fill('#include <stdio.h>\nint main(void) {\n  int n;\n  scanf("%d", &n);\n  printf("%d\\n", n * 2);\n  return 0;\n}\n');
  await teacher.getByRole("button", { name: "驗證並新增到題庫" }).click();
  await expect(teacher.getByRole("status")).toContainText("題目已通過驗證並加入題庫", { timeout: 60_000 });
  const row = teacher.getByTestId("bank-problem").filter({ hasText: TITLE });
  await expect(row).toContainText("C ·");

  // The C course offers only C problems.
  await teacher.goto(courseUrl);
  await openCourseTab(teacher, "作業");
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await expect(teacher.getByRole("button", { name: `加入「${TITLE}」` })).toBeVisible();
  await expect(teacher.getByRole("button", { name: "加入「從 1 加到 n」" })).toHaveCount(0);

  // In the editor, a compile error is explained, and a correct program passes the sample.
  await teacher.goto("/teacher/problems");
  await row.getByRole("link", { name: `預覽「${TITLE}」` }).click();
  await expect(teacher.getByText("main.c")).toBeVisible();
  await replaceCode(teacher, '#include <stdio.h>\nint main(void) { int n scanf("%d", &n); }');
  await teacher.getByRole("button", { name: "執行" }).click();
  const runPanel = teacher.getByRole("tabpanel", { name: "執行結果" });
  await expect(runPanel.getByText("編譯錯誤").first()).toBeVisible({ timeout: 60_000 });
  await expect(runPanel.getByText("（第 2 行）").first()).toBeVisible();

  await replaceCode(teacher, '#include <stdio.h>\nint main(void) { int n; scanf("%d", &n); printf("%d\\n", n * 2); return 0; }');
  await teacher.getByRole("button", { name: "執行" }).click();
  await expect(teacher.getByTestId("result-summary")).toContainText("範例測資 1 / 1 通過", { timeout: 60_000 });
});
