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

/**
 * The tabs to show with their counts.「沒有成績」only appears while some finished attempt has no grade at all,
 * or when the URL asks for it, so the usual four statuses stay the whole list.
 */
export function reviewStatusCounts(items: { gradeStatus: GradeStatus | null }[], active: ReviewStatusTab): { id: ReviewStatusTab; label: string; count: number }[] {
  return REVIEW_STATUS_TABS.map((tab) => ({ id: tab.id, label: tab.label, count: filterByReviewStatus(items, tab.id).length })).filter(
    (tab) => tab.id !== "ungraded" || tab.count > 0 || active === "ungraded",
  );
}
