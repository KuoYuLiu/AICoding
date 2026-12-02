import { withDb } from "./db";
import { expect, openCourseTab, test } from "./fixtures";

const COURSE = `E2E 自訂 prompt ${Date.now()}`;
const CUSTOM_ASSISTANT = "你是「{{課程名稱}}」的助教，只用一個問題引導學生。\n題目：{{題目敘述}}\n範例：{{範例測資}}";

test.afterAll(async () => {
  await withDb((db) => db.query(`DELETE FROM "Course" WHERE name = $1`, [COURSE]));
});

const prompts = (name: string) => withDb(async (db) => (await db.query(`SELECT "assistantPrompt", "graderPrompt" FROM "Course" WHERE name = $1`, [name])).rows[0]);

test("a teacher opens a course with the default prompts, then writes and restores the assistant's own", async ({ teacher }) => {
  await teacher.goto("/teacher/courses");
  const form = teacher.getByRole("region", { name: "開設新課程" });
  const assistant = form.getByRole("textbox", { name: /^AI 助理 prompt/ });

  // Both prompts start as the defaults, folded away.
  await expect(assistant).toBeHidden();
  await form.getByText("AI 助理與 AI 評分的 prompt（選用，預設已填好）").click();
  await expect.poll(() => assistant.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$"))), { timeout: 20_000 }).toBe(true);
  await expect(assistant).toHaveValue(/先讓學生試，試不出來再引導/);
  const grader = form.getByRole("textbox", { name: /^AI 評分 prompt/ });
  await expect(assistant).toHaveValue(/Python 程式學習助教[\s\S]*range\(1, n\)/);
  await expect(grader).toHaveValue(/你是「\{\{課程名稱\}\}」（Python 課程）的 AI 評分員/);
  await expect(form.getByTestId("assistant-prompt-state")).toHaveText("使用預設");
  await expect(form.getByTestId("grader-prompt-state")).toHaveText("使用預設");

  // Choosing another language switches both defaults to that language's wording.
  const language = form.getByRole("combobox", { name: "程式語言" });
  await language.selectOption({ label: "Java" });
  await expect(form.getByTestId("prompt-language-note")).toHaveText("預設 prompt 已換成 Java 版本。");
  await expect(assistant).toHaveValue(/Java 程式學習助教[\s\S]*System\.out\.println 觀察變數/);
  await expect(grader).toHaveValue(/（Java 課程）的 AI 評分員/);

  // A prompt without the problem is refused.
  await form.getByRole("textbox", { name: "課程名稱" }).fill(COURSE);
  await assistant.fill("你是助教，請直接引導。");
  await expect(form.getByTestId("assistant-prompt-state")).toHaveText("已自訂");
  await form.getByRole("button", { name: "開設課程" }).click();
  await expect(form.getByRole("alert")).toHaveText("AI 助理 prompt要保留 {{題目敘述}}，AI 才看得到作答內容");

  // An edited prompt stays when the language changes; the default one follows.
  await language.selectOption({ label: "C#" });
  await expect(form.getByTestId("prompt-language-note")).toHaveText("AI 助理 prompt是自訂的，沒有更動；要改用 C# 的預設，請按「還原預設」。");
  await expect(assistant).toHaveValue("你是助教，請直接引導。");
  await expect(grader).toHaveValue(/（C# 課程）的 AI 評分員/);

  // A valid prompt is saved with the course; the grader keeps the default (stored as null).
  await assistant.fill(CUSTOM_ASSISTANT);
  await form.getByRole("button", { name: "開設課程" }).click();
  await expect(teacher.getByRole("heading", { name: COURSE, level: 1 })).toBeVisible();
  expect(await prompts(COURSE)).toEqual({ assistantPrompt: CUSTOM_ASSISTANT, graderPrompt: null });

  // The settings tab shows the course's own prompt, opened, and can go back to the default.
  await openCourseTab(teacher, "課程設定");
  const settings = teacher.getByRole("region", { name: "課程設定" });
  await expect(settings.getByTestId("assistant-prompt-state")).toHaveText("已自訂");
  const saved = settings.getByRole("textbox", { name: /^AI 助理 prompt/ });
  await expect(saved).toHaveValue(CUSTOM_ASSISTANT);
  await settings.getByRole("button", { name: "還原預設" }).first().click();
  await expect(saved).toHaveValue(/C# 程式學習助教[\s\S]*Console\.WriteLine 觀察變數/);
  await expect(settings.getByTestId("assistant-prompt-state")).toHaveText("使用預設");
  await settings.getByRole("button", { name: "儲存", exact: true }).click();
  await expect(settings.getByRole("status")).toHaveText("已儲存。");
  expect(await prompts(COURSE)).toEqual({ assistantPrompt: null, graderPrompt: null });
});
