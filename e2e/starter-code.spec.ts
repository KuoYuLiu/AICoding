import { resetStudentAttempts, withDb } from "./db";
import { editorText, expect, focusEditor, test } from "./fixtures";
import { E2E_COURSE, E2E_STUDENT } from "./users";

const SLUG = "py-debugging-03";
const URL = `/courses/${E2E_COURSE.id}/problems/${SLUG}`;
const MORSE = "py-dicts-15";
const SHOTS = process.env.SCREENSHOT_DIR;

test.describe.configure({ mode: "serial" });
test.beforeAll(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await withDb((db) =>
    db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") SELECT $1, id, $1 || '-a' FROM "Problem" WHERE slug = ANY($2) ON CONFLICT DO NOTHING`, [E2E_COURSE.id, [SLUG, MORSE]]),
  );
});
test.afterAll(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await withDb((db) => db.query(`DELETE FROM "CourseProblem" WHERE "courseId" = $1 AND "problemId" IN (SELECT id FROM "Problem" WHERE slug = ANY($2))`, [E2E_COURSE.id, [SLUG, MORSE]]));
});

test("the problem's code is in the editor, is not taken for a paste, and never replaces the student's code", async ({ signedIn: page }) => {
  await page.goto(URL);
  await expect.poll(() => editorText(page)).toContain("for i in range(1, n):");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/student-starter.png` });

  const saved = page.waitForResponse((response) => response.url().endsWith("/autosave") && response.ok());
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type("print(0)");
  await saved;
  await expect(page.getByTestId("blocked-toast")).toHaveCount(0);
  const events = await withDb(async (db) => (await db.query(`SELECT flagged FROM "EditEvent" e JOIN "Attempt" a ON a.id = e."attemptId" WHERE a."userId" = $1`, [E2E_STUDENT.id])).rows);
  expect(events.length).toBeGreaterThan(0);
  expect(events.every((row) => !row.flagged)).toBe(true);

  await page.reload();
  await expect.poll(() => editorText(page)).toContain("print(0)");

  // Emptied by the student: stays empty.
  const cleared = page.waitForResponse((response) => response.url().endsWith("/autosave") && response.ok());
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await cleared;
  await page.reload();
  await expect(page.locator(".monaco-editor .view-lines")).toBeVisible();
  await expect.poll(async () => (await editorText(page)).trim()).toBe("");
});

test("a table given in the statement is in the editor as a dictionary", async ({ signedIn: page }) => {
  await page.goto(`/courses/${E2E_COURSE.id}/problems/${MORSE}`);
  await expect.poll(() => editorText(page)).toContain('"A": ".-", "B": "-..."');
  await expect(page.getByTestId("blocked-toast")).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/student-morse.png` });
});

test("the problem form takes the starter code from the statement until the teacher writes their own", async ({ teacher }) => {
  await teacher.goto("/teacher/problems/new");
  const statement = teacher.getByRole("textbox", { name: "題目說明（Markdown）" });
  const starter = teacher.getByRole("textbox", { name: "預設程式碼" });
  await expect(async () => {
    await statement.fill("");
    await statement.fill("## 題目敘述\n\n請完成類別 `Dog`：\n\n```python\nclass Dog:\n    def __init__(self, name):\n        pass\n```\n");
    await expect(starter).toHaveValue("class Dog:\n    def __init__(self, name):\n        pass\n", { timeout: 1_000 });
  }).toPass();
  await expect(teacher.getByTestId("starter-mode")).toContainText("自動");
  if (SHOTS) await teacher.locator('section[aria-labelledby="problem-starter"]').screenshot({ path: `${SHOTS}/form-starter.png` });
  await starter.fill("class Dog:\n    pass\n");
  await expect(teacher.getByTestId("starter-mode")).toContainText("手動");
  await teacher.getByRole("button", { name: "依題目說明重新帶入" }).click();
  await expect(starter).toHaveValue(/__init__/);
});
