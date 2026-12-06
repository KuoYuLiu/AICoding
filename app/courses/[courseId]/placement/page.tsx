import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { PlacementTest, type UnitOption } from "@/components/placement/placement-test";
import { UserMenu, ViewAsBanner } from "@/components/user-menu";
import { homeFor } from "@/lib/auth/view-as";
import { getViewer } from "@/lib/auth/viewer";
import { getConceptUnits } from "@/lib/concepts/catalog";
import { listStudentCourses } from "@/lib/courses/problems";
import { getLanguage } from "@/lib/languages";
import { hasPlacementTest, placementUnits } from "@/lib/placement/bank";
import { getPlacementView } from "@/lib/placement/repository";

/** The placement test (起點檢測) for a course's language. Students land here right after joining a course. */
export default function PlacementPage({ params, searchParams }: PageProps<"/courses/[courseId]/placement">) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-zinc-500" aria-busy="true">載入中…</div>}>
      <Placement params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Placement({ params, searchParams }: { params: Promise<{ courseId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  if (viewer.role !== "STUDENT") redirect(homeFor(viewer.role));
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  const course = (await listStudentCourses(viewer.id)).find((item) => item.courseId === courseId);
  if (!course) notFound();
  if (!hasPlacementTest(course.languageId)) {
    if (query.from === "join") redirect("/");
    notFound();
  }
  const view = await getPlacementView(viewer.id, course.languageId);
  // Right after joining a second course in a language already tested, there is nothing to do here.
  if (query.from === "join" && view.state === "done") redirect("/");

  const conceptUnits = new Map(getConceptUnits(course.languageId).map((unit) => [unit.id, unit.concepts]));
  const units: UnitOption[] = placementUnits(course.languageId).map((unit) => ({
    id: unit.id,
    name: unit.name,
    examples: (conceptUnits.get(unit.id) ?? [])
      .slice(0, 3)
      .map((concept) => concept.name)
      .join("、"),
  }));
  const initial = view.state === "done" ? { state: "done" as const, record: { ...view.record, finishedAt: view.record.finishedAt.toISOString() } } : view;
  const backHref = query.from === "course" ? `/courses/${courseId}?tab=learning` : "/";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <UserMenu name={`${course.studentNumber} ${course.name}`} viewer={viewer} />
        </div>
        <ViewAsBanner viewer={viewer} />
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-8 sm:px-6">
        <nav aria-label="導覽路徑" className="text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            我的作業
          </Link>
          <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
          <Link href={`/courses/${courseId}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
            {course.courseName}
          </Link>
          <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
          <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">
            起點檢測
          </span>
        </nav>
        <PlacementTest courseId={courseId} courseName={course.courseName} languageName={getLanguage(course.languageId).name} units={units} initial={initial} backHref={backHref} />
      </main>
    </div>
  );
}
