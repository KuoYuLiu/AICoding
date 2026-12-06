import { LEVEL_LABELS } from "@/lib/placement/engine";
import { PLACEMENT_GROUPS, type ClassPlacement, type PlacementGroup } from "@/lib/placement/class-summary";

/** Solid colors for the distribution bar: the level scale, then gray for skipped and a pale gray for not taken. */
const BAR: Record<PlacementGroup, string> = {
  BEGINNER: "bg-indigo-200 dark:bg-indigo-900",
  INTERMEDIATE: "bg-indigo-400 dark:bg-indigo-600",
  ADVANCED: "bg-indigo-700 dark:bg-indigo-300",
  SKIPPED: "bg-zinc-400 dark:bg-zinc-500",
  NONE: "bg-zinc-200 dark:bg-zinc-700",
};

const GROUP_LABELS: Record<PlacementGroup, string> = { ...LEVEL_LABELS, SKIPPED: "略過", NONE: "未檢測" };

/** The class's starting levels: a count per level and how each unit went among students who reached it. */
export function ClassPlacementView({ summary }: { summary: ClassPlacement }) {
  const total = PLACEMENT_GROUPS.reduce((sum, group) => sum + summary.counts[group], 0);
  if (total === 0) return <p className="text-sm text-zinc-500">還沒有學生加入課程。</p>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="mb-2 text-xs font-medium text-zinc-500">起點程度（共 {total} 位已綁定學生）</h3>
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {PLACEMENT_GROUPS.filter((group) => summary.counts[group] > 0).map((group) => (
            <span key={group} className={BAR[group]} style={{ width: `${(summary.counts[group] / total) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm" data-testid="placement-counts">
          {PLACEMENT_GROUPS.map((group) => (
            <li key={group} className="flex items-center gap-2">
              <span className={`inline-block size-3 rounded-sm ${BAR[group]}`} aria-hidden />
              <span>{GROUP_LABELS[group]}</span>
              <span className="tabular-nums font-semibold">{summary.counts[group]}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-medium text-zinc-500">各單元答對率（完成檢測的學生）</h3>
        <ul className="space-y-2" data-testid="placement-class-units">
          {summary.units.map((unit) => {
            const rate = unit.asked > 0 ? unit.correct / unit.asked : null;
            return (
              <li key={unit.unit} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm">
                <span className="truncate text-zinc-700 dark:text-zinc-300">{unit.name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden>
                  <span className="block h-full rounded-full bg-indigo-600 dark:bg-indigo-300" style={{ width: `${(rate ?? 0) * 100}%` }} />
                </span>
                <span className="text-xs tabular-nums text-zinc-500">{rate === null ? "沒有人測到" : `${Math.round(rate * 100)}%（${unit.students} 人）`}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">連續答錯兩題就會結束檢測，所以後面的單元只有程度較好的學生測到。</p>
      </div>
    </div>
  );
}
