import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseForm } from "@/components/teacher/course-form";
import { CourseAssignments } from "@/components/teacher/course-assignments";
import { CourseMaterials } from "@/components/teacher/course-materials";
import { CourseTabs } from "@/components/teacher/course-tabs";
import { GradeExport } from "@/components/teacher/grade-export";
import { RosterManager } from "@/components/teacher/roster-manager";
import { TeacherHeader } from "@/components/teacher-header";
import { defaultPromptsByLanguage } from "@/lib/ai/course-prompts";
import { requireStaff } from "@/lib/auth/teacher";
import { listAssistantAccounts, listCourseStaff } from "@/lib/accounts/course-staff";
import { AssignmentsReadOnly, MaterialsReadOnly, ReadOnlyNote, RosterReadOnly } from "@/components/teacher/course-readonly";
import { CourseStaff } from "@/components/teacher/course-staff";
import type { CourseTab } from "@/components/teacher/course-tabs";
import { listMaterials } from "@/lib/courses/materials";
import { listCourseAssignments } from "@/lib/courses/assignments";
import { getStaffCourse } from "@/lib/courses/repository";
import { getLanguage, listLanguages } from "@/lib/languages";
import { ReviewQueue } from "@/components/teacher/review-queue";
import { COURSE_PERMISSIONS } from "@/lib/courses/access";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { collectGradeBatchesQuietly } from "@/lib/ai/grade-batch";
import { listReviewQueue, needsReview } from "@/lib/grading/review";
import { listRoster } from "@/lib/roster/repository";

export default function CoursePage({ params }: PageProps<"/teacher/courses/[id]">) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-zinc-500" aria-busy="true">載入中…</div>}>
      <Course params={params} />
    </Suspense>
  );
}

async function Course({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
  const course = await getStaffCourse(id, user);
  if (!course) notFound();
  const owner = course.access === "OWNER";
  // Assignments whose time is up are finished and sent to AI grading, and batch results that came back
  // are stored, before the review list is read.
  await closeEndedAssignmentsAndGrade({ courseIds: [course.id] });
  await collectGradeBatchesQuietly();
  const [queue, entries, { assignments, bank }, materials, staff, assistants] = await Promise.all([
    listReviewQueue(user, course.id),
    listRoster(course.id),
    listCourseAssignments(course.id, course.languageId),
    listMaterials(course.id),
    owner ? listCourseStaff(course.id) : [],
    owner ? listAssistantAccounts() : [],
  ]);
  const assigned = assignments.flatMap((assignment) => assignment.problems.map((problem) => ({ id: problem.id, title: problem.title, mode: assignment.mode, assignmentTitle: assignment.title })));
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));

  const reviewItems = queue ?? [];
  const waiting = reviewItems.filter((item) => needsReview(item.gradeStatus)).length;
  const reviewTab: CourseTab = {
    id: "review",
    label: "審核作答",
    badge: waiting > 0 ? `待 ${waiting}` : String(reviewItems.length),
    content: <ReviewQueue items={reviewItems} canPublish={COURSE_PERMISSIONS[course.access].publish} />,
  };
  const exportTab: CourseTab = { id: "export", label: "匯出成績", content: <GradeExport courseId={course.id} problems={assigned} /> };
  const ownerTabs: CourseTab[] = [
    { id: "assignments", label: "作業", badge: String(assignments.length), content: <CourseAssignments courseId={course.id} languageId={course.languageId} assignments={assignments} bank={bank} /> },
    reviewTab,
    { id: "roster", label: "名單", badge: `${course.bound}/${course.students}`, content: <RosterManager courseId={course.id} entries={entries} joinCode={course.joinCode} /> },
    { id: "materials", label: "參考資料", badge: String(materials.length), content: <CourseMaterials courseId={course.id} materials={materials} /> },
    exportTab,
    { id: "staff", label: "助教", badge: String(staff.length), content: <CourseStaff courseId={course.id} staff={staff} assistants={assistants} /> },
    {
      id: "settings",
      label: "課程設定",
      content: (
        <section aria-labelledby="course-settings" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 id="course-settings" className="text-sm font-semibold">課程設定</h2>
          <div className="mt-4">
            <CourseForm
              courseId={course.id}
              initial={{ name: course.name, term: course.term, languageId: course.languageId, assistantPrompt: course.assistantPrompt, graderPrompt: course.graderPrompt, selfStudy: course.selfStudy }}
              languages={languages}
              defaultPrompts={defaultPromptsByLanguage()}
            />
          </div>
        </section>
      ),
    },
  ];
  // Assistants see the same information without the controls (the APIs refuse changes too).
  const assistantTabs: CourseTab[] = [
    reviewTab,
    { id: "assignments", label: "作業", badge: String(assignments.length), content: <AssignmentsReadOnly assignments={assignments} /> },
    { id: "roster", label: "名單", badge: `${course.bound}/${course.students}`, content: <RosterReadOnly entries={entries} /> },
    { id: "materials", label: "參考資料", badge: String(materials.length), content: <MaterialsReadOnly materials={materials} /> },
    exportTab,
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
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
              <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight">
                {course.name}
                {course.selfStudy && (
                  <span data-testid="self-study-badge" className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                    自學模式
                  </span>
                )}
              </h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{[course.term, getLanguage(course.languageId).name, course.ownerId === user.id ? null : `開課老師 ${course.ownerName}`].filter(Boolean).join(" · ")}</p>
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

        {!owner && <ReadOnlyNote />}
        <CourseTabs tabs={owner ? ownerTabs : assistantTabs} />
      </main>
    </div>
  );
}
