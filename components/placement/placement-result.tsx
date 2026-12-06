import { LEVEL_LABELS, type PlacementLevelName, type PlacementSummary } from "@/lib/placement/engine";
import type { PlacementRecord } from "@/lib/placement/record";

export const LEVEL_DESCRIPTIONS: Record<PlacementLevelName, string> = {
  BEGINNER: "AI 助理會把步驟拆小、多用例子說明，一次只問一小步。",
  INTERMEDIATE: "AI 助理不會從頭解釋基本語法，會把提問放在題目的關鍵處。",
  ADVANCED: "AI 助理會先讓你自己規劃與動手，卡住時才提示方向。",
};

/** Level colors on the indigo scale used by the learning map; the label always goes with the color. */
export const LEVEL_BADGE: Record<PlacementLevelName | "SKIPPED" | "NONE", string> = {
  BEGINNER: "border border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200",
  INTERMEDIATE: "border border-indigo-300 bg-indigo-200 text-indigo-950 dark:border-indigo-600 dark:bg-indigo-800 dark:text-white",
  ADVANCED: "border border-indigo-700 bg-indigo-600 text-white dark:border-indigo-300 dark:bg-indigo-300 dark:text-indigo-950",
  SKIPPED: "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  NONE: "border border-dashed border-zinc-300 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400",
};

export function PlacementBadge({ level, skipped }: { level: PlacementLevelName | null; skipped?: boolean }) {
  const key = skipped ? "SKIPPED" : (level ?? "NONE");
  const text = skipped ? "略過" : level ? LEVEL_LABELS[level] : "未檢測";
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${LEVEL_BADGE[key]}`}>{text}</span>;
}

/** Per-unit result bars: how many of the unit's questions were right; units the test did not reach say so. */
export function UnitResults({ summary }: { summary: PlacementSummary }) {
  return (
    <ul className="space-y-2" data-testid="placement-units">
      {summary.units.map((unit) => (
        <li key={unit.unit} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-zinc-700 dark:text-zinc-300">{unit.name}</span>
          <span className="flex h-2 gap-1" aria-hidden>
            {Array.from({ length: 2 }, (_, index) => (
              <span
                key={index}
                className={`h-2 flex-1 rounded-full ${index < unit.correct ? "bg-indigo-600 dark:bg-indigo-300" : index < unit.asked ? "bg-indigo-200 dark:bg-indigo-900" : "bg-zinc-200 dark:bg-zinc-800"}`}
              />
            ))}
          </span>
          <span className="text-xs tabular-nums text-zinc-500">{unit.asked === 0 ? "未測到" : `答對 ${unit.correct}/${unit.asked}`}</span>
        </li>
      ))}
    </ul>
  );
}

function day(value: Date): string {
  return value.toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "numeric", day: "numeric" });
}

/** The placement result on a learning map or report: level, per-unit results and what the student said they learned. */
export function PlacementCard({
  record,
  audience,
  action,
  unitNames,
}: {
  record: PlacementRecord | null | undefined;
  audience: "student" | "teacher";
  action?: React.ReactNode;
  unitNames: Map<string, string>;
}) {
  const you = audience === "student" ? "你" : "學生";
  return (
    <section data-testid="placement-card" className="break-inside-avoid rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-semibold">起點檢測</h2>
          <p className="mt-0.5 text-xs text-zinc-500">加入課程時的程度檢測，作為熟練度的起點；之後的作答比重更高。</p>
        </div>
        {action}
      </div>
      <div className="p-5">
        {!record ? (
          <p className="text-sm text-zinc-500">{you}還沒做起點檢測。AI 助理會依對話中的表現判斷程度。</p>
        ) : record.status === "SKIPPED" || !record.summary ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <PlacementBadge level={null} skipped />
            <span className="text-zinc-600 dark:text-zinc-400">
              {you}在 {day(record.finishedAt)} 略過檢測，AI 助理先當{LEVEL_LABELS.BEGINNER}者引導。
            </span>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-[minmax(0,14rem)_1fr]">
            <div className="space-y-1.5 text-sm">
              <PlacementBadge level={record.level} />
              <p className="tabular-nums text-zinc-700 dark:text-zinc-300">
                答對 {record.summary.correct} 題（作答 {record.summary.asked} 題，最多 {record.summary.maxQuestions} 題）
              </p>
              <p className="text-xs text-zinc-500">{day(record.finishedAt)} 完成</p>
              {record.selfAssessed.length > 0 && (
                <p className="text-xs text-zinc-500">
                  自評學過：{record.selfAssessed.map((id) => unitNames.get(id) ?? id).join("、")}
                </p>
              )}
            </div>
            <UnitResults summary={record.summary} />
          </div>
        )}
      </div>
    </section>
  );
}
