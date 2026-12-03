import { describe, expect, it } from "vitest";
import { filterByReviewStatus, isWaitingStatus, parseReviewStatus, reviewStatusCounts } from "./review-status";

const items = [
  { id: "a", gradeStatus: "AI_GRADED" as const },
  { id: "b", gradeStatus: "AI_GRADED" as const },
  { id: "c", gradeStatus: "PENDING" as const },
  { id: "d", gradeStatus: "PUBLISHED" as const },
];

describe("parseReviewStatus", () => {
  it("reads known tabs and falls back to all", () => {
    expect(parseReviewStatus("ai-graded")).toBe("ai-graded");
    expect(parseReviewStatus(["published", "pending"])).toBe("published");
    expect(parseReviewStatus("AI_GRADED")).toBe("all");
    expect(parseReviewStatus(undefined)).toBe("all");
  });
});

describe("filterByReviewStatus", () => {
  it("keeps the items in the tab's status", () => {
    expect(filterByReviewStatus(items, "all").map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
    expect(filterByReviewStatus(items, "ai-graded").map((item) => item.id)).toEqual(["a", "b"]);
    expect(filterByReviewStatus(items, "confirmed")).toEqual([]);
    expect(filterByReviewStatus([...items, { id: "e", gradeStatus: null }], "ungraded").map((item) => item.id)).toEqual(["e"]);
  });
});

describe("reviewStatusCounts", () => {
  it("counts every status and hides 沒有成績 unless needed", () => {
    expect(reviewStatusCounts(items, "all")).toEqual([
      { id: "all", label: "全部", count: 4 },
      { id: "pending", label: "待評分", count: 1 },
      { id: "ai-graded", label: "AI 已評", count: 2 },
      { id: "confirmed", label: "教師已確認", count: 0 },
      { id: "published", label: "已公佈", count: 1 },
    ]);
    expect(reviewStatusCounts([...items, { gradeStatus: null }], "all").at(-1)).toEqual({ id: "ungraded", label: "沒有成績", count: 1 });
    expect(reviewStatusCounts(items, "ungraded").at(-1)).toEqual({ id: "ungraded", label: "沒有成績", count: 0 });
  });
});

describe("isWaitingStatus", () => {
  it("matches grades the teacher still has to look at", () => {
    expect(["PENDING", "AI_GRADED", "TEACHER_CONFIRMED", "PUBLISHED", null].map((status) => isWaitingStatus(status as never))).toEqual([true, true, false, false, false]);
  });
});
