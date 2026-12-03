import type { MasteryLevel } from "@/lib/concepts/mastery";

/** One sequential hue: darker means more mastered (dark mode runs the other way). The label always goes with the color. */
export const LEVEL_CELL: Record<MasteryLevel, string> = {
  UNPRACTICED: "border border-dashed border-zinc-300 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400",
  NEEDS_WORK: "border border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200",
  DEVELOPING: "border border-indigo-300 bg-indigo-200 text-indigo-950 dark:border-indigo-600 dark:bg-indigo-800 dark:text-white",
  MASTERED: "border border-indigo-700 bg-indigo-600 text-white dark:border-indigo-300 dark:bg-indigo-300 dark:text-indigo-950",
};

export const LEVEL_NODE: Record<MasteryLevel, { box: string; title: string; sub: string }> = {
  UNPRACTICED: { box: "fill-white stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-700", title: "fill-zinc-700 dark:fill-zinc-300", sub: "fill-zinc-500 dark:fill-zinc-400" },
  NEEDS_WORK: { box: "fill-indigo-50 stroke-indigo-200 dark:fill-indigo-950 dark:stroke-indigo-900", title: "fill-indigo-950 dark:fill-indigo-100", sub: "fill-indigo-800 dark:fill-indigo-300" },
  DEVELOPING: { box: "fill-indigo-200 stroke-indigo-300 dark:fill-indigo-800 dark:stroke-indigo-600", title: "fill-indigo-950 dark:fill-white", sub: "fill-indigo-900 dark:fill-indigo-100" },
  MASTERED: { box: "fill-indigo-600 stroke-indigo-700 dark:fill-indigo-300 dark:stroke-indigo-300", title: "fill-white dark:fill-indigo-950", sub: "fill-indigo-100 dark:fill-indigo-900" },
};

/** Rubric levels 1–4 on the same hue. */
export const RUBRIC_CELL: Record<number, string> = {
  1: LEVEL_CELL.NEEDS_WORK,
  2: "border border-indigo-200 bg-indigo-100 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-900 dark:text-indigo-100",
  3: LEVEL_CELL.DEVELOPING,
  4: LEVEL_CELL.MASTERED,
};

export function percent(score: number | null): string {
  return score === null ? "—" : `${Math.round(score * 100)}%`;
}
