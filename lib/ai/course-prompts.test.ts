import { describe, expect, it } from "vitest";
import { defaultPrompt, defaultPromptsByLanguage, parseCoursePrompt, placeholdersIn, PROMPT_MAX_CHARS, PROMPT_PLACEHOLDERS } from "./course-prompts";

describe("course prompts", () => {
  it("defaults come from prompts/ and use only known placeholders", () => {
    for (const kind of ["assistant", "grader"] as const) {
      const text = defaultPrompt(kind);
      expect(text.length).toBeGreaterThan(100);
      for (const name of placeholdersIn(text)) expect(PROMPT_PLACEHOLDERS[kind]).toHaveProperty(name);
    }
  });

  it("stores an empty prompt or one equal to the default as null", () => {
    expect(parseCoursePrompt(undefined, "assistant")).toEqual({ ok: true, value: null });
    expect(parseCoursePrompt("  ", "grader")).toEqual({ ok: true, value: null });
    expect(parseCoursePrompt(`\r\n${defaultPrompt("assistant").replace(/\n/g, "\r\n")}\r\n`, "assistant")).toEqual({ ok: true, value: null });
  });

  it("keeps an edited prompt with Unix line endings", () => {
    const edited = defaultPrompt("grader").replace("不超過 150 字", "不超過 80 字");
    expect(parseCoursePrompt(edited.replace(/\n/g, "\r\n"), "grader")).toEqual({ ok: true, value: edited });
  });

  it("rejects unknown or missing placeholders, long prompts and non-text", () => {
    expect(parseCoursePrompt("題目：{{題目敘述}} 解答：{{參考解答}}", "assistant")).toEqual({
      ok: false,
      error: "AI 助理 prompt有不認得的變數 {{參考解答}}，可用的變數請看欄位下方說明",
    });
    expect(parseCoursePrompt("你是助教", "assistant")).toMatchObject({ ok: false, error: expect.stringContaining("{{題目敘述}}") });
    expect(parseCoursePrompt(`{{題目敘述}}${"x".repeat(PROMPT_MAX_CHARS)}`, "assistant")).toMatchObject({ ok: false, error: expect.stringContaining("最多") });
    expect(parseCoursePrompt(42, "grader")).toEqual({ ok: false, error: "資料格式錯誤" });
  });

  it("has a default for each language and treats another language's default as the teacher's own", () => {
    const all = defaultPromptsByLanguage();
    expect(Object.keys(all)).toEqual(["python-3", "c-gcc", "cpp-gpp", "java", "csharp"]);
    expect(all.java.assistant).toContain("Java 程式學習助教");
    expect(all.java.grader).toContain("（Java 課程）的 AI 評分員");
    expect(parseCoursePrompt(all.java.assistant, "assistant", "java")).toEqual({ ok: true, value: null });
    expect(parseCoursePrompt(all.java.assistant, "assistant", "csharp")).toEqual({ ok: true, value: all.java.assistant });
  });
});
