import { describe, expect, it } from "vitest";
import { COURSE_IMPORT_TEMPLATE, parseCourseImport, parseLanguageWord, splitImportLine } from "./import-parse";

describe("splitImportLine", () => {
  it("keeps commas inside quotes and reads tab-separated lines", () => {
    expect(splitImportLine('A,115-1,Python,t@gmail.com,王,"a@gmail.com,b@gmail.com",是')).toEqual(["A", "115-1", "Python", "t@gmail.com", "王", "a@gmail.com,b@gmail.com", "是"]);
    expect(splitImportLine('"say ""hi""",x')).toEqual(['say "hi"', "x"]);
    expect(splitImportLine("A\t115-1\tC")).toEqual(["A", "115-1", "C"]);
  });
});

describe("parseLanguageWord", () => {
  it("accepts display names, ids and common spellings", () => {
    expect(parseLanguageWord("Python")).toBe("python-3");
    expect(parseLanguageWord("python-3")).toBe("python-3");
    expect(parseLanguageWord("ｃ＋＋")).toBe("cpp-gpp");
    expect(parseLanguageWord("C#")).toBe("csharp");
    expect(parseLanguageWord("java")).toBe("java");
    expect(parseLanguageWord("Ruby")).toBeNull();
    expect(parseLanguageWord("")).toBeNull();
  });
});

describe("parseCourseImport", () => {
  it("reads the template", () => {
    const parsed = parseCourseImport(COURSE_IMPORT_TEMPLATE);
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toEqual([
      { line: 2, name: "程式設計(一)甲班", term: "115-1", languageId: "python-3", teacherEmail: "wang.teacher@gmail.com", teacherName: "王小明", assistantEmails: ["chen.ta@gmail.com"], selfStudy: false },
      { line: 3, name: "程式設計(一)乙班", term: "115-1", languageId: "python-3", teacherEmail: "lin.teacher@gmail.com", teacherName: "林美華", assistantEmails: ["chen.ta@gmail.com", "huang.ta@gmail.com"], selfStudy: true },
      { line: 4, name: "資料結構", term: "115-1", languageId: "cpp-gpp", teacherEmail: "wang.teacher@gmail.com", teacherName: "王小明", assistantEmails: [], selfStudy: false },
    ]);
  });

  it("allows a file without a header, a BOM, blank lines and empty optional cells", () => {
    const parsed = parseCourseImport("﻿程設,,C, T@Gmail.com \r\n\r\n,,,,\n");
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toEqual([{ line: 1, name: "程設", term: null, languageId: "c-gcc", teacherEmail: "t@gmail.com", teacherName: null, assistantEmails: [], selfStudy: false }]);
  });

  it("reports every problem with its line", () => {
    const parsed = parseCourseImport(
      [
        "課程名稱,學期,程式語言,授課教師Gmail",
        ",115-1,Ruby,not-an-email",
        "A,115-1,Python,t@gmail.com,,t@gmail.com,也許",
        "B,115-1,Python,t@gmail.com,,bad",
        "C,115-1,Python,t@gmail.com",
        "c,115-1,python,T@gmail.com",
      ].join("\n"),
    );
    expect(parsed.rows.map((row) => row.name)).toEqual(["C"]);
    expect(parsed.errors).toEqual([
      { line: 2, message: "缺少課程名稱；不支援的程式語言「Ruby」，可填 Python、C、C++、Java、C#；授課教師 Gmail 格式不正確" },
      { line: 3, message: "授課教師不用再列為助教；自學模式要填「是」或「否」（空白為否）" },
      { line: 4, message: "助教 Gmail「bad」格式不正確" },
      { line: 6, message: "與第 5 行是同一門課（名稱、學期與授課教師都相同）" },
    ]);
  });

  it("limits the size of one import", () => {
    const text = Array.from({ length: 201 }, (_, i) => `課${i},,Python,t@gmail.com`).join("\n");
    expect(parseCourseImport(text)).toEqual({ rows: [], errors: [{ line: 0, message: "一次最多匯入 200 門課" }] });
  });
});
