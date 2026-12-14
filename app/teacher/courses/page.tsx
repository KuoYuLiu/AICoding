import Link from "next/link";
import { Suspense } from "react";
import { CourseForm } from "@/components/teacher/course-form";
import { CourseImport } from "@/components/teacher/course-import";
import { TeacherHeader } from "@/components/teacher-header";
import { defaultPromptsByLanguage } from "@/lib/ai/course-prompts";
import { canTeach } from "@/lib/auth/roles";
import { requireStaff } from "@/lib/auth/teacher";
import { listStaffCourses } from "@/lib/courses/repository";
import { countWaitingByCourse } from "@/lib/grading/review";
import { getLanguage, listLanguages } from "@/lib/languages";
import { PageLoading } from "@/components/ui/loading-progress";

export default function CoursesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Courses />
    </Suspense>
  );
}

async function Courses() {
  const user = await requireStaff();
  const courses = await listStaffCourses(user);
  const waiting = await countWaitingByCourse(courses.map((course) => course.id));
  const teaches = canTeach(user.role);
  const admin = user.role === "ADMIN";
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{admin ? "所有課程" : "我的課程"}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {admin
              ? "系統管理者看得到並能管理所有老師的課。每門課有自己的修課名單和課程代碼。"
              : teaches
                ? "每門課有自己的修課名單和課程代碼。學生輸入課程代碼、學號和姓名就會加入那門課。"
                : "開課老師把你加為助教的課程。助教可以查看課程、審核與確認成績。"}
          </p>
        </div>

        {teaches && (
          <section aria-labelledby="new-course" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 id="new-course" className="mb-4 text-sm font-semibold">開設新課程</h2>
            <CourseForm languages={languages} defaultPrompts={defaultPromptsByLanguage()} />
          </section>
        )}

        {admin && (
          <details className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <summary className="cursor-pointer rounded text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
              批次匯入課程
              <span className="ml-2 font-normal text-zinc-500">一次建立多門課程與授課教師、助教（系統管理者）</span>
            </summary>
            <div className="mt-4">
              <CourseImport />
            </div>
          </details>
        )}

        {courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">還沒有課程</p>
            <p className="mt-1 text-sm text-zinc-500">{teaches ? "在上面填好課程名稱就可以開課。" : "開課老師把你加為助教後，課程會出現在這裡。"}</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  href={`/teacher/courses/${course.id}`}
                  data-testid="course-card"
                  className="block h-full rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
                >
                  <p className="font-medium">{course.name}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    {[course.term, getLanguage(course.languageId).name].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    {(waiting.get(course.id) ?? 0) > 0 && (
                      <span data-testid="course-waiting" className="rounded-full bg-indigo-600 px-2 py-0.5 font-medium text-white">待審核 {waiting.get(course.id)} 份</span>
                    )}
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      已綁定 {course.bound} / {course.students} 位
                    </span>
                    {course.access === "OWNER" && course.ownerId !== user.id && (
                      <span className="rounded-full bg-violet-50 px-2 py-0.5 font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">開課 · {course.ownerName}</span>
                    )}
                    {course.access === "TA" && (
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">助教 · {course.ownerName}</span>
                    )}
                    {course.joinCode ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">開放加入</span>
                    ) : (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">未開放加入</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
