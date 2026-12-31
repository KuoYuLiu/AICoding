import type { AttemptOutcome } from "@/lib/concepts/mastery";
import { FINAL } from "./species";

/**
 * The fourth stage (神獸級完全體): about 10–15% of the class, by published exam results, settled once by
 * the teacher at the end of the term. Pure functions.
 */

export interface MythicExam {
  id: string;
  title: string;
  weight: number;
  endsAt: Date | null;
  startsAt: Date | null;
  problemIds: string[];
}

export interface ExamAttempt {
  problemId: string;
  status: AttemptOutcome;
  /** The latest grade version is published. */
  published: boolean;
  total: number | null;
}

export const MYTHIC_XP_MAX = 1000;

export type ExamScore =
  /** Not over yet, or not all published: nothing is shown and nothing counts. */
  | { state: "pending" }
  /** `score`: 0–100, a missing problem counts 0. `locked`: still locked for violations. */
  | { state: "done"; score: number; locked: boolean };

/**
 * One student's result in one exam. `settling`: for the teacher's list, where an exam without an end time
 * counts as over once it has started, so a problem the student never opened is 0 instead of pending.
 */
export function examScore(exam: MythicExam, attempts: readonly ExamAttempt[], now: Date, settling = false): ExamScore {
  const mine = attempts.filter((attempt) => exam.problemIds.includes(attempt.problemId));
  const locked = mine.some((attempt) => attempt.status === "LOCKED");
  if (mine.some((attempt) => attempt.status === "IN_PROGRESS" || (attempt.status !== "LOCKED" && !attempt.published))) return { state: "pending" };
  // Before the end a student who has not opened every problem may still do so.
  const over = exam.endsAt ? now >= exam.endsAt : settling && (exam.startsAt === null || now >= exam.startsAt);
  if (mine.length < exam.problemIds.length && !over) return { state: "pending" };
  if (exam.problemIds.length === 0) return { state: "pending" };
  const sum = mine.reduce((total, attempt) => total + (attempt.status === "LOCKED" ? 0 : (attempt.total ?? 0)), 0);
  return { state: "done", score: sum / exam.problemIds.length, locked };
}

/** Mythic experience so far (0–1,000): each finished exam adds its weighted share. */
export function mythicXp(exams: readonly MythicExam[], scores: readonly ExamScore[]): number {
  const weights = exams.reduce((sum, exam) => sum + exam.weight, 0);
  if (weights <= 0) return 0;
  const weighted = scores.reduce((sum, score, index) => sum + (score.state === "done" ? score.score * exams[index].weight : 0), 0);
  return Math.round((weighted / weights) * 10);
}

export interface Quota {
  min: number;
  max: number;
}

/** 10–15% of the bound students, at least one. */
export function mythicQuota(students: number): Quota {
  // Integer arithmetic: 0.15 * 20 is not exactly 3.
  const max = Math.max(1, Math.floor((students * 15) / 100));
  return { min: Math.min(max, Math.ceil((students * 10) / 100)), max };
}

export interface MythicCandidate {
  id: string;
  /** Mythic experience. */
  xp: number;
  /** Share of the course's concepts mastered (0–1), the first tie-breaker. */
  masteredShare: number;
  /** Share of the homework problems completed (0–1), the second. */
  completedShare: number;
  stage: number;
  locked: boolean;
}

export type Ineligible = "no_companion" | "stage" | "locked" | "no_xp";

export function ineligibleReason(candidate: Pick<MythicCandidate, "stage" | "locked" | "xp"> | null): Ineligible | null {
  if (!candidate) return "no_companion";
  if (candidate.stage < FINAL) return "stage";
  if (candidate.locked) return "locked";
  if (candidate.xp <= 0) return "no_xp";
  return null;
}

const share = (value: number) => Math.round(value * 10_000);

export function compareCandidates(a: MythicCandidate, b: MythicCandidate): number {
  return b.xp - a.xp || share(b.masteredShare) - share(a.masteredShare) || share(b.completedShare) - share(a.completedShare);
}

/**
 * Who becomes mythic: from the top until the quota's upper limit. Students tied on everything go
 * together: when they would pass the limit they are all left out if those ahead already reach the lower
 * limit, and all included otherwise.
 */
export function selectMythic(candidates: readonly MythicCandidate[], quota: Quota): string[] {
  const ranked = candidates.filter((candidate) => ineligibleReason(candidate) === null).sort(compareCandidates);
  const selected: MythicCandidate[] = [];
  let index = 0;
  while (index < ranked.length && selected.length < quota.max) {
    const first = ranked[index];
    const group = ranked.slice(index).filter((candidate) => compareCandidates(first, candidate) === 0);
    if (selected.length + group.length > quota.max && selected.length >= quota.min) break;
    selected.push(...group);
    index += group.length;
  }
  return selected.map((candidate) => candidate.id);
}

/** After the settlement: a student whose exam results were corrected upward and now reach the lowest selected result. */
export function canGrantLate(candidate: MythicCandidate, settled: { cutoffXp: number; xpThen: number }): boolean {
  return ineligibleReason(candidate) === null && candidate.stage === FINAL && candidate.xp > settled.xpThen && candidate.xp >= settled.cutoffXp;
}

/** How brightly a published exam lights its mark, by the student's own score. */
export function markLevel(score: number): 1 | 2 | 3 {
  return score >= 80 ? 3 : score >= 60 ? 2 : 1;
}
