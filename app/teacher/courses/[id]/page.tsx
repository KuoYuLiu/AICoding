import { defaultAssistantChoice } from "@/lib/ai/models";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense, type ReactNode } from "react";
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
import { listAssignments } from "@/lib/courses/assignments";
import { getBuiltinMaterials } from "@/lib/materials/builtin";
import { BuiltinMaterialItems } from "@/components/materials/builtin-material-items";
import { countCourseTabs } from "@/lib/courses/tab-counts";
import { getStaffCourse } from "@/lib/courses/repository";
import { getLanguage, listLanguages } from "@/lib/languages";
import { ReviewQueue } from "@/components/teacher/review-queue";
import { COURSE_PERMISSIONS } from "@/lib/courses/access";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { collectGradeBatchesQuietly } from "@/lib/ai/grade-batch";
import { listReviewCounts } from "@/lib/grading/review";
import { listLockedAttempts } from "@/lib/exam/repository";
import { listRoster } from "@/lib/roster/repository";
import { PageLoading } from "@/components/ui/loading-progress";

export default function CoursePage({ params, searchParams }: PageProps<"/teacher/courses/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Course params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const OWNER_TABS = ["assignments", "review", "roster", "materials", "export", "staff", "settings"] as const;
const ASSISTANT_TABS = ["review", "assignments", "roster", "materials", "export"] as const;
type TabId = (typeof OWNER_TABS)[number];

/** Runs `load` only for the tab being shown; the other tabs keep what the browser already has. */
async function only<T>(when: boolean, load: () => Promise<T>): Promise<T | undefined> {
  return when ? load() : undefined;
}

async function Course({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireStaff();
  const { id } = await params;
  const course = await getStaffCourse(id, user);
  if (!course) notFound();
  const owner = course.access === "OWNER";
  // Assignments whose time is up are finished and sent to AI grading before anything is read.
  await closeEndedAssignmentsAndGrade({ courseIds: [course.id] });
  // Batch grading results are read after the response: asking the Claude API for each batch would hold the page.
  // Results that came back show on the next visit (a daily job collects them too).
  after(() => collectGradeBatchesQuietly());

  // Only the shown tab's data is read: on a large course the review list alone is thousands of rows.
  const requested = (await searchParams).tab;
  const order: readonly TabId[] = owner ? OWNER_TABS : ASSISTANT_TABS;
  const active: TabId = order.find((tab) => tab === requested) ?? order[0];
  const show = (...ids: TabId[]) => ids.includes(active);
  const [counts, queue, locked, entries, assignments, materials, staff, assistants] = await Promise.all([
    countCourseTabs(course.id),
    only(show("review"), () => listReviewCounts(user, course.id)),
    only(show("review"), () => listLockedAttempts(user, course.id)),
    only(show("roster"), () => listRoster(course.id)),
    only(show("assignments", "export"), () => listAssignments(course.id)),
    only(show("materials"), () => listMaterials(course.id)),
    only(owner && show("staff"), () => listCourseStaff(course.id)),
    only(owner && show("staff"), () => listAssistantAccounts()),
  ]);
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));
  const referenceChoices = getBuiltinMaterials(course.languageId).map((material) => ({ id: material.conceptId, title: material.title }));
  const canPublish = COURSE_PERMISSIONS[course.access].publish;

  const reviewTab: CourseTab = {
    id: "review",
    label: "審核作答",
    badge: counts.waiting > 0 ? `待 ${counts.waiting}` : String(counts.finished),
    size: counts.finished,
    content: queue === undefined ? undefined : <ReviewQueue courseId={course.id} counts={queue ?? []} canPublish={canPublish} locked={locked ?? []} canUnlock={COURSE_PERMISSIONS[course.access].unlock} />,
  };
  const assigned = assignments?.flatMap((assignment) => assignment.problems.map((problem) => ({ id: problem.id, title: problem.title, mode: assignment.mode, assignmentTitle: assignment.title })));
  const exportTab: CourseTab = { id: "export", label: "匯出成績", content: assigned && active === "export" ? <GradeExport courseId={course.id} problems={assigned} /> : undefined };
  const when = (id: TabId, render: () => ReactNode): ReactNode | undefined => (active === id ? render() : undefined);
  const ownerTabs: CourseTab[] = [
    {
      id: "assignments",
      label: "作業",
      badge: String(counts.assignments),
      size: counts.assignments,
      content: when("assignments", () => assignments && <CourseAssignments courseId={course.id} languageId={course.languageId} assignments={assignments} referenceChoices={referenceChoices} defaultAssistantModel={defaultAssistantChoice() ?? "haiku"} />),
    },
    reviewTab,
    { id: "roster", label: "名單", badge: `${course.bound}/${course.students}`, size: course.students, content: entries && <RosterManager courseId={course.id} entries={entries} joinCode={course.joinCode} /> },
    { id: "materials", label: "參考資料", badge: String(counts.materials), size: counts.materials, content: materials && (
        <div className="space-y-6">
          <CourseMaterials courseId={course.id} materials={materials} />
          <BuiltinLibrary languageId={course.languageId} />
        </div>
      ),
    },
    exportTab,
    { id: "staff", label: "助教", badge: String(counts.staff), content: staff && assistants && <CourseStaff courseId={course.id} staff={staff} assistants={assistants} /> },
    {
      id: "settings",
      label: "課程設定",
      content: when("settings", () => (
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
      )),
    },
  ];
  // Assistants see the same information without the controls (the APIs refuse changes too).
  const assistantTabs: CourseTab[] = [
    reviewTab,
    { id: "assignments", label: "作業", badge: String(counts.assignments), size: counts.assignments, content: when("assignments", () => assignments && <AssignmentsReadOnly assignments={assignments} />) },
    { id: "roster", label: "名單", badge: `${course.bound}/${course.students}`, size: course.students, content: entries && <RosterReadOnly entries={entries} /> },
    { id: "materials", label: "參考資料", badge: String(counts.materials), size: counts.materials, content: materials && (
        <div className="space-y-6">
          <MaterialsReadOnly materials={materials} />
          <BuiltinLibrary languageId={course.languageId} />
        </div>
      ),
    },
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

/** The platform's default materials for the course language, for teachers to read before listing them in assignments. */
function BuiltinLibrary({ languageId }: { languageId: string }) {
  const materials = getBuiltinMaterials(languageId);
  return (
    <section data-testid="builtin-library" aria-labelledby="builtin-library-heading" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 id="builtin-library-heading" className="text-sm font-semibold">
        平台預設教材（依知識點）
      </h2>
      {materials.length === 0 ? (
        <p className="mt-1 text-sm text-zinc-500">{getLanguage(languageId).name} 還沒有平台預設教材，之後會陸續補上。</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            每個知識點一份重點講義（重點、範例、常見錯誤、自我檢查）與官方文件連結。建立作業時會依題目的知識點自動列為「參考教材」，可以在作業表單增減；學生在解題畫面與課程頁看得到，AI 助理引導時也會適時附上。
          </p>
          <BuiltinMaterialItems materials={materials} className="mt-3" />
        </>
      )}
    </section>
  );
}
