import type { ConceptSignalName } from "./diagnosis";

/**
 * Knowledge point mastery from what the platform already records: how each attempt ended and,
 * in homework, what the assistant noted. Pure functions, so the rules are easy to read and test.
 */

export type AttemptOutcome = "IN_PROGRESS" | "COMPLETED" | "INCOMPLETE" | "LOCKED";
export type MasteryLevel = "UNPRACTICED" | "NEEDS_WORK" | "DEVELOPING" | "MASTERED";

export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  UNPRACTICED: "尚未練習",
  NEEDS_WORK: "需要加強",
  DEVELOPING: "發展中",
  MASTERED: "已掌握",
};

export interface AttemptEvidence {
  attemptId: string;
  /** When the attempt started; evidence is weighted by order, newest heaviest. */
  startedAt: Date;
  mode: "HOMEWORK" | "EXAM";
  status: AttemptOutcome;
  /** The problem's tagged concepts. */
  concepts: string[];
  /** Homework only, oldest first. */
  observations: { conceptId: string; signal: ConceptSignalName }[];
  /** Exams: share of hidden tests passed in the last submit (0–1), or null if never submitted. */
  submitShare: number | null;
  /**
   * The placement test (起點檢測): a starting score per knowledge point it checked. Given as the oldest
   * evidence, so it only sets the start and every later attempt outweighs it. Not counted as an attempt.
   */
  conceptScores?: Record<string, number>;
}

export type ConceptTrace = "none" | "struggled" | "reinforced" | "understood";

/** How one attempt went for one concept, from the assistant's notes in that attempt. */
export function traceOf(observations: { signal: ConceptSignalName }[]): ConceptTrace {
  if (observations.length === 0) return "none";
  const struggled = observations.some((item) => item.signal === "STRUGGLING");
  const last = observations.at(-1)?.signal;
  if (!struggled) return "understood";
  return last === "UNDERSTOOD" ? "reinforced" : "struggled";
}

// Score (0–1) for one attempt and concept: rows are the trace, columns the outcome. An attempt still in
// progress has not been tested, so only a struggle the assistant noted counts; "understood" waits for the end.
const HOMEWORK_SCORES: Record<ConceptTrace, Record<Exclude<AttemptOutcome, "LOCKED">, number>> = {
  none: { COMPLETED: 1, INCOMPLETE: 0.25, IN_PROGRESS: Number.NaN },
  understood: { COMPLETED: 1, INCOMPLETE: 0.5, IN_PROGRESS: Number.NaN },
  reinforced: { COMPLETED: 0.75, INCOMPLETE: 0.4, IN_PROGRESS: Number.NaN },
  struggled: { COMPLETED: 0.5, INCOMPLETE: 0, IN_PROGRESS: 0.25 },
};

/** One attempt's score for a concept, or null when it says nothing about the concept yet. */
export function attemptConceptScore(attempt: AttemptEvidence, conceptId: string): number | null {
  if (attempt.conceptScores) return attempt.conceptScores[conceptId] ?? null;
  if (attempt.status === "LOCKED") return null; // a locked exam is about conduct, not understanding
  if (attempt.mode === "EXAM") {
    if (!attempt.concepts.includes(conceptId)) return null;
    if (attempt.status === "COMPLETED") return 1;
    if (attempt.status === "INCOMPLETE") return attempt.submitShare ?? 0;
    return null;
  }
  const notes = attempt.observations.filter((item) => item.conceptId === conceptId);
  if (notes.length === 0 && !attempt.concepts.includes(conceptId)) return null;
  const trace = traceOf(notes);
  // Unfinished homework with no notes: the share of hidden tests passed is the best evidence there is.
  if (trace === "none" && attempt.status === "INCOMPLETE" && attempt.submitShare !== null) return Math.min(HOMEWORK_SCORES.none.COMPLETED, attempt.submitShare);
  const score = HOMEWORK_SCORES[trace][attempt.status];
  return Number.isNaN(score) ? null : score;
}

export function levelOf(score: number | null): MasteryLevel {
  if (score === null) return "UNPRACTICED";
  if (score < 0.5) return "NEEDS_WORK";
  if (score < 0.8) return "DEVELOPING";
  return "MASTERED";
}

export interface ConceptMastery {
  conceptId: string;
  /** 0–1, or null when unpracticed. */
  score: number | null;
  level: MasteryLevel;
  /** Attempts that say something about the concept (the placement test not counted). */
  attempts: number;
  /** Attempts where the assistant noted the student stuck (whether or not it was resolved). */
  struggled: number;
  /** Of those, attempts where the student understood after being helped. */
  reinforced: number;
}

/** Mastery of every concept in `conceptIds`: a weighted mean of attempt scores, later attempts weighing more. */
export function computeMastery(conceptIds: string[], attempts: AttemptEvidence[]): ConceptMastery[] {
  const ordered = [...attempts].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  return conceptIds.map((conceptId) => {
    let weighted = 0;
    let weights = 0;
    let position = 0;
    let count = 0;
    let struggled = 0;
    let reinforced = 0;
    for (const attempt of ordered) {
      const score = attemptConceptScore(attempt, conceptId);
      if (score === null) continue;
      position += 1;
      weighted += score * position;
      weights += position;
      if (attempt.conceptScores) continue;
      count += 1;
      const trace = attempt.mode === "HOMEWORK" ? traceOf(attempt.observations.filter((item) => item.conceptId === conceptId)) : "none";
      if (trace === "struggled" || trace === "reinforced") struggled += 1;
      if (trace === "reinforced") reinforced += 1;
    }
    const score = weights > 0 ? Math.round((weighted / weights) * 100) / 100 : null;
    return { conceptId, score, level: levelOf(score), attempts: count, struggled, reinforced };
  });
}

/** Concepts to review first: weak ones, each preceded by a weak prerequisite when there is one. */
export function suggestReview(mastery: ConceptMastery[], prerequisites: Map<string, string[]>, limit = 3): { conceptId: string; becauseOf?: string }[] {
  const byId = new Map(mastery.map((item) => [item.conceptId, item]));
  const weak = mastery.filter((item) => item.level === "NEEDS_WORK").sort((a, b) => (a.score ?? 0) - (b.score ?? 0));
  const picks: { conceptId: string; becauseOf?: string }[] = [];
  const seen = new Set<string>();
  for (const item of weak) {
    const shakyPrerequisite = (prerequisites.get(item.conceptId) ?? []).find((id) => {
      const level = byId.get(id)?.level;
      return level === "NEEDS_WORK" || level === "DEVELOPING";
    });
    if (shakyPrerequisite && !seen.has(shakyPrerequisite)) {
      seen.add(shakyPrerequisite);
      picks.push({ conceptId: shakyPrerequisite, becauseOf: item.conceptId });
    }
    if (!seen.has(item.conceptId)) {
      seen.add(item.conceptId);
      picks.push({ conceptId: item.conceptId });
    }
  }
  return picks.slice(0, limit);
}
