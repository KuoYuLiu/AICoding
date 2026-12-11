import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { LearningReport } from "@/components/learning/learning-report";
import { PrintButton } from "@/components/learning/print-button";
import { UserMenu } from "@/components/user-menu";
import { homeFor } from "@/lib/auth/view-as";
import { getViewer } from "@/lib/auth/viewer";
import { findStudentCourse } from "@/lib/concepts/publish";
import { buildStudentReport, loadCourseLearning } from "@/lib/concepts/report";
import { PageLoading } from "@/components/ui/loading-progress";

/** A student's own learning report for one course, once the teacher has published reports. */
export default function StudentReportPage({ params }: PageProps<"/courses/[courseId]/report">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Report params={params} />
    </Suspense>
  );
}

async function Report({ params }: { params: Promise<{ courseId: string }> }) {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  if (viewer.role !== "STUDENT") redirect(homeFor(viewer.role));
  const { courseId } = await params;
  const entry = await findStudentCourse(viewer.id, courseId);
  if (!entry) notFound();
  const published = entry.course.reportsPublishedAt !== null;
  const data = published ? await loadCourseLearning(courseId, { userId: viewer.id }) : null;
  const student = data?.students[0];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur print:hidden dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <UserMenu name={`${entry.studentNumber} ${entry.name}`} viewer={viewer} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500 print:hidden">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">我的課程</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/courses/${entry.course.id}?tab=learning`} className="hover:text-zinc-900 dark:hover:text-zinc-100">{entry.course.name}</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">學習報告</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">我的學習報告</h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {[entry.course.name, entry.course.term, `${entry.studentNumber} ${entry.name}`].filter(Boolean).join(" · ")}
              </p>
            </div>
            {published && <PrintButton />}
          </div>
        </div>
        {data && student ? (
          <>
            <p className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-950 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-100">
              這份報告整理了你在這門課每一題的作答、和 AI 助理的對話中看得出的理解程度，以及老師公佈的成績。掌握度是估計值，用來找出值得再複習的觀念，不影響成績。
            </p>
            <LearningReport report={buildStudentReport(data, student, "student")} catalog={data.catalog} audience="student" />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900" data-testid="report-not-published">
            <p className="font-medium">老師還沒有公佈學習報告</p>
            <p className="mt-1 text-sm text-zinc-500">通常會在課程結束時公佈，屆時你可以在這裡看到自己的知識點地圖與學習歷程。</p>
          </div>
        )}
      </main>
    </div>
  );
}
