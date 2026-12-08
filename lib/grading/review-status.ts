import type { GradeStatus } from "@/lib/generated/prisma/enums";

/** Whether the teacher still has to look at a grade in this status (same rule as `needsReview` in ./review, usable in the browser). */
export function isWaitingStatus(status: GradeStatus | null): boolean {
  return status === "AI_GRADED" || status === "PENDING";
}

/** The status tabs inside each assignment on a course's review list, in the order the grade moves. */
export const REVIEW_STATUS_TABS = [
  { id: "all", label: "全部", status: undefined },
  { id: "pending", label: "待評分", status: "PENDING" },
  { id: "ai-graded", label: "AI 已評", status: "AI_GRADED" },
  { id: "confirmed", label: "教師已確認", status: "TEACHER_CONFIRMED" },
  { id: "published", label: "已公佈", status: "PUBLISHED" },
  { id: "ungraded", label: "沒有成績", status: null },
] as const satisfies readonly { id: string; label: string; status: GradeStatus | null | undefined }[];

export type ReviewStatusTab = (typeof REVIEW_STATUS_TABS)[number]["id"];

/** The status tab named in the URL, or「全部」for anything else. */
export function parseReviewStatus(value: string | string[] | undefined): ReviewStatusTab {
  const id = Array.isArray(value) ? value[0] : value;
  return REVIEW_STATUS_TABS.find((tab) => tab.id === id)?.id ?? "all";
}

function matches(tab: ReviewStatusTab, status: GradeStatus | null): boolean {
  const spec = REVIEW_STATUS_TABS.find((entry) => entry.id === tab);
  return !spec || spec.status === undefined || spec.status === status;
}

/** The items whose latest grade is in the tab's status. */
export function filterByReviewStatus<T extends { gradeStatus: GradeStatus | null }>(items: T[], tab: ReviewStatusTab): T[] {
  return items.filter((item) => matches(tab, item.gradeStatus));
}

/** How many attempts the entries stand for: a summary row carries its count, an attempt counts once. */
function weigh(items: { count?: number }[]): number {
  return items.reduce((sum, item) => sum + (item.count ?? 1), 0);
}

/**
 * The tabs to show with their counts.「沒有成績」only appears while some finished attempt has no grade at all,
 * or when the URL asks for it, so the usual four statuses stay the whole list.
 */
export function reviewStatusCounts(items: { gradeStatus: GradeStatus | null; count?: number }[], active: ReviewStatusTab): { id: ReviewStatusTab; label: string; count: number }[] {
  return REVIEW_STATUS_TABS.map((tab) => ({ id: tab.id, label: tab.label, count: weigh(filterByReviewStatus(items, tab.id)) })).filter(
    (tab) => tab.id !== "ungraded" || tab.count > 0 || active === "ungraded",
  );
}

export interface ProblemGroup<T> {
  problemId: string;
  title: string;
  /** Attempts still waiting for the teacher on this problem. */
  waiting: number;
  /** Attempts on this problem (summary rows count as many as they stand for). */
  total: number;
  items: T[];
}

/**
 * Splits one assignment's attempts by problem, in the order the problems sit in the assignment
 * (then by title), keeping the given order of attempts inside each problem.
 */
export function groupByProblem<T extends { problemId: string; problemTitle: string; problemOrder: number; gradeStatus: GradeStatus | null; count?: number }>(
  items: T[],
): ProblemGroup<T>[] {
  const groups = new Map<string, ProblemGroup<T>>();
  const order = new Map<string, number>();
  for (const item of items) {
    let group = groups.get(item.problemId);
    if (!group) {
      group = { problemId: item.problemId, title: item.problemTitle, waiting: 0, total: 0, items: [] };
      groups.set(item.problemId, group);
      order.set(item.problemId, item.problemOrder);
    }
    group.items.push(item);
    group.total += item.count ?? 1;
    if (isWaitingStatus(item.gradeStatus)) group.waiting += item.count ?? 1;
  }
  return [...groups.values()].sort((a, b) => (order.get(a.problemId) ?? 0) - (order.get(b.problemId) ?? 0) || a.title.localeCompare(b.title, "zh-TW"));
}

/** The problems a teacher has opened in one assignment, read from the URL (comma separated ids). */
export function parseOpenProblems(value: string | null): Set<string> {
  return new Set((value ?? "").split(",").filter(Boolean));
}
