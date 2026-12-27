import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConceptMap, LevelBadge } from "@/components/learning/concept-map";
import { ReportSection, StatTile } from "@/components/learning/learning-report";
import { percent } from "@/components/learning/levels";
import { PublishReports } from "@/components/learning/publish-reports";
import { COURSE_PERMISSIONS } from "@/lib/courses/access";
import { TeacherHeader } from "@/components/teacher-header";
import { requireStaff } from "@/lib/auth/teacher";
import { getStaffCourse } from "@/lib/courses/repository";
import { MASTERY_LABELS } from "@/lib/concepts/mastery";
import { buildClassMap, loadCourseLearning } from "@/lib/concepts/report";
import { PlacementBadge } from "@/components/placement/placement-result";
import { ClassPlacementView } from "@/components/placement/class-placement";
import { hasPlacementTest } from "@/lib/placement/bank";
import { summarizeClassPlacement } from "@/lib/placement/class-summary";
import { PageLoading } from "@/components/ui/loading-progress";

export default function LearningMapPage({ params }: PageProps<"/teacher/courses/[id]/learning">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <LearningMap params={params} />
    </Suspense>
  );
}

const SHORT: Record<string, string> = { UNPRACTICED: "—", NEEDS_WORK: "加強", DEVELOPING: "發展", MASTERED: "掌握" };

async function LearningMap({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
  const course = await getStaffCourse(id, user);
  if (!course) notFound();
  const data = await loadCourseLearning(id);
  if (!data) notFound();
  const map = buildClassMap(data);
  const name = new Map(data.catalog.map((concept) => [concept.id, concept.name]));
  const practiced = map.rows.filter((row) => row.student.attempts.length > 0).length;
  const weakest = [...map.summaries].filter((item) => item.counts.NEEDS_WORK > 0).sort((a, b) => b.counts.NEEDS_WORK - a.counts.NEEDS_WORK)[0];

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/teacher/courses" className="hover:text-zinc-900 dark:hover:text-zinc-100">我的課程</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/teacher/courses/${data.course.id}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">{data.course.name}</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">學習地圖</span>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">學習地圖</h1>
            <Link
              href={`/teacher/courses/${data.course.id}/mythic`}
              className="rounded-lg border border-indigo-300 px-3.5 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
            >
              學習夥伴與神獸結算
            </Link>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            依指派的作業整理出本課程涵蓋的知識點，並結合作答結果與 AI 助理在一般作業對話中的診斷，估計每位學生的掌握度。點學生姓名看個人學習報表。
          </p>
        </div>

        {COURSE_PERMISSIONS[course.access].publish && <PublishReports courseId={data.course.id} publishedAt={data.course.reportsPublishedAt?.toISOString() ?? null} />}

        <details className="rounded-xl border border-zinc-200 bg-white text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <summary className="cursor-pointer rounded-xl px-5 py-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40">掌握度怎麼算？</summary>
          <div className="space-y-2 px-5 pb-4 text-zinc-600 dark:text-zinc-400">
            <p>每一題作答對它用到的每個知識點給一個 0–100% 的分數，再依作答先後加權平均（越近的作答比重越高，看得出進步）。</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>一般作業完成：沒有卡住 100%；卡住後經 AI 補強而理解 75%；卡住且沒有解開 50%。</li>
              <li>一般作業未完成：依最後一次隱藏測資的通過比例；AI 記下卡住的知識點記 0%。作答中（還沒交卷）的題目只計入 AI 記下卡住的知識點（25%），AI 判斷理解的要等交卷或截止後才算分。</li>
              <li>考試只看測資：完成 100%，未完成依通過比例；因離開畫面而鎖定的考試不計入。</li>
              <li>起點檢測答對的題目，它檢查的知識點起始 85%，答錯 30%；當作最早的一筆紀錄，之後每次作答比重都比它高。略過檢測不計。</li>
              <li>80% 以上為「已掌握」，50–80% 為「發展中」，未滿 50% 為「需要加強」。</li>
            </ul>
            <p>AI 的診斷可能有誤，請搭配審核頁的對話全文判斷。</p>
          </div>
        </details>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="涵蓋知識點" value={map.concepts.length} hint={`共 ${data.problems.length} 題作業與考試`} />
          <StatTile label="已作答學生" value={`${practiced} / ${data.students.length}`} />
          <StatTile label="全班已掌握" value={map.summaries.filter((item) => item.level === "MASTERED").length} hint="個知識點（全班平均）" />
          <StatTile label="最多人需要加強" value={weakest ? (name.get(weakest.conceptId) ?? weakest.conceptId) : "—"} hint={weakest ? `${weakest.counts.NEEDS_WORK} 人` : "目前沒有"} />
        </div>

        {hasPlacementTest(data.course.languageId) && (
          <ReportSection
            title="起點檢測"
            description="學生加入課程時做的程度檢測（不用寫程式）。結果是學習地圖的起始熟練度，也讓 AI 助理調整引導的詳略；之後的作答比重更高。"
            testId="class-placement"
          >
            <ClassPlacementView summary={summarizeClassPlacement(data.course.languageId, data.students.filter((student) => student.bound).map((student) => student.placement))} />
          </ReportSection>
        )}

        <ReportSection title="知識點地圖（全班平均）" description="顏色越深代表全班平均掌握得越好；虛線框是本課程作業還沒涵蓋的知識點。" testId="class-map">
          <ConceptMap
            label={`${data.course.name}的知識點學習地圖`}
            catalog={data.catalog}
            covered={new Set(map.concepts)}
            nodes={
              new Map(
                map.summaries.map((item) => [
                  item.conceptId,
                  {
                    level: item.level,
                    detail: item.average === null ? "還沒有人練習" : `平均 ${percent(item.average)}${item.counts.NEEDS_WORK ? ` · ${item.counts.NEEDS_WORK} 人需加強` : ""}`,
                    hint: `出現在：${item.problems.join("、") || "（AI 在對話中記下）"}`,
                  },
                ]),
              )
            }
          />
        </ReportSection>

        <ReportSection title="作業涵蓋的知識點" description="題目的知識點由題目包指定，沒指定時依參考解答自動辨識。" testId="coverage">
          {data.problems.length === 0 ? (
            <p className="text-sm text-zinc-500">這門課還沒有指派題目。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-zinc-500">
                  <tr>
                    <th scope="col" className="py-1.5 pr-3 font-medium">題目</th>
                    <th scope="col" className="py-1.5 font-medium">知識點</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {data.problems.map((problem) => (
                    <tr key={problem.id}>
                      <th scope="row" className="py-2 pr-3 font-medium">
                        {problem.title}
                        {problem.mode === "EXAM" && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試</span>}
                      </th>
                      <td className="py-2">
                        <ul className="flex flex-wrap gap-1.5">
                          {problem.concepts.length === 0 && <li className="text-zinc-500">（未標註）</li>}
                          {problem.concepts.map((conceptId) => (
                            <li key={conceptId} className="rounded-md border border-zinc-200 px-1.5 py-0.5 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
                              {name.get(conceptId) ?? conceptId}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ReportSection>

        <ReportSection title="全班掌握度" description="每格是該生在該知識點的掌握度；滑過可看百分比與練習次數。" testId="class-heatmap">
          {data.students.length === 0 || map.concepts.length === 0 ? (
            <p className="text-sm text-zinc-500">還沒有學生或知識點。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="text-left text-sm">
                <thead className="text-xs text-zinc-500">
                  <tr>
                    <th scope="col" className="sticky left-0 bg-white py-1.5 pr-3 font-medium dark:bg-zinc-900">學生</th>
                    {map.concepts.map((conceptId) => (
                      <th key={conceptId} scope="col" className="min-w-16 px-0.5 py-1.5 text-center align-bottom font-medium">
                        {name.get(conceptId) ?? conceptId}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {map.rows.map(({ student, mastery }) => (
                    <tr key={student.entryId} data-testid="heatmap-row">
                      <th scope="row" className="sticky left-0 whitespace-nowrap bg-white py-0.5 pr-3 font-medium dark:bg-zinc-900">
                        <Link href={`/teacher/courses/${data.course.id}/students/${student.entryId}`} className="rounded text-indigo-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-300">
                          {student.studentNumber} {student.name}
                        </Link>
                        {!student.bound && <span className="ml-1.5 text-xs font-normal text-zinc-500">未綁定</span>}
                        {student.bound && (
                          <span className="ml-1.5 align-middle" title="起點檢測">
                            <PlacementBadge level={student.placement?.status === "COMPLETED" ? student.placement.level : null} skipped={student.placement?.status === "SKIPPED"} />
                          </span>
                        )}
                      </th>
                      {map.concepts.map((conceptId) => {
                        const item = mastery.get(conceptId);
                        const level = item?.level ?? "UNPRACTICED";
                        return (
                          <td key={conceptId} className="px-0.5 py-0.5">
                            <span
                              title={`${name.get(conceptId)}：${MASTERY_LABELS[level]}${item?.score !== null && item?.score !== undefined ? ` ${percent(item.score)}` : ""}，練習 ${item?.attempts ?? 0} 次`}
                              className="block"
                            >
                              <LevelBadge level={level}>
                                <span className="block w-full text-center">{SHORT[level]}</span>
                              </LevelBadge>
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ReportSection>
      </main>
    </div>
  );
}
