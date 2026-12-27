import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { ChooseCompanion } from "@/components/companion/choose-companion";
import { PageLoading } from "@/components/ui/loading-progress";
import { UserMenu, ViewAsBanner } from "@/components/user-menu";
import { homeFor } from "@/lib/auth/view-as";
import { getViewer } from "@/lib/auth/viewer";
import { findCompanion } from "@/lib/companion/repository";
import { listStudentCourses } from "@/lib/courses/problems";

/** Choosing the companion for a course. Students land here right after joining, before the placement test that hatches it. */
export default function CompanionPage({ params, searchParams }: PageProps<"/courses/[courseId]/companion">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Choose params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Choose({ params, searchParams }: { params: Promise<{ courseId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  if (viewer.role !== "STUDENT") redirect(homeFor(viewer.role));
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  const [course] = await listStudentCourses(viewer.id, new Date(), courseId);
  if (!course) notFound();
  const joining = query.from === "join";
  // The placement page itself goes on to the home page when there is nothing to test.
  const placement = `/courses/${courseId}/placement?from=join`;
  const nextHref = joining ? placement : `/courses/${courseId}?tab=companion`;
  if (await findCompanion(viewer.id, courseId)) redirect(nextHref);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <UserMenu name={`${course.studentNumber} ${course.name}`} viewer={viewer} />
        </div>
        <ViewAsBanner viewer={viewer} />
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              我的課程
            </Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/courses/${courseId}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
              {course.courseName}
            </Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">
              選夥伴
            </span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">選一位陪你學程式的夥伴</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">完成作業、掌握觀念就會累積經驗值，夥伴會跟著進化。剛開始是一顆蛋，做完起點檢測就會孵化。</p>
        </div>
        <ChooseCompanion courseId={courseId} nextHref={nextHref} laterHref={joining ? placement : `/courses/${courseId}`} hasExams={course.assignments.some((assignment) => assignment.mode === "EXAM")} />
      </main>
    </div>
  );
}
