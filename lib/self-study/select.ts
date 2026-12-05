/** Picking a review problem from the bank: pure, so the rules are easy to test. */

export interface ReviewCandidate {
  id: string;
  concepts: string[];
  difficulty: number | null;
  /** An AI-written problem no teacher has checked yet: used only when nothing checked fits. */
  aiReviewPending: boolean;
}

/** Stars a review problem may have: below the original problem's, at least 1. An unrated original counts as 3. */
export function maxReviewDifficulty(original: number | null): number {
  return Math.max(1, (original ?? 3) - 1);
}

/**
 * The best review problem for one knowledge point: it must practise that point and be no harder than
 * `maxDifficulty`. Problems whose main (first) knowledge point is that one come first, then checked
 * problems before unchecked AI ones, then the hardest that still fits (closest to the original), then
 * the fewest other knowledge points (a cleaner exercise).
 */
export function chooseReviewProblem<T extends ReviewCandidate>(candidates: T[], conceptId: string, maxDifficulty: number): T | null {
  const fitting = candidates.filter((item) => item.concepts.includes(conceptId) && item.difficulty !== null && item.difficulty <= maxDifficulty);
  const sorted = [...fitting].sort(
    (a, b) =>
      Number(b.concepts[0] === conceptId) - Number(a.concepts[0] === conceptId) ||
      Number(a.aiReviewPending) - Number(b.aiReviewPending) ||
      (b.difficulty ?? 0) - (a.difficulty ?? 0) ||
      a.concepts.length - b.concepts.length ||
      a.id.localeCompare(b.id),
  );
  return sorted[0] ?? null;
}
