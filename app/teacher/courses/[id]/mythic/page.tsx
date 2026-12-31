import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GrantMythic, MythicSettings, SettleMythic } from "@/components/companion/mythic-admin";
import { ReportSection, StatTile } from "@/components/learning/learning-report";
import { TeacherHeader } from "@/components/teacher-header";
import { PageLoading } from "@/components/ui/loading-progress";
import { requireStaff } from "@/lib/auth/teacher";
import type { Ineligible } from "@/lib/companion/mythic";
import { loadMythicOverview, type MythicOverview } from "@/lib/companion/settlement";
import { companionImage, SPECIES, STAGE_NAMES } from "@/lib/companion/species";
import { COURSE_PERMISSIONS } from "@/lib/courses/access";
import { getStaffCourse } from "@/lib/courses/repository";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { formatTaipeiShort } from "@/lib/format/time";

/** The class's companions, and the settlement of the fourth stage by exam results. */
export default function MythicPage({ params }: PageProps<"/teacher/courses/[id]/mythic">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Mythic params={params} />
    </Suspense>
  );
}

const REASONS: Record<Ineligible, string> = { no_companion: "還沒選夥伴", stage: "還不是完全體", locked: "有考試仍鎖定", no_xp: "沒有考試得分" };

const BLOCKERS: Record<NonNullable<MythicOverview["blocker"]>, string> = {
  no_exam: "這門課沒有考試，所以沒有神獸這一級；學生的夥伴最高到完全體。",
  no_weight: "所有考試的權重都是 0，請先設定至少一場考試的權重。",
  pending_exam: "還有考試沒結束，或成績還沒全部公佈。全部公佈後就能結算。",
  nobody: "目前沒有學生符合資格。門檻對這門課太高時，可以在下方調低預計題數。",
};

const percent = (value: number) => `${Math.round(value * 100)}%`;

async function Mythic({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
  const course = await getStaffCourse(id, user);
  if (!course) notFound();
  await closeEndedAssignmentsAndGrade({ courseIds: [course.id] });
  const overview = await loadMythicOverview(course.id);
  if (!overview) notFound();
  const { rows, exams, quota, settlement, blocker } = overview;
  const canSettle = COURSE_PERMISSIONS[course.access].publish;
  const chosen = rows.filter((row) => row.selected);
  const pending = exams.filter((exam) => exam.pending > 0 && exam.weight > 0);

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/teacher/courses" className="hover:text-zinc-900 dark:hover:text-zinc-100">我的課程</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/teacher/courses/${course.id}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">{course.name}</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <Link href={`/teacher/courses/${course.id}/learning`} className="hover:text-zinc-900 dark:hover:text-zinc-100">學習地圖</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">學習夥伴與神獸結算</span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">學習夥伴與神獸結算</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            學生的夥伴依學習成果進化；最高的「神獸級完全體」看考試成績，約全班 10–15%，期末由老師結算一次。這份名單只有老師和助教看得到，學生只看得到自己的進度。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="已選夥伴" value={`${rows.filter((row) => row.companion).length} / ${overview.students}`} hint="已綁定的學生" />
          <StatTile label="完全體以上" value={rows.filter((row) => (row.companion?.stage ?? 0) >= 3).length} />
          <StatTile label={settlement ? "神獸級完全體" : "神獸名額"} value={settlement ? chosen.length : quota.min === quota.max ? quota.max : `${quota.min}–${quota.max}`} hint={settlement ? `${formatTaipeiShort(settlement.createdAt)} 結算` : `已綁定 ${overview.students} 人的 10–15%`} />
          <StatTile label="目前符合資格" value={rows.filter((row) => row.reason === null).length} />
        </div>

        <ReportSection title={settlement ? "神獸結算結果" : "結算神獸"} testId="mythic-settle">
          {settlement ? (
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              已於 {formatTaipeiShort(settlement.createdAt)} 結算，入選最低為 {settlement.cutoffXp} 神獸經驗值。之後考試成績更正而達到這個分數的學生，會在名單上出現「補發」。
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <p className="min-w-60 flex-1 text-sm text-zinc-700 dark:text-zinc-300">
                {blocker ? (
                  <>
                    {BLOCKERS[blocker]}
                    {blocker === "pending_exam" && <span className="mt-1 block text-zinc-500">等待中：{pending.map((exam) => `${exam.title}（${exam.pending} 人）`).join("、")}</span>}
                  </>
                ) : (
                  <>依目前成績，標示「將入選」的 {chosen.length} 位學生會成為神獸級完全體。</>
                )}
              </p>
              {canSettle ? (
                <SettleMythic courseId={course.id} disabled={blocker !== null} chosen={chosen.flatMap((row) => (row.companion ? [{ companionId: row.companion.id, name: row.name }] : []))} />
              ) : (
                <p className="text-sm text-zinc-500">由開課老師結算</p>
              )}
            </div>
          )}
        </ReportSection>

        <ReportSection title="全班名單" description="依神獸經驗值排列，同分先比掌握的知識點比例，再比作業完成率。" testId="mythic-list">
          {rows.length === 0 ? (
            <p className="text-sm text-zinc-500">還沒有學生綁定這門課。</p>
          ) : (
            <div className="-mx-5 overflow-x-auto px-5">
              <table className="w-full min-w-[46rem] text-left text-sm">
                <thead className="text-xs text-zinc-500">
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th scope="col" className="py-2 pr-3 font-medium">學生</th>
                    <th scope="col" className="py-2 pr-3 font-medium">夥伴</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">經驗值</th>
                    {exams.map((exam) => (
                      <th key={exam.id} scope="col" className="max-w-28 truncate py-2 pr-3 text-right font-medium" title={exam.title}>{exam.title}</th>
                    ))}
                    <th scope="col" className="py-2 pr-3 text-right font-medium">神獸經驗值</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">掌握</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">完成</th>
                    <th scope="col" className="py-2 font-medium">狀態</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.entryId} data-testid="mythic-row" className={`border-b border-zinc-100 last:border-0 dark:border-zinc-800/70 ${row.selected ? "bg-amber-50/70 dark:bg-amber-500/5" : ""}`}>
                      <th scope="row" className="py-2 pr-3 font-medium">
                        {row.name}
                        <span className="ml-2 text-xs font-normal text-zinc-500">{row.studentNumber}</span>
                      </th>
                      <td className="py-1 pr-3">
                        {row.companion ? (
                          <span className="flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element -- small local picture */}
                            <img src={companionImage(row.companion.species, row.companion.stage)} alt="" className="size-9" />
                            <span>
                              {row.companion.name}
                              <span className="block text-xs text-zinc-500">{SPECIES[row.companion.species].name} · {STAGE_NAMES[row.companion.stage]}</span>
                            </span>
                          </span>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums">{row.companion?.xp.toLocaleString("zh-TW") ?? "—"}</td>
                      {row.scores.map((score, index) => (
                        <td key={exams[index].id} className="py-2 pr-3 text-right tabular-nums">{score ?? "—"}</td>
                      ))}
                      <td className="py-2 pr-3 text-right font-semibold tabular-nums">{row.mythicXp}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{percent(row.masteredShare)}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{percent(row.completedShare)}</td>
                      <td className="py-2">
                        {row.selected ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">{settlement ? "神獸" : "將入選"}</span>
                        ) : row.canGrant && canSettle && row.companion ? (
                          <GrantMythic courseId={course.id} companionId={row.companion.id} name={row.name} />
                        ) : (
                          <span className="text-xs text-zinc-600 dark:text-zinc-400">{row.reason ? REASONS[row.reason] : "符合資格"}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ReportSection>

        <ReportSection title="門檻與權重" testId="mythic-config">
          <MythicSettings courseId={course.id} exams={exams} plannedProblems={overview.plannedProblems} editable={COURSE_PERMISSIONS[course.access].manage && !settlement} />
        </ReportSection>
      </main>
    </div>
  );
}
