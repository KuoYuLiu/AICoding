import { DIFFICULTY_LABELS, isDifficulty } from "@/lib/problems/difficulty";

/** Read-only 1–5 stars with the level's name; "未設定" when the problem has none. */
export function DifficultyStars({ value, size = "sm" }: { value: number | null; size?: "sm" | "xs" }) {
  const text = size === "xs" ? "text-xs" : "text-sm";
  if (!isDifficulty(value)) {
    return <span className={`${text} text-zinc-400 dark:text-zinc-500`}>難易度未設定</span>;
  }
  return (
    <span role="img" aria-label={`難易度 ${value} 顆星（${DIFFICULTY_LABELS[value]}）`} data-testid="difficulty" className={`inline-flex items-center gap-1 ${text}`}>
      <span aria-hidden className="tracking-tight">
        <span className="text-amber-500 dark:text-amber-400">{"★".repeat(value)}</span>
        <span className="text-zinc-300 dark:text-zinc-600">{"★".repeat(5 - value)}</span>
      </span>
      <span aria-hidden className="text-zinc-500 dark:text-zinc-400">{DIFFICULTY_LABELS[value]}</span>
    </span>
  );
}
