import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseForm } from "@/components/teacher/course-form";
import { CourseMaterials } from "@/components/teacher/course-materials";
import { CourseProblems } from "@/components/teacher/course-problems";
import { GradeExport } from "@/components/teacher/grade-export";
import { RosterManager } from "@/components/teacher/roster-manager";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { listMaterials } from "@/lib/courses/materials";
import { listAssignableProblems } from "@/lib/courses/problems";
import { getTeacherCourse } from "@/lib/courses/repository";
import { getLanguage, listLanguages } from "@/lib/languages";
import { listRoster } from "@/lib/roster/repository";

export default function CoursePage({ params }: PageProps<"/teacher/courses/[id]">) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-zinc-500" aria-busy="true">載入中…</div>}>
      <Course params={params} />
    </Suspense>
  );
}

async function Course({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher();
  const { id } = await params;
  const course = await getTeacherCourse(id, user.id);
  if (!course) notFound();
  const [entries, problems, materials] = await Promise.all([listRoster(course.id), listAssignableProblems(course.id, course.languageId), listMaterials(course.id)]);
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} role={user.role} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/teacher/courses" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              我的課程
            </Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">{course.name}</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{course.name}</h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{[course.term, getLanguage(course.languageId).name].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={`/teacher/courses/${course.id}/learning`}
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
              >
                學習地圖與報表
              </Link>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                已綁定 <span data-testid="bound-count" className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{course.bound}</span> / {course.students} 位
              </p>
            </div>
          </div>
        </div>

        <CourseProblems courseId={course.id} problems={problems} />

        <GradeExport courseId={course.id} problems={problems.filter((problem) => problem.assigned).map((problem) => ({ id: problem.id, title: problem.title, mode: problem.mode }))} />

        <CourseMaterials courseId={course.id} materials={materials} />

        <RosterManager courseId={course.id} entries={entries} joinCode={course.joinCode} />

        <details className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <summary className="cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40">課程設定</summary>
          <div className="px-5 pb-5">
            <CourseForm courseId={course.id} initial={{ name: course.name, term: course.term, languageId: course.languageId }} languages={languages} />
          </div>
        </details>
      </main>
    </div>
  );
}
