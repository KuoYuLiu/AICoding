import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { Landing } from "@/components/landing";
import { PlacementPrompt } from "@/components/placement/placement-prompt";
import { JoinCourseForm } from "@/components/roster/join-course-form";
import { Empty, ProblemList } from "@/components/student/assignment-list";
import { StudentCourseCard } from "@/components/student/course-card";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import { canTeach } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
import { listProblemsForPreview } from "@/lib/attempts/repository";
import { listStudentCourses } from "@/lib/courses/problems";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { getLanguage } from "@/lib/languages";
import { untestedLanguages } from "@/lib/placement/repository";
import { linkRosterCourses } from "@/lib/roster/repository";
import { LoadingProgress } from "@/components/ui/loading-progress";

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

  // Courses whose roster lists this student (same number and name) join on their own, also rosters imported later.
  const linked = viewer.viewingAs ? [] : await linkRosterCourses(viewer);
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
  const linkedIds = new Set(linked.map((course) => course.courseId));

  return (
    <div className="flex min-h-screen flex-col">
      <Header name={`${first.studentNumber} ${first.name}`} viewer={viewer} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">我的課程</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">點課程進去看作業與考試。老師的修課名單上有你的學號和姓名，課程就會自動出現在這裡，不用再輸入課程代碼。</p>
        </div>
        {linked.length > 0 && (
          <p role="status" data-testid="courses-linked" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
            老師的名單上有你，已自動加入：{linked.map((course) => course.courseName).join("、")}
          </p>
        )}
        <ul className="grid gap-4 sm:grid-cols-2">
          {courses.map((course) => (
            <StudentCourseCard key={course.courseId} course={course} newlyLinked={linkedIds.has(course.courseId)}>
              {inviteFor.has(course.courseId) && <PlacementPrompt courseId={course.courseId} languageName={getLanguage(course.languageId).name} />}
            </StudentCourseCard>
          ))}
        </ul>
        <JoinCourseForm email={viewer.email} first={false} />
      </main>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-24 sm:px-6" aria-busy="true" aria-label="載入中">
      <LoadingProgress label="載入中" track className="mb-8" />
      <div className="animate-pulse">
      <div className="h-7 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-6 grid gap-3">
        <div className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-20 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
      </div>
    </div>
  );
}
