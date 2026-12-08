import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import type { StudentAssignment } from "@/lib/courses/problems";
import { formatAssignmentWindow } from "@/lib/format/time";
import type { AttemptStatus } from "@/lib/generated/prisma/enums";
import { getLanguage } from "@/lib/languages";

/** One course's assignments for a student, newest first; each collapses, and only the newest open one starts expanded. */
export function AssignmentList({
  courseId,
  assignments,
}: {
  courseId: string;
  assignments: StudentAssignment[];
}) {
  return assignments.length === 0 ? (
    <Empty
      title="還沒有作業"
      body="老師還沒有在這門課建立作業，請稍後再來看看。"
    />
  ) : (
    <div className="space-y-3">
      {assignments.map((assignment) => {
        const handedIn = assignment.problems.filter(
          (problem) =>
            problem.attemptStatus !== null &&
            problem.attemptStatus !== "IN_PROGRESS",
        ).length;
        return (
          <details
            key={assignment.id}
            open={assignment.expanded}
            data-testid="student-assignment"
            className="group rounded-xl border border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:bg-zinc-800/60 [&::-webkit-details-marker]:hidden">
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-90"
              >
                <path
                  fillRule="evenodd"
                  d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="font-semibold">{assignment.title}</h3>
                {assignment.mode === "EXAM" && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    考試
                  </span>
                )}
                {assignment.state !== "open" && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {assignment.state === "upcoming" ? "尚未開始" : "已截止"}
                  </span>
                )}
                <span className="text-sm text-zinc-500 tabular-nums">
                  {formatAssignmentWindow(
                    assignment.startsAt,
                    assignment.endsAt,
                  )}
                </span>
              </div>
              <span
                className="shrink-0 text-sm text-zinc-500 tabular-nums"
                data-testid="assignment-progress"
              >
                {assignment.state === "upcoming"
                  ? `${assignment.problemCount} 題`
                  : `已交 ${handedIn}／${assignment.problemCount} 題`}
              </span>
            </summary>
            <div className="px-4 pb-4">
              {assignment.state === "upcoming" ? (
                <p className="rounded-xl border border-dashed border-zinc-300 px-5 py-4 text-sm text-zinc-500 dark:border-zinc-700">
                  共 {assignment.problemCount} 題，開始後就能作答。
                </p>
              ) : (
                <ProblemList
                  items={assignment.problems.map((problem) => ({
                    ...problem,
                    href: `/courses/${courseId}/problems/${problem.slug}`,
                    // Never opened before the end time: it can no longer be started.
                    missed: assignment.state === "closed" && problem.attemptStatus === null,
                    // Past the end time: opened only to look at (read-only).
                    ended: assignment.state === "closed",
                  }))}
                />
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{body}</p>
    </div>
  );
}

export interface ProblemItem {
  slug: string;
  title: string;
  languageId: string;
  attemptStatus: AttemptStatus | null;
  publishedTotal: number | null;
  /** Students' list only: exams get a badge. */
  mode?: "HOMEWORK" | "EXAM";
  href: string;
  /** The assignment has ended and the student never opened this problem: shown, but not a link. */
  missed?: boolean;
  /** The assignment has ended: the problem opens read-only ("檢視"). */
  ended?: boolean;
}

export function ProblemList({
  items,
  preview = false,
}: {
  items: ProblemItem[];
  preview?: boolean;
}) {
  return (
    <ul className="grid gap-3">
      {items.map((problem) => {
        const details = (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-medium">{problem.title}</h3>
              {problem.mode === "EXAM" && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                  考試
                </span>
              )}
              {!problem.missed && <StatusBadge status={problem.attemptStatus} />}
              {problem.publishedTotal !== null && (
                <span
                  data-testid="published-total"
                  className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  成績 {problem.publishedTotal} 分
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {getLanguage(problem.languageId).name}
            </p>
          </div>
        );
        if (problem.missed) {
          return (
            <li key={problem.href}>
              <div
                data-testid="missed-problem"
                className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-4 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                {details}
                <span className="shrink-0 rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium dark:border-zinc-700">
                  已截止，未作答
                </span>
              </div>
            </li>
          );
        }
        return (
          <li key={problem.href}>
            <Link
              href={problem.href}
              className="group flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
            >
              {details}
              {!preview && (problem.ended || (problem.attemptStatus !== null && problem.attemptStatus !== "IN_PROGRESS")) ? (
                <span data-testid="view-problem" className="shrink-0 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 shadow-sm transition group-hover:border-indigo-300 group-hover:text-indigo-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                  檢視
                </span>
              ) : (
                <span className="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition group-hover:bg-indigo-500">
                  {preview ? "預覽" : problem.attemptStatus === null ? "開始作答" : "繼續作答"}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
