import type { Concept } from "@/lib/concepts/catalog";
import { MASTERY_LABELS } from "@/lib/concepts/mastery";
import type { ReportAudience, ReportTimelineItem, StudentReport } from "@/lib/concepts/report";
import { DIMENSION_NAMES, LEVEL_LABELS } from "@/lib/grading/rubric";
import { PlacementCard } from "@/components/placement/placement-result";
import { UNITS } from "@/lib/concepts/catalog";
import { ConceptMap, LevelBadge } from "./concept-map";
import { percent, RUBRIC_CELL } from "./levels";

function date(value: Date): string {
  return value.toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "numeric", day: "numeric" });
}

export function ReportSection({ title, description, children, testId }: { title: string; description?: string; children: React.ReactNode; testId?: string }) {
  return (
    <section data-testid={testId} className="break-inside-avoid rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

const STATUS_TEXT: Record<ReportTimelineItem["status"], string> = { IN_PROGRESS: "作答中", COMPLETED: "已完成", INCOMPLETE: "未完成", LOCKED: "已鎖定" };
const TRACE_TEXT: Record<ReportTimelineItem["concepts"][number]["trace"], string> = {
  practiced: "練習",
  understood: "理解",
  reinforced: "卡住→補強後理解",
  struggled: "卡住",
};

/** A student's learning report: the same view for the teacher and, once published, the student. */
export function LearningReport({ report, catalog, audience }: { report: StudentReport; catalog: Concept[]; audience: ReportAudience }) {
  const byId = new Map(catalog.map((concept) => [concept.id, concept]));
  const name = (id: string) => byId.get(id)?.name ?? id;
  const mastery = new Map(report.mastery.map((item) => [item.conceptId, item]));
  const count = (level: string) => report.mastery.filter((item) => item.level === level).length;
  const graded = report.timeline.filter((item) => item.grade && item.grade.levels.length > 0);
  const you = audience === "student" ? "你" : "學生";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" data-testid="report-tiles">
        <StatTile label="已掌握" value={count("MASTERED")} hint={`共 ${report.concepts.length} 個知識點`} />
        <StatTile label="發展中" value={count("DEVELOPING")} />
        <StatTile label="需要加強" value={count("NEEDS_WORK")} />
        <StatTile label="作答題數" value={report.timeline.length} />
        <StatTile label="與 AI 對話" value={report.timeline.reduce((sum, item) => sum + item.turns, 0)} hint="輪" />
        <StatTile label="補強後理解" value={report.mastery.reduce((sum, item) => sum + item.reinforced, 0)} hint="次" />
      </div>

      <PlacementCard record={report.placement} audience={audience} unitNames={new Map(UNITS.map((unit) => [unit.id, unit.name]))} />

      <ReportSection title="知識點學習地圖" description={`依先備關係由左到右排列；顏色越深代表${you}掌握得越好，百分比是掌握度。`} testId="report-map">
        <ConceptMap
          label={`${report.student.name}的知識點學習地圖`}
          catalog={catalog}
          covered={new Set(report.concepts)}
          nodes={
            new Map(
              report.mastery.map((item) => [
                item.conceptId,
                {
                  level: item.level,
                  detail: item.level === "UNPRACTICED" ? "尚未練習" : `${MASTERY_LABELS[item.level]} · ${percent(item.score)}`,
                  hint: `練習 ${item.attempts} 次，卡住 ${item.struggled} 次，補強後理解 ${item.reinforced} 次`,
                },
              ]),
            )
          }
        />
      </ReportSection>

      <ReportSection title="建議優先複習" testId="report-suggestions">
        {report.suggestions.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">目前沒有需要加強的知識點，繼續保持！</p>
        ) : (
          <ol className="space-y-3 text-sm">
            {report.suggestions.map((item, index) => (
              <li key={item.conceptId} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">{index + 1}</span>
                <div>
                  <p className="font-medium">
                    {name(item.conceptId)}
                    {item.becauseOf && <span className="ml-2 text-xs font-normal text-zinc-500">先備觀念：學好它才能學好「{name(item.becauseOf)}」</span>}
                  </p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">{byId.get(item.conceptId)?.description}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </ReportSection>

      <ReportSection title="各知識點的表現" description="AI 觀察是 AI 助理在一般作業的對話中記下的，僅供參考。" testId="report-concepts">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr>
                <th scope="col" className="py-1.5 pr-3 font-medium">知識點</th>
                <th scope="col" className="py-1.5 pr-3 font-medium">掌握度</th>
                <th scope="col" className="py-1.5 pr-3 font-medium">練習</th>
                <th scope="col" className="py-1.5 pr-3 font-medium">卡住／補強後理解</th>
                <th scope="col" className="py-1.5 font-medium">AI 觀察（最近）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {report.concepts.map((id) => {
                const item = mastery.get(id);
                const notes = report.notes.get(id) ?? [];
                return (
                  <tr key={id} className="align-top">
                    <th scope="row" className="whitespace-nowrap py-2 pr-3 font-medium">{name(id)}</th>
                    <td className="py-2 pr-3">
                      <LevelBadge level={item?.level ?? "UNPRACTICED"}>
                        {MASTERY_LABELS[item?.level ?? "UNPRACTICED"]}
                        {item?.score !== null && item?.score !== undefined ? ` ${percent(item.score)}` : ""}
                      </LevelBadge>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-3 tabular-nums">{item?.attempts ?? 0} 次</td>
                    <td className="whitespace-nowrap py-2 pr-3 tabular-nums">
                      {item?.struggled ?? 0} ／ {item?.reinforced ?? 0}
                    </td>
                    <td className="py-2 text-zinc-600 dark:text-zinc-400">
                      {notes.length === 0 ? (
                        "—"
                      ) : (
                        <ul className="space-y-0.5">
                          {notes.map((note, index) => (
                            <li key={index}>
                              <span className={note.signal === "STRUGGLING" ? "font-medium text-zinc-900 dark:text-zinc-100" : ""}>{note.signal === "STRUGGLING" ? "卡住" : "理解"}</span>：{note.evidence}
                              <span className="text-xs text-zinc-500">（{note.title}）</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ReportSection>

      <ReportSection title="思考過程五面向" description={audience === "student" ? "只列出老師已公佈的成績。" : "列出每題最新的評分（含尚未公佈的）。"} testId="report-dimensions">
        {graded.length === 0 ? (
          <p className="text-sm text-zinc-500">還沒有{audience === "student" ? "公佈的" : ""}評分。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-zinc-500">
                <tr>
                  <th scope="col" className="py-1.5 pr-3 font-medium">題目</th>
                  {DIMENSION_NAMES.map((dimension) => (
                    <th key={dimension} scope="col" className="px-1 py-1.5 text-center font-medium">{dimension}</th>
                  ))}
                  <th scope="col" className="py-1.5 pl-3 text-right font-medium">總分</th>
                </tr>
              </thead>
              <tbody>
                {graded.map((item) => (
                  <tr key={item.attemptId}>
                    <th scope="row" className="py-1 pr-3 font-medium">
                      {item.title}
                      <span className="ml-1.5 text-xs font-normal text-zinc-500">{date(item.startedAt)}</span>
                    </th>
                    {DIMENSION_NAMES.map((dimension) => {
                      const level = item.grade?.levels.find((entry) => entry.name === dimension)?.level;
                      return (
                        <td key={dimension} className="px-1 py-1">
                          {level ? (
                            <span title={`${dimension}：${LEVEL_LABELS[level]}`} className={`block rounded-md px-2 py-1 text-center text-xs font-medium ${RUBRIC_CELL[level]}`}>
                              {level} {LEVEL_LABELS[level]}
                            </span>
                          ) : (
                            <span className="block text-center text-zinc-400">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-1 pl-3 text-right font-semibold tabular-nums">{item.grade?.total ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ReportSection>

      <ReportSection title="作答歷程" description="依開始作答的時間排列。" testId="report-timeline">
        {report.timeline.length === 0 ? (
          <p className="text-sm text-zinc-500">還沒有作答紀錄。</p>
        ) : (
          <ol className="relative space-y-5 border-l border-zinc-200 pl-5 dark:border-zinc-800">
            {report.timeline.map((item) => (
              <li key={item.attemptId} className="relative" data-testid="timeline-item">
                <span aria-hidden className="absolute -left-[26px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-indigo-600 dark:border-zinc-900" />
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-xs tabular-nums text-zinc-500">{date(item.startedAt)}</span>
                  <h3 className="font-medium">{item.title}</h3>
                  {item.mode === "EXAM" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試</span>}
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{STATUS_TEXT[item.status]}</span>
                  {item.grade && <span className="text-xs font-medium tabular-nums text-indigo-700 dark:text-indigo-300">成績 {item.grade.total ?? "—"} 分</span>}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  與 AI 對話 {item.turns} 輪 · 執行 {item.runCount} 次 · 提交 {item.submitCount} 次
                  {item.lastSubmit ? ` · 最後一次隱藏測資 ${item.lastSubmit.passed}/${item.lastSubmit.total}` : ""}
                </p>
                {item.concepts.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="這題的知識點">
                    {item.concepts.map((concept) => (
                      <li
                        key={concept.conceptId}
                        className={`rounded-md border px-1.5 py-0.5 text-xs ${
                          concept.trace === "struggled"
                            ? "border-zinc-400 font-medium text-zinc-900 dark:border-zinc-500 dark:text-zinc-100"
                            : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                        }`}
                      >
                        {name(concept.conceptId)}
                        {concept.trace !== "practiced" && <span className="ml-1 text-zinc-500">· {TRACE_TEXT[concept.trace]}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </ReportSection>
    </div>
  );
}
