import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LearningReport } from "@/components/learning/learning-report";
import { PrintButton } from "@/components/learning/print-button";
import { TeacherHeader } from "@/components/teacher-header";
import { requireStaff } from "@/lib/auth/teacher";
import { getStaffCourse } from "@/lib/courses/repository";
import { buildStudentReport, loadCourseLearning } from "@/lib/concepts/report";
import { PageLoading } from "@/components/ui/loading-progress";

export default function StudentReportPage({ params }: PageProps<"/teacher/courses/[id]/students/[entryId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <StudentReportView params={params} />
    </Suspense>
  );
}

async function StudentReportView({ params }: { params: Promise<{ id: string; entryId: string }> }) {
  const user = await requireStaff();
  const { id, entryId } = await params;
  const course = await getStaffCourse(id, user);
  if (!course) notFound();
  const data = await loadCourseLearning(id);
  const student = data?.students.find((item) => item.entryId === entryId);
  if (!data || !student) notFound();
  const report = buildStudentReport(data, student, "teacher");

  return (
    <div className="flex min-h-screen flex-col">
      <div className="print:hidden">
        <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      </div>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500 print:hidden">
            <Link href="/teacher/courses" className="hover:text-zinc-900 dark:hover:text-zinc-100">我的課程</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/teacher/courses/${data.course.id}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">{data.course.name}</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/teacher/courses/${data.course.id}/learning`} className="hover:text-zinc-900 dark:hover:text-zinc-100">學習地圖</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">{student.studentNumber} {student.name}</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {student.studentNumber} {student.name} 的學習報表
              </h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {[data.course.name, data.course.term].filter(Boolean).join(" · ")}
                {data.course.reportsPublishedAt ? " · 學生已看得到這份報告" : " · 尚未公佈給學生"}
              </p>
            </div>
            <PrintButton />
          </div>
        </div>
        <LearningReport report={report} catalog={data.catalog} audience="teacher" />
      </main>
    </div>
  );
}
