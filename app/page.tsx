import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { Landing } from "@/components/landing";
import { JoinCourseForm } from "@/components/roster/join-course-form";
import { StatusBadge } from "@/components/ui/status-badge";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import { canTeach } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
import { listProblemsForPreview } from "@/lib/attempts/repository";
import { listStudentCourses } from "@/lib/courses/problems";
import { formatAssignmentWindow } from "@/lib/format/time";
import type { AttemptStatus } from "@/lib/generated/prisma/enums";
import { getLanguage } from "@/lib/languages";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";

export default function Home() {
  // The session is read at request time, so it streams in behind Suspense (cacheComponents).
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

const secondaryLink =
  "rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

function Header({ name, viewer }: { name: string; viewer: MenuViewer }) {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Brand />
        <UserMenu name={name} viewer={viewer} />
      </div>
      <ViewAsBanner viewer={viewer} />
    </header>
  );
}

async function HomeContent() {
  // Auth.js generates random tokens; mark this subtree as request-time before calling it.
  await connection();
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  const fallbackName = viewer.name ?? viewer.email;
  // Assistants start at their courses, where grading happens.
  if (viewer.role === "TA") redirect("/teacher/courses");

  if (canTeach(viewer.role)) {
    const problems = await listProblemsForPreview(viewer.id);
    return (
      <div className="flex min-h-screen flex-col">
        <Header name={fallbackName} viewer={viewer} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">題目總覽</h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">在「我的課程」開課並指派題目；這裡可以用學生視角預覽題目，預覽的作答不會進入任何課程。</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/teacher/courses" className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500">
                我的課程
              </Link>
              <Link href="/teacher/problems" className={secondaryLink}>
                題庫
              </Link>
              <Link href="/teacher/usage" className={secondaryLink}>
                用量與一致率
              </Link>
            </div>
          </div>
          {problems.length === 0 ? (
            <Empty title="目前沒有題目" body="到「題庫」新增題目。" />
          ) : (
            <ProblemList items={problems.map((problem) => ({ ...problem, href: `/problems/${problem.slug}` }))} preview />
          )}
        </main>
      </div>
    );
  }

  await closeEndedAssignmentsAndGrade({ userId: viewer.id });
  const courses = await listStudentCourses(viewer.id);
  const first = courses[0];
  // A student joins a course (binding this Google account to its roster) before seeing any problem.
  if (!first) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header name={fallbackName} viewer={viewer} />
        <main className="w-full flex-1 px-4 py-10 sm:px-6">
          <JoinCourseForm email={viewer.email} first />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header name={`${first.studentNumber} ${first.name}`} viewer={viewer} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">我的作業</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">選一個題目開始。AI 助理會用提問引導你一步步想出解法。</p>
        </div>
        {courses.map((course) => (
          <section key={course.courseId} aria-labelledby={`course-${course.courseId}`} data-testid="student-course" className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 id={`course-${course.courseId}`} className="text-lg font-semibold">
                {course.courseName}
              </h2>
              <p className="text-sm text-zinc-500">
                {[course.term, `學號 ${course.studentNumber}`].filter(Boolean).join(" · ")}
              </p>
              {course.reportsPublished && (
                <Link
                  href={`/courses/${course.courseId}/report`}
                  className="ml-auto rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                >
                  我的學習報告
                </Link>
              )}
            </div>
            {course.assignments.length === 0 ? (
              <Empty title="還沒有作業" body="老師還沒有在這門課建立作業，請稍後再來看看。" />
            ) : (
              <div className="space-y-3">
                {course.assignments.map((assignment) => {
                  const handedIn = assignment.problems.filter((problem) => problem.attemptStatus !== null && problem.attemptStatus !== "IN_PROGRESS").length;
                  return (
                    <details
                      key={assignment.id}
                      open={assignment.expanded}
                      data-testid="student-assignment"
                      className="group rounded-xl border border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:bg-zinc-800/60 [&::-webkit-details-marker]:hidden">
                        <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-90">
                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z" clipRule="evenodd" />
                        </svg>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="font-semibold">{assignment.title}</h3>
                          {assignment.mode === "EXAM" && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試</span>
                          )}
                          {assignment.state !== "open" && (
                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              {assignment.state === "upcoming" ? "尚未開始" : "已截止"}
                            </span>
                          )}
                          <span className="text-sm text-zinc-500 tabular-nums">{formatAssignmentWindow(assignment.startsAt, assignment.endsAt)}</span>
                        </div>
                        <span className="shrink-0 text-sm text-zinc-500 tabular-nums" data-testid="assignment-progress">
                          {assignment.state === "upcoming" ? `${assignment.problemCount} 題` : `已交 ${handedIn}／${assignment.problemCount} 題`}
                        </span>
                      </summary>
                      <div className="px-4 pb-4">
                        {assignment.state === "upcoming" ? (
                          <p className="rounded-xl border border-dashed border-zinc-300 px-5 py-4 text-sm text-zinc-500 dark:border-zinc-700">
                            共 {assignment.problemCount} 題，開始後就能作答。
                          </p>
                        ) : (
                          <ProblemList items={assignment.problems.map((problem) => ({ ...problem, href: `/courses/${course.courseId}/problems/${problem.slug}` }))} />
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        ))}
        <JoinCourseForm email={viewer.email} first={false} />
      </main>
    </div>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{body}</p>
    </div>
  );
}

interface ProblemItem {
  slug: string;
  title: string;
  languageId: string;
  attemptStatus: AttemptStatus | null;
  publishedTotal: number | null;
  /** Students' list only: exams get a badge. */
  mode?: "HOMEWORK" | "EXAM";
  href: string;
}

function ProblemList({ items, preview = false }: { items: ProblemItem[]; preview?: boolean }) {
  return (
    <ul className="grid gap-3">
      {items.map((problem) => (
        <li key={problem.href}>
          <Link
            href={problem.href}
            className="group flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate font-medium">{problem.title}</h3>
                {problem.mode === "EXAM" && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試</span>
                )}
                <StatusBadge status={problem.attemptStatus} />
                {problem.publishedTotal !== null && (
                  <span data-testid="published-total" className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    成績 {problem.publishedTotal} 分
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-zinc-500">{getLanguage(problem.languageId).name}</p>
            </div>
            <span className="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition group-hover:bg-indigo-500">
              {preview ? "預覽" : problem.attemptStatus === null ? "開始作答" : problem.attemptStatus === "IN_PROGRESS" ? "繼續作答" : "查看"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl animate-pulse px-4 py-24 sm:px-6" aria-busy="true" aria-label="載入中">
      <div className="h-7 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-6 grid gap-3">
        <div className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}
