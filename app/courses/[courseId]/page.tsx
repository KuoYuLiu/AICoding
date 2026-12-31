import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { StudentProgressView } from "@/components/learning/student-progress";
import { PlacementCard } from "@/components/placement/placement-result";
import { UNITS } from "@/lib/concepts/catalog";
import { hasPlacementTest } from "@/lib/placement/bank";
import { AssignmentList } from "@/components/student/assignment-list";
import { MaterialItems } from "@/components/student/material-items";
import { CourseTabs, type CourseTab } from "@/components/teacher/course-tabs";
import { UserMenu, ViewAsBanner } from "@/components/user-menu";
import { homeFor } from "@/lib/auth/view-as";
import { getViewer } from "@/lib/auth/viewer";
import { buildStudentProgress, loadCourseLearning } from "@/lib/concepts/report";
import { listMaterials } from "@/lib/courses/materials";
import { getChatLanguage } from "@/lib/ai/chat-language-store";
import { HTML_LANG, localizeMaterial, MATERIAL_TEXT } from "@/lib/materials/localized";
import { listCourseReferences } from "@/lib/materials/references";
import { getProblemLanguage } from "@/lib/problems/translations";
import { BuiltinMaterialItems } from "@/components/materials/builtin-material-items";
import { listStudentCourses } from "@/lib/courses/problems";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { linkRosterCourses } from "@/lib/roster/repository";
import { CompanionInvite, MyCompanion, type MyCompanionData } from "@/components/companion/my-companion";
import { syncCompanions, type CompanionState } from "@/lib/companion/repository";
import { loadStudentMythic } from "@/lib/companion/settlement";
import { XP_KIND_LABELS, type XpKind } from "@/lib/companion/xp";
import { PageLoading } from "@/components/ui/loading-progress";

/** A student's page for one course: its assignments, their own learning map, and the teacher's reference materials. */
export default function StudentCoursePage({ params }: PageProps<"/courses/[courseId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CoursePage params={params} />
    </Suspense>
  );
}

async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  if (viewer.role !== "STUDENT") redirect(homeFor(viewer.role));
  const { courseId } = await params;
  await closeEndedAssignmentsAndGrade({ userId: viewer.id, courseIds: [courseId] });
  const now = new Date();
  let [course] = await listStudentCourses(viewer.id, now, courseId);
  // A course link shared before the home page linked this roster: join it now if the roster lists the student.
  if (!course && !viewer.viewingAs && (await linkRosterCourses(viewer)).some((linked) => linked.courseId === courseId)) {
    [course] = await listStudentCourses(viewer.id, now, courseId);
  }
  if (!course) notFound();

  const [materials, learning, references, problemLanguage, chatLanguage] = await Promise.all([
    listMaterials(courseId),
    loadCourseLearning(courseId, { userId: viewer.id, startedBy: now }),
    listCourseReferences(courseId, now),
    getProblemLanguage(viewer.id),
    getChatLanguage(viewer.id),
  ]);
  const [companions, mythic] = await Promise.all([syncCompanions(courseId, { userId: viewer.id, learning, now }), loadStudentMythic(viewer.id, courseId, now)]);
  const companion = companions.get(viewer.id);
  const chooseHref = `/courses/${course.courseId}/companion`;
  // The same choice as the problem pane: the problem language, or the assistant's until one is picked.
  const readingLanguage = problemLanguage ?? chatLanguage;
  const referenceCount = new Set(references.flatMap((item) => item.materials.map((material) => material.conceptId))).size;
  const student = learning?.students[0];

  const tabs: CourseTab[] = [
    {
      id: "assignments",
      label: "作業",
      badge: String(course.assignments.length),
      content: <AssignmentList courseId={course.courseId} assignments={course.assignments} />,
    },
    {
      id: "learning",
      label: "學習地圖",
      content: (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">每次作答後都會更新。熟練度是估計值，用來找出值得再複習的觀念，不影響成績。</p>
            {course.reportsPublished && (
              <Link
                href={`/courses/${course.courseId}/report`}
                className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
              >
                我的學習報告
              </Link>
            )}
          </div>
          {student && hasPlacementTest(course.languageId) && (
            <PlacementCard
              record={student.placement}
              audience="student"
              unitNames={new Map(UNITS.map((unit) => [unit.id, unit.name]))}
              action={
                <Link
                  href={`/courses/${course.courseId}/placement?from=course`}
                  className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                >
                  {student.placement?.status === "COMPLETED" ? "重新檢測" : "開始檢測"}
                </Link>
              }
            />
          )}
          {learning && student ? (
            <StudentProgressView progress={buildStudentProgress(learning, student)} catalog={learning.catalog} name={course.name} />
          ) : null}
        </div>
      ),
    },
    {
      id: "companion",
      label: "我的夥伴",
      content: companion ? (
        <MyCompanion key={companion.id} courseId={course.courseId} data={companionData(companion)} mythic={mythic} placementHref={`/courses/${course.courseId}/placement?from=course`} />
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">你還沒有夥伴。按上方的「選夥伴」選一位，之後在這裡看牠的成長。</p>
      ),
    },
    {
      id: "materials",
      label: "參考資料",
      badge: String(materials.length + referenceCount),
      content:
        materials.length === 0 && references.length === 0 ? (
          <div data-testid="materials-empty" className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">老師還沒有提供參考資料</p>
            <p className="mt-1 text-sm text-zinc-500">老師新增講義或影片連結後，會出現在這裡，解題畫面也看得到。</p>
          </div>
        ) : (
          <div className="space-y-8">
            {materials.length > 0 && (
              <section className="space-y-3" aria-labelledby="course-materials-heading">
                <h2 id="course-materials-heading" className="text-base font-semibold">
                  老師的講義與連結
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">老師提供的講義與影片。講義點開就能閱讀，連結會在新分頁開啟。</p>
                <MaterialItems materials={materials} size="large" />
              </section>
            )}
            {references.length > 0 && (
              <section className="space-y-3" aria-labelledby="assignment-references-heading" data-testid="course-references">
                <h2 id="assignment-references-heading" lang={HTML_LANG[readingLanguage]} className="text-base font-semibold">
                  {MATERIAL_TEXT[readingLanguage].heading}
                </h2>
                <p lang={HTML_LANG[readingLanguage]} className="text-sm text-zinc-600 dark:text-zinc-400">
                  {MATERIAL_TEXT[readingLanguage].courseIntro}
                </p>
                {references.map((item) => (
                  <div key={item.assignmentId}>
                    <h3 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">{item.title}</h3>
                    <BuiltinMaterialItems materials={item.materials.map((material) => localizeMaterial(material, readingLanguage))} size="large" />
                  </div>
                ))}
              </section>
            )}
          </div>
        ),
    },
  ];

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
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">
              {course.courseName}
            </span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">{course.courseName}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{[course.term, `學號 ${course.studentNumber}`].filter(Boolean).join(" · ")}</p>
        </div>
        {!companion && !viewer.viewingAs && <CompanionInvite href={chooseHref} />}
        <CourseTabs tabs={tabs} />
      </main>
    </div>
  );
}

const RECENT_EVENTS = 6;

/** What the browser needs of the companion: totals and the latest few, not every record. */
function companionData(companion: CompanionState): MyCompanionData {
  const sources = (Object.keys(XP_KIND_LABELS) as XpKind[]).flatMap((kind) => {
    const events = companion.events.filter((event) => event.kind === kind);
    return events.length > 0 ? [{ kind, count: events.length, points: events.reduce((sum, event) => sum + event.points, 0) }] : [];
  });
  return {
    species: companion.species,
    name: companion.name,
    stage: companion.stage,
    stageSeen: companion.stageSeen,
    mythicPublic: companion.mythicPublic,
    xp: companion.xp,
    mastered: companion.mastered,
    gates: companion.gates,
    sources,
    recent: companion.events.slice(0, RECENT_EVENTS).map((event) => ({
      kind: event.kind,
      label: event.label,
      points: event.points,
      date: event.createdAt.toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" }),
    })),
  };
}
