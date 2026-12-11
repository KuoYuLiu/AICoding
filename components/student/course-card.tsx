import Link from "next/link";
import type { ReactNode } from "react";
import type { StudentCourse } from "@/lib/courses/problems";
import { summarizeStudentCourse } from "@/lib/courses/student-summary";
import { formatTaipeiShort } from "@/lib/format/time";
import { getLanguage } from "@/lib/languages";

const secondaryLink =
  "inline-flex items-center rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

/** One course on the student's home page: what is due, and the way into its assignments, learning map and materials. */
export function StudentCourseCard({ course, newlyLinked, children }: { course: StudentCourse; newlyLinked: boolean; children?: ReactNode }) {
  const summary = summarizeStudentCourse(course);
  const href = `/courses/${course.courseId}`;
  const status =
    course.assignments.length === 0
      ? "還沒有作業"
      : summary.openAssignments === 0
        ? summary.upcomingAssignments > 0
          ? `${summary.upcomingAssignments} 份作業尚未開始`
          : "目前沒有進行中的作業"
        : summary.todoProblems > 0
          ? `${summary.openAssignments} 份進行中，待完成 ${summary.todoProblems} 題`
          : `${summary.openAssignments} 份進行中，都已交`;

  return (
    <li
      data-testid="student-course"
      className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition focus-within:ring-2 focus-within:ring-indigo-500/40 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">
            <Link href={href} className="rounded outline-none hover:text-indigo-700 focus-visible:underline dark:hover:text-indigo-300">
              {course.courseName}
            </Link>
          </h2>
          {summary.examOpen && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試進行中</span>
          )}
          {newlyLinked && (
            <span data-testid="course-linked" className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              新加入
            </span>
          )}
        </div>
        <p className="text-sm text-zinc-500">{[course.term, getLanguage(course.languageId).name, `學號 ${course.studentNumber}`].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="flex-1 space-y-1 text-sm" data-testid="course-summary">
        <p className={summary.todoProblems > 0 ? "font-medium text-zinc-800 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"}>{status}</p>
        {summary.nextDeadline && <p className="text-zinc-500 tabular-nums">最近截止 {formatTaipeiShort(summary.nextDeadline)}</p>}
      </div>
      {children}
      <div className="flex flex-wrap gap-2" data-testid="course-links">
        <Link
          href={href}
          className="inline-flex items-center rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          作業與考試
          <span className="sr-only">：{course.courseName}</span>
        </Link>
        <Link href={`${href}?tab=learning`} className={secondaryLink}>
          學習地圖
        </Link>
        <Link href={`${href}?tab=materials`} className={secondaryLink}>
          參考資料
          <span className="ml-1.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-xs tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{course.materialCount}</span>
        </Link>
        {course.reportsPublished && (
          <Link href={`${href}/report`} className={secondaryLink}>
            我的學習報告
          </Link>
        )}
      </div>
    </li>
  );
}
