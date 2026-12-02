import { describe, expect, it } from "vitest";
import { formatAssignmentWindow, formatTaipeiShort } from "./time";

describe("formatTaipeiShort", () => {
  it("shows month/day and 24-hour time in Taiwan", () => {
    expect(formatTaipeiShort("2026-12-01T01:05:00Z")).toBe("12/1 09:05");
    expect(formatTaipeiShort(new Date("2026-12-01T16:30:00Z"))).toBe("12/2 00:30");
  });
});

describe("formatAssignmentWindow", () => {
  it("shows the start and end in Taiwan time, or what is missing", () => {
    expect(formatAssignmentWindow("2026-12-03T01:00:00Z", "2026-12-10T15:59:00Z")).toBe("12/3 09:00 – 12/10 23:59");
    expect(formatAssignmentWindow("2026-12-03T01:00:00Z", null)).toBe("12/3 09:00 開始，不截止");
    expect(formatAssignmentWindow(null, "2026-12-10T15:59:00Z")).toBe("截止 12/10 23:59");
    expect(formatAssignmentWindow(null, null)).toBe("隨時可作答，不截止");
  });
});
