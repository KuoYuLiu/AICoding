import { describe, expect, it } from "vitest";
import { parseAccounts, parseRoleWord } from "./parse";

describe("parseRoleWord", () => {
  it("reads Chinese and English role names, defaulting to teacher", () => {
    expect(parseRoleWord("系統管理者")).toBe("ADMIN");
    expect(parseRoleWord(" Admin ")).toBe("ADMIN");
    expect(parseRoleWord("老師")).toBe("TEACHER");
    expect(parseRoleWord("")).toBe("TEACHER");
    expect(parseRoleWord("助教")).toBe("TA");
    expect(parseRoleWord("ＴＡ")).toBe("TA");
    expect(parseRoleWord("學生")).toBeNull();
  });
});

describe("parseAccounts", () => {
  it("skips a header, lowercases emails and keeps names", () => {
    const parsed = parseAccounts("﻿Gmail,姓名,角色\r\nWang@Gmail.com, 王 老師 ,教師\nta1@gmail.com\t陳助教\t助教\n\nboss@gmail.com,,系統管理者\n");
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toEqual([
      { email: "wang@gmail.com", name: "王 老師", role: "TEACHER" },
      { email: "ta1@gmail.com", name: "陳助教", role: "TA" },
      { email: "boss@gmail.com", name: null, role: "ADMIN" },
    ]);
  });

  it("reports bad lines with their line numbers", () => {
    const parsed = parseAccounts("a@gmail.com,甲,教師\nnot-an-email,乙,教師\nb@gmail.com,丙,學生\nA@gmail.com,丁,助教");
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.errors).toEqual([
      { line: 2, message: "Email 格式不正確" },
      { line: 3, message: "角色要填「系統管理者」「教師」或「助教」" },
      { line: 4, message: "Email 與第 1 行重複" },
    ]);
  });

  it("limits the number of rows", () => {
    const text = Array.from({ length: 501 }, (_, i) => `t${i}@gmail.com,老師${i},教師`).join("\n");
    expect(parseAccounts(text).errors[0]?.message).toContain("500");
  });
});
