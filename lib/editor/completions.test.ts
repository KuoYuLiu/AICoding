import { describe, expect, it } from "vitest";
import { getLanguage, listLanguages } from "@/lib/languages";
import { suggestionsAt, wordsInCode } from "./completions";

const csharp = getLanguage("csharp").completions;
const python = getLanguage("python-3").completions;

describe("editor suggestions", () => {
  it("every language has short, single-line suggestions with known kinds", () => {
    for (const language of listLanguages()) {
      expect(language.completions.length).toBeGreaterThan(10);
      for (const entry of language.completions) {
        expect(entry.label).not.toMatch(/\s/);
        // Below the edit-history threshold for a sudden large insertion.
        expect(entry.label.length).toBeLessThanOrEqual(30);
        expect(["keyword", "function", "method", "class", "module", "constant", "variable"]).toContain(entry.kind);
      }
    }
  });

  it("offers keywords, functions and the student's own names for a word being typed", () => {
    const result = suggestionsAt(python, "    pri", "total = 0\nfor i in range(n):\n    pri");
    expect(result.replace).toBe(3);
    const labels = result.suggestions.map((item) => item.label);
    expect(labels).toContain("print");
    expect(labels).toContain("total");
    expect(labels).not.toContain("pri");
    expect(result.suggestions.find((item) => item.label === "print")?.detail).toBe("印出內容，預設結尾換行");
  });

  it("after a dot, continues only the dotted names", () => {
    const result = suggestionsAt(csharp, "        Console.Wr", "");
    expect(result.replace).toBe(2);
    expect(result.suggestions.map((item) => item.insertText)).toEqual(["ReadLine", "WriteLine", "Write"]);
    expect(suggestionsAt(getLanguage("java").completions, "System.", "").suggestions.map((item) => item.insertText)).toContain("out.println");
  });

  it("lists each name in the code once, skipping very short or long ones", () => {
    expect(wordsInCode("a = 1\nanswer = answer + 1\n" + "x".repeat(31), "ans").sort()).toEqual(["answer"]);
  });
});
