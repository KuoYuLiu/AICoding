/** Problem difficulty: 1 to 5 stars, or not set (null). */
export const DIFFICULTY_LEVELS = [1, 2, 3, 4, 5] as const;
export type Difficulty = (typeof DIFFICULTY_LEVELS)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = { 1: "入門", 2: "基礎", 3: "中等", 4: "進階", 5: "挑戰" };

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

/** Missing, null or "" means not set; anything else must be a whole number of stars from 1 to 5. */
export function parseDifficulty(value: unknown): Difficulty | null | "invalid" {
  if (value === undefined || value === null || value === "") return null;
  const number = typeof value === "string" ? Number(value) : value;
  return isDifficulty(number) ? number : "invalid";
}
