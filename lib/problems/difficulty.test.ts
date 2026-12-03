import { describe, expect, it } from "vitest";
import { parseDifficulty } from "./difficulty";

describe("parseDifficulty", () => {
  it("reads 1–5 stars from numbers and form strings, and empty as not set", () => {
    expect(parseDifficulty(3)).toBe(3);
    expect(parseDifficulty("5")).toBe(5);
    expect(parseDifficulty(undefined)).toBeNull();
    expect(parseDifficulty(null)).toBeNull();
    expect(parseDifficulty("")).toBeNull();
  });

  it.each([0, 6, 1.5, "abc", true, [2]])("rejects %j", (value) => {
    expect(parseDifficulty(value)).toBe("invalid");
  });
});
