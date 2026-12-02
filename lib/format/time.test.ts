import { describe, expect, it } from "vitest";
import { formatTaipeiShort } from "./time";

describe("formatTaipeiShort", () => {
  it("shows month/day and 24-hour time in Taiwan", () => {
    expect(formatTaipeiShort("2026-12-01T01:05:00Z")).toBe("12/1 09:05");
    expect(formatTaipeiShort(new Date("2026-12-01T16:30:00Z"))).toBe("12/2 00:30");
  });
});
