import { describe, expect, it } from "vitest";
import { MAX_ROSTER_ROWS, namesMatch, normalizeStudentNumber, parseRoster } from "./parse";

describe("normalizeStudentNumber", () => {
  it("folds full-width characters, spaces and case", () => {
    expect(normalizeStudentNumber(" ｂ１１２ ００１ ")).toBe("B112001");
    expect(normalizeStudentNumber("s-01")).toBe("S-01");
  });
});

describe("namesMatch", () => {
  it("ignores spaces, width and case but not different names", () => {
    expect(namesMatch("王小明", " 王 小明 ")).toBe(true);
    expect(namesMatch("Amy Chen", "amy  CHEN")).toBe(true);
    expect(namesMatch("王小明", "王小名")).toBe(false);
    expect(namesMatch("", "")).toBe(false);
  });
});

describe("parseRoster", () => {
  it("reads comma, full-width comma and tab separated lines and skips a header", () => {
    const parsed = parseRoster("﻿學號,姓名\r\nb11200001, 王小明\nB11200002，陳小華\n\nB11200003\t\"林 小美\"\textra\n");
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toEqual([
      { studentNumber: "B11200001", name: "王小明" },
      { studentNumber: "B11200002", name: "陳小華" },
      { studentNumber: "B11200003", name: "林 小美" },
    ]);
  });

  it("reports bad lines with their line numbers", () => {
    const parsed = parseRoster("B1,王小明\nB2\nB1,重複\n學號?,張三");
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.errors).toEqual([
      { line: 2, message: "缺少姓名" },
      { line: 3, message: "學號與第 1 行重複" },
      { line: 4, message: "學號只能有英文、數字或「-」" },
    ]);
  });

  it("caps the number of rows", () => {
    const text = Array.from({ length: MAX_ROSTER_ROWS + 1 }, (_, index) => `S${index},學生${index}`).join("\n");
    expect(parseRoster(text)).toMatchObject({ rows: [], errors: [{ line: 0 }] });
  });
});
