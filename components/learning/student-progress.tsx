import type { Concept } from "@/lib/concepts/catalog";
import { MASTERY_LABELS, type MasteryLevel } from "@/lib/concepts/mastery";
import type { StudentProgress } from "@/lib/concepts/report";
import { ConceptMap, LevelBadge } from "./concept-map";
import { ReportSection, StatTile } from "./learning-report";
import { percent } from "./levels";

const BAR: Record<MasteryLevel, string> = {
  UNPRACTICED: "bg-zinc-300 dark:bg-zinc-700",
  NEEDS_WORK: "bg-indigo-300 dark:bg-indigo-800",
  DEVELOPING: "bg-indigo-400 dark:bg-indigo-500",
  MASTERED: "bg-indigo-600 dark:bg-indigo-300",
};

/**
 * The student's own learning map on their course page: mastery of each knowledge point the course has
 * covered so far, and what to review. Grades and the assistant's notes stay in the published report.
 */
export function StudentProgressView({
  progress,
  catalog,
  name,
}: {
  progress: StudentProgress;
  catalog: Concept[];
  name: string;
}) {
  const byId = new Map(catalog.map((concept) => [concept.id, concept]));
  const conceptName = (id: string) => byId.get(id)?.name ?? id;
  const mastery = new Map(
    progress.mastery.map((item) => [item.conceptId, item]),
  );
  const count = (level: MasteryLevel) =>
    progress.mastery.filter((item) => item.level === level).length;

  if (progress.concepts.length === 0) {
    return (
      <div
        data-testid="progress-empty"
        className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900"
      >
        <p className="font-medium">還沒有學習紀錄</p>
        <p className="mt-1 text-sm text-zinc-500">
          老師開放作業、你開始作答後，這裡會顯示每個知識點的熟練度。
        </p>
      </div>
    );
  }

  return (
    // On a phone the wide map needs sideways scrolling, so the per-concept list comes first there.
    <div className="flex flex-col gap-6" data-testid="student-progress">
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        data-testid="progress-tiles"
      >
        <StatTile
          label="已掌握"
          value={count("MASTERED")}
          hint={`共 ${progress.concepts.length} 個知識點`}
        />
        <StatTile label="發展中" value={count("DEVELOPING")} />
        <StatTile label="需要加強" value={count("NEEDS_WORK")} />
        <StatTile label="尚未練習" value={count("UNPRACTICED")} />
      </div>

      <div className="order-3 sm:order-none">
        <ReportSection
          title="知識點學習地圖"
          description="依先備關係由左到右排列；顏色越深代表你掌握得越好。虛線是這門課目前還沒用到的知識點。"
          testId="progress-map"
        >
          <ConceptMap
            label={`${name}的知識點學習地圖`}
            catalog={catalog}
            depths={progress.depths}
            covered={new Set(progress.concepts)}
            nodes={
              new Map(
                progress.mastery.map((item) => [
                  item.conceptId,
                  {
                    level: item.level,
                    detail:
                      item.level === "UNPRACTICED"
                        ? "尚未練習"
                        : `${MASTERY_LABELS[item.level]} · ${percent(item.score)}`,
                    hint: `練習 ${item.attempts} 次`,
                  },
                ]),
              )
            }
          />
        </ReportSection>
      </div>

      <div className="order-2 sm:order-none">
        <ReportSection title="建議優先複習" testId="progress-suggestions">
          {progress.suggestions.length === 0 ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              目前沒有需要加強的知識點，繼續保持！
            </p>
          ) : (
            <ol className="space-y-3 text-sm">
              {progress.suggestions.map((item, index) => (
                <li key={item.conceptId} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium">
                      {conceptName(item.conceptId)}
                      {item.becauseOf && (
                        <span className="ml-2 text-xs font-normal text-zinc-500">
                          先備觀念：學好它才能學好「
                          {conceptName(item.becauseOf)}」
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                      {byId.get(item.conceptId)?.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </ReportSection>
      </div>

      <div className="order-1 sm:order-none">
        <ReportSection
          title="各知識點熟練度"
          description="依作答結果與和 AI 助理的對話估計，用來找出值得再複習的觀念，不影響成績。"
          testId="progress-concepts"
        >
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {progress.concepts.map((id) => {
              const item = mastery.get(id);
              const level = item?.level ?? "UNPRACTICED";
              const value =
                item?.score === null || item?.score === undefined
                  ? 0
                  : Math.round(item.score * 100);
              const width = value === 0 ? 0 : Math.max(4, value);
              return (
                <li
                  key={id}
                  data-testid="progress-concept"
                  className="grid gap-x-4 gap-y-1.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{conceptName(id)}</p>
                    <p
                      className="truncate text-xs text-zinc-500"
                      title={byId.get(id)?.description}
                    >
                      {byId.get(id)?.description}
                    </p>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
                    role="meter"
                    aria-label={`${conceptName(id)}熟練度`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={value}
                    aria-valuetext={
                      level === "UNPRACTICED"
                        ? "尚未練習"
                        : `${MASTERY_LABELS[level]} ${percent(item?.score ?? null)}`
                    }
                  >
                    <div
                      className={`h-full rounded-full ${BAR[level]}`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 sm:justify-end">
                    <LevelBadge level={level}>
                      {MASTERY_LABELS[level]}
                      {level !== "UNPRACTICED"
                        ? ` ${percent(item?.score ?? null)}`
                        : ""}
                    </LevelBadge>
                    <span className="tabular-nums whitespace-nowrap">
                      練習 {item?.attempts ?? 0} 次
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </ReportSection>
      </div>
    </div>
  );
}
