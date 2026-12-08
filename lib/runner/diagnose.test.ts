import { describe, expect, it } from "vitest";
import { diagnoseMismatch, MISMATCH_TEXT } from "./diagnose";

const kind = (actual: string, expected: string) => diagnoseMismatch(actual, expected).kind;

describe("diagnoseMismatch", () => {
  it("spots unformatted floats in the Celsius to Fahrenheit problem", () => {
    // print(c * 9 / 5 + 32) passes the samples (0, 100) but not 36.6 or -273.15.
    expect(kind("97.88000000000001\n", "97.9\n")).toBe("decimal_places");
    expect(kind("-459.66999999999996\n", "-459.7\n")).toBe("decimal_places");
    expect(kind("97.90\n", "97.9\n")).toBe("decimal_places");
    expect(kind("212\n", "212.0\n")).toBe("decimal_places");
    expect(kind("攝氏 37 度 = 華氏 98.60000000000001 度\n", "攝氏 37 度 = 華氏 98.6 度\n")).toBe("decimal_places");
  });

  it("tells a wrong number from a rounding difference", () => {
    expect(kind("97.8\n", "97.9\n")).toBe("numbers_differ");
    expect(kind("98\n", "97.9\n")).toBe("numbers_differ");
    expect(kind("77.0\n86.0\n14.0\n-459.0\n", "77.0\n86.0\n14.0\n-459.4\n")).toBe("numbers_differ");
  });

  it("finds whitespace, case and line count differences", () => {
    expect(kind("1  2\n", "1 2\n")).toBe("whitespace");
    expect(kind("1\n\n2\n", "1\n2\n")).toBe("whitespace");
    expect(kind("  32.0\n", "32.0\n")).toBe("whitespace");
    expect(kind("華氏77.0度\n", "華氏 77.0 度\n")).toBe("whitespace");
    expect(kind("YES\n", "Yes\n")).toBe("letter_case");
    expect(kind("請輸入溫度：\n32.0\n", "32.0\n")).toBe("extra_lines");
    expect(kind("32.0\n", "32.0\n212.0\n")).toBe("missing_lines");
    expect(kind("abc\n", "xyz\n")).toBe("content");
    expect(kind("", "1\n")).toBe("no_output");
    expect(kind("  \n\n", "1\n")).toBe("no_output");
  });

  it("reports the first line that differs", () => {
    expect(diagnoseMismatch("1\n2\n4\n", "1\n2\n3\n").firstDiffLine).toBe(3);
    expect(diagnoseMismatch("1\n", "1\n2\n").firstDiffLine).toBe(2);
    expect(diagnoseMismatch("1 \r\n5\r\n", "1\n2\n").firstDiffLine).toBe(2);
    expect(diagnoseMismatch("", "1\n").firstDiffLine).toBeNull();
    expect(diagnoseMismatch("97.88\n", "97.9\n").firstDiffLine).toBeNull();
  });

  it("has a description for every kind", () => {
    for (const text of Object.values(MISMATCH_TEXT)) {
      expect(text.title).toBeTruthy();
      expect(text.hint).toBeTruthy();
    }
  });
});
