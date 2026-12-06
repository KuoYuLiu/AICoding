import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { Landing } from "@/components/landing";
import { PlacementPrompt } from "@/components/placement/placement-prompt";
import { JoinCourseForm } from "@/components/roster/join-course-form";
import { AssignmentList, Empty, ProblemList } from "@/components/student/assignment-list";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import { canTeach } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
import { listProblemsForPreview } from "@/lib/attempts/repository";
import { listStudentCourses } from "@/lib/courses/problems";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { getLanguage } from "@/lib/languages";
import { untestedLanguages } from "@/lib/placement/repository";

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

const courseLink =
  "inline-flex items-center rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10";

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

  // One invitation per language not yet tested (or skipped), on the first course in that language.
  const untested = await untestedLanguages(viewer.id, courses.map((course) => course.languageId));
  const invited = new Set<string>();
  const inviteFor = new Set(
    courses.flatMap((course) => {
      if (!untested.has(course.languageId) || invited.has(course.languageId)) return [];
      invited.add(course.languageId);
      return [course.courseId];
    }),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header name={`${first.studentNumber} ${first.name}`} viewer={viewer} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">我的作業</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">選一個題目開始。AI 助理會用提問引導你一步步想出解法。點課程名稱可看學習地圖與老師提供的參考資料。</p>
        </div>
        {courses.map((course) => (
          <section key={course.courseId} aria-labelledby={`course-${course.courseId}`} data-testid="student-course" className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 id={`course-${course.courseId}`} className="text-lg font-semibold">
                <Link href={`/courses/${course.courseId}`} className="rounded hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:text-indigo-300">
                  {course.courseName}
                </Link>
              </h2>
              <p className="text-sm text-zinc-500">
                {[course.term, `學號 ${course.studentNumber}`].filter(Boolean).join(" · ")}
              </p>
              <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto" data-testid="course-links">
                <Link href={`/courses/${course.courseId}?tab=learning`} className={courseLink}>
                  學習地圖
                </Link>
                <Link href={`/courses/${course.courseId}?tab=materials`} className={courseLink}>
                  參考資料
                  <span className="ml-1.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-xs tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{course.materialCount}</span>
                </Link>
                {course.reportsPublished && (
                  <Link href={`/courses/${course.courseId}/report`} className={courseLink}>
                    我的學習報告
                  </Link>
                )}
              </div>
            </div>
            {inviteFor.has(course.courseId) && <PlacementPrompt courseId={course.courseId} languageName={getLanguage(course.languageId).name} />}
            <AssignmentList courseId={course.courseId} assignments={course.assignments} />
          </section>
        ))}
        <JoinCourseForm email={viewer.email} first={false} />
      </main>
    </div>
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
