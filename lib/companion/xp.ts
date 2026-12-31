import { traceOf, type AttemptOutcome, type ConceptMastery } from "@/lib/concepts/mastery";
import type { ConceptSignalName } from "@/lib/concepts/diagnosis";
import type { CompanionStage } from "./species";

/**
 * Experience points and evolution, from what the platform already records. Pure functions.
 * Exams give no experience here: they count only toward the mythic stage (lib/companion/mythic.ts).
 */

export type XpKind = "solve" | "reflection" | "review" | "mastery" | "recovery" | "grade";

export const XP_KIND_LABELS: Record<XpKind, string> = {
  solve: "完成題目",
  reflection: "認真回顧",
  review: "完成複習題",
  mastery: "掌握知識點",
  recovery: "克服卡關",
  grade: "作業成績",
};

/** One thing that gave experience. `kind` + `ref` is given once per companion. */
export interface XpEvent {
  kind: XpKind;
  ref: string;
  points: number;
  label: string;
  attemptId: string | null;
}

export const SOLVE_BASE = 20;
export const SOLVE_PER_STAR = 10;
/** A problem with no difficulty set counts as 3 stars. */
export const DEFAULT_STARS = 3;
export const REFLECTION_POINTS = 10;
export const REVIEW_POINTS = 20;
export const MASTERY_POINTS = 40;
export const RECOVERY_POINTS = 30;
export const GRADE_SHARE = 0.3;

export interface XpAttempt {
  id: string;
  problemId: string;
  title: string;
  /** Null: the problem is no longer assigned, so it gives nothing new. */
  mode: "HOMEWORK" | "EXAM" | null;
  status: AttemptOutcome;
  startedAt: Date;
  difficulty: number | null;
  /** The assigned problem's concepts; for a review problem, the concept it practises. */
  concepts: string[];
  /** A self-study review problem (its own attempt under an original one). */
  isReview: boolean;
  observations: { conceptId: string; signal: ConceptSignalName }[];
  /** The three reflection questions were answered seriously (reflectionAnswered). */
  reflected: boolean;
  /** The published total; null before the teacher publishes. */
  publishedTotal: number | null;
}

/** Shortest reply that counts as an answer to a reflection question (visible characters). */
export const REFLECTION_MIN_CHARS = 5;
export const REFLECTION_ANSWERS = 3;

/** At least three different replies of some length after the reflection opener. The messages are those of stage 5, oldest first. */
export function reflectionAnswered(messages: readonly { role: string; content: string }[]): boolean {
  const start = messages.findIndex((message) => message.role === "ASSISTANT");
  if (start < 0) return false;
  const answers = messages
    .slice(start + 1)
    .filter((message) => message.role === "STUDENT")
    .map((message) => message.content.replace(/[\s\p{P}\p{S}]/gu, ""))
    // The same character over and over (哈哈哈哈哈, aaaaa) is not an answer.
    .filter((text) => [...text].length >= REFLECTION_MIN_CHARS && new Set(text).size > 2);
  return new Set(answers).size >= REFLECTION_ANSWERS;
}

/** Mastered through work in this course: the placement test alone gives a starting score, not experience. */
export function masteredByWork(mastery: readonly ConceptMastery[]): ConceptMastery[] {
  return mastery.filter((item) => item.level === "MASTERED" && item.attempts > 0);
}

/** Everything this student has earned so far, oldest work first. Recomputing gives the same list. */
export function xpEvents(attempts: readonly XpAttempt[], mastery: readonly ConceptMastery[], conceptName: (id: string) => string): XpEvent[] {
  const ordered = [...attempts].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  const events = new Map<string, XpEvent>();
  const add = (event: XpEvent) => {
    const key = `${event.kind}:${event.ref}`;
    const known = events.get(key);
    // Once per thing; a later, better grade on the same problem counts instead of the earlier one.
    if (!known || event.points > known.points) events.set(key, event);
  };

  for (const attempt of ordered) {
    if (attempt.isReview) {
      if (attempt.status === "COMPLETED") add({ kind: "review", ref: attempt.id, points: REVIEW_POINTS, label: attempt.title, attemptId: attempt.id });
      continue;
    }
    if (attempt.mode !== "HOMEWORK" || attempt.status === "LOCKED" || attempt.status === "IN_PROGRESS") continue;
    if (attempt.status === "COMPLETED") {
      add({ kind: "solve", ref: attempt.problemId, points: SOLVE_BASE + SOLVE_PER_STAR * (attempt.difficulty ?? DEFAULT_STARS), label: attempt.title, attemptId: attempt.id });
      if (attempt.reflected) add({ kind: "reflection", ref: attempt.problemId, points: REFLECTION_POINTS, label: attempt.title, attemptId: attempt.id });
    }
    if (attempt.publishedTotal !== null) {
      const points = Math.round(attempt.publishedTotal * GRADE_SHARE);
      if (points > 0) add({ kind: "grade", ref: attempt.problemId, points, label: attempt.title, attemptId: attempt.id });
    }
  }

  const finished = ordered.filter((attempt) => (attempt.isReview || attempt.mode !== null) && (attempt.status === "COMPLETED" || attempt.status === "INCOMPLETE"));
  const touches = (attempt: XpAttempt, conceptId: string) => attempt.concepts.includes(conceptId) || attempt.observations.some((item) => item.conceptId === conceptId);
  for (const { conceptId } of masteredByWork(mastery)) {
    const from = finished.findLast((attempt) => touches(attempt, conceptId));
    add({ kind: "mastery", ref: conceptId, points: MASTERY_POINTS, label: conceptName(conceptId), attemptId: from?.id ?? null });
  }
  for (const [conceptId, attemptId] of recovered(ordered)) {
    add({ kind: "recovery", ref: conceptId, points: RECOVERY_POINTS, label: conceptName(conceptId), attemptId });
  }
  return [...events.values()];
}

/** Concepts the student was stuck on and later got: with the assistant's help in the same problem, or in a later one. */
function recovered(ordered: readonly XpAttempt[]): Map<string, string> {
  const stuck = new Set<string>();
  const result = new Map<string, string>();
  for (const attempt of ordered) {
    if (!attempt.isReview && attempt.mode !== "HOMEWORK") continue;
    for (const conceptId of new Set([...attempt.concepts, ...attempt.observations.map((item) => item.conceptId)])) {
      const trace = traceOf(attempt.observations.filter((item) => item.conceptId === conceptId));
      if (attempt.status === "COMPLETED" && !result.has(conceptId) && (trace === "reinforced" || (stuck.has(conceptId) && trace !== "struggled"))) result.set(conceptId, attempt.id);
      if (trace === "struggled" || trace === "reinforced") stuck.add(conceptId);
    }
  }
  return result;
}

// ---------------------------------------------------------------- evolution

/** The thresholds are for a full course: 16 weeks of 5 problems. */
export const BASE_PROBLEMS = 80;
export const MIN_PLANNED_PROBLEMS = 10;
export const GROWN_XP = 1000;
export const FINAL_XP = 4000;
export const GROWN_CONCEPTS = 3;
export const FINAL_CONCEPT_SHARE = 0.4;

export interface StageGate {
  xp: number;
  concepts: number;
}

/** What 成長 and 完全體 need. `planned`: the problems the teacher plans for the term (null: a full course); fewer lower the experience needed. */
export function stageGates(planned: number | null, coveredConcepts: number): { grown: StageGate; final: StageGate } {
  const scale = Math.min(1, Math.max(MIN_PLANNED_PROBLEMS, planned ?? BASE_PROBLEMS) / BASE_PROBLEMS);
  return {
    grown: { xp: Math.round(GROWN_XP * scale), concepts: GROWN_CONCEPTS },
    final: { xp: Math.round(FINAL_XP * scale), concepts: Math.max(GROWN_CONCEPTS, Math.ceil(coveredConcepts * FINAL_CONCEPT_SHARE)) },
  };
}

/** The stage the numbers give (up to 完全體). The stored stage only ever goes up; the caller keeps the higher one. */
export function stageFor(input: { hatched: boolean; xp: number; mastered: number; covered: number; planned: number | null }): CompanionStage {
  if (!input.hatched) return 0;
  const { grown, final } = stageGates(input.planned, input.covered);
  if (input.xp < grown.xp || input.mastered < grown.concepts) return 1;
  if (input.xp < final.xp || input.mastered < final.concepts) return 2;
  return 3;
}
