import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadGraderTemplate } from "./ai/grader";
import { loadAssistantTemplate } from "./ai/prompts";
import { normalizeLineEndings, readTextFile } from "./text-file";

describe("line endings", () => {
  it("turns CRLF and CR into LF", () => {
    expect(normalizeLineEndings("a\r\nb\rc\n")).toBe("a\nb\nc\n");
    const file = path.join(mkdtempSync(path.join(tmpdir(), "aicoding-")), "crlf.txt");
    writeFileSync(file, "5\r\n15\r\n");
    expect(readTextFile(file)).toBe("5\n15\n");
  });

  it("parses prompts checked out with Windows line endings", () => {
    const crlf = (text: string) => text.replace(/\n/g, "\r\n");
    const assistant = "# x\r\n\r\n## 主 prompt\r\n\r\n```text\r\n題目：{{題目敘述}}\r\n```\r\n";
    expect(() => loadAssistantTemplate(normalizeLineEndings(assistant))).not.toThrow();
    const grader = crlf("## 尺規\n\n| a |\n\n## AI 評分員 prompt\n\n```text\n{{對話紀錄}}\n```\n");
    expect(loadGraderTemplate(normalizeLineEndings(grader)).template).toContain("{{對話紀錄}}");
  });
});
