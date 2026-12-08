import { describe, expect, it } from "vitest";
import { filterByReviewStatus, groupByProblem, isWaitingStatus, parseOpenProblems, parseReviewStatus, reviewStatusCounts } from "./review-status";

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

describe("groupByProblem", () => {
  const row = (id: string, problemId: string, problemOrder: number, gradeStatus: "AI_GRADED" | "PUBLISHED" | null) => ({
    id,
    problemId,
    problemTitle: `題目${problemId}`,
    problemOrder,
    gradeStatus,
  });

  it("groups by problem in assignment order and counts waiting attempts", () => {
    const groups = groupByProblem([row("a", "p2", 1, "AI_GRADED"), row("b", "p1", 0, "PUBLISHED"), row("c", "p2", 1, "PUBLISHED"), row("d", "p1", 0, "AI_GRADED")]);
    expect(groups.map((group) => [group.problemId, group.title, group.waiting, group.items.map((item) => item.id)])).toEqual([
      ["p1", "題目p1", 1, ["b", "d"]],
      ["p2", "題目p2", 1, ["a", "c"]],
    ]);
    expect(groups[0]).not.toHaveProperty("order");
  });

  it("orders problems with the same place by title and returns nothing for no attempts", () => {
    expect(groupByProblem([row("a", "pB", 0, null), row("b", "pA", 0, null)]).map((group) => group.problemId)).toEqual(["pA", "pB"]);
    expect(groupByProblem([])).toEqual([]);
  });

  it("counts summary rows by the attempts they stand for", () => {
    const row = (problemId: string, gradeStatus: "AI_GRADED" | "PUBLISHED", count: number) => ({ problemId, problemTitle: problemId, problemOrder: 0, gradeStatus, count });
    const [group] = groupByProblem([row("p1", "AI_GRADED", 3), row("p1", "PUBLISHED", 4)]);
    expect([group.waiting, group.total]).toEqual([3, 7]);
    expect(reviewStatusCounts([row("p1", "AI_GRADED", 3), row("p1", "PUBLISHED", 4)], "all").slice(0, 3).map((tab) => tab.count)).toEqual([7, 0, 3]);
  });
});

describe("parseOpenProblems", () => {
  it("reads comma separated ids", () => {
    expect([...parseOpenProblems("p1,p2,")]).toEqual(["p1", "p2"]);
    expect(parseOpenProblems(null).size).toBe(0);
  });
});
