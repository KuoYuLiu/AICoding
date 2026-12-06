import { getDb } from "@/lib/db";
import { placementEvidence } from "@/lib/placement/evidence";
import { loadPlacements, type PlacementRecord } from "@/lib/placement/repository";
import { getConceptCatalog, orderConceptIds } from "./catalog";
import { latestSignals, type ConceptSignalName } from "./diagnosis";
import { computeMastery, type AttemptEvidence } from "./mastery";

/** At most this many names in each list, so the per-turn status stays short. */
export const MAX_WEAK_CONCEPTS = 5;
export const MAX_MASTERED_CONCEPTS = 12;

/** What the assistant is told about one student's earlier work in the course (homework only). Names, never personal data. */
export interface LearnerProfile {
  /** Latest note across earlier attempts is "struggling". */
  weak: string[];
  /** Mastered by the learning map's rules, not weak, and not stuck on in this attempt. */
  mastered: string[];
  /** The placement test in this language (finished or skipped); null when not taken. */
  placement: PlacementRecord | null;
}

/**
 * Builds the profile from the student's earlier attempts in the course (the current attempt excluded) and
 * the notes taken so far in the current attempt. A concept the student is stuck on now is not "mastered":
 * the assistant then reviews it instead of skipping it.
 */
export function buildLearnerProfile(
  languageId: string,
  earlier: AttemptEvidence[],
  current: { conceptId: string; signal: ConceptSignalName }[],
  placement: PlacementRecord | null = null,
): LearnerProfile {
  const catalog = getConceptCatalog(languageId);
  const start = placementEvidence(placement);
  // The placement test only sets where mastery starts; it has no notes, so it never makes a concept "weak".
  const ordered = [...(start ? [start] : []), ...earlier].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime());
  const latest = latestSignals(ordered.flatMap((attempt) => attempt.observations));
  const now = latestSignals(current);
  const weakIds = new Set(catalog.filter((concept) => latest.get(concept.id) === "STRUGGLING").map((concept) => concept.id));
  const mastery = new Map(computeMastery(catalog.map((concept) => concept.id), ordered).map((item) => [item.conceptId, item.level]));
  const label = (concept: { id: string; name: string }) => `${concept.name}（${concept.id}）`;
  return {
    weak: catalog.filter((concept) => weakIds.has(concept.id)).slice(0, MAX_WEAK_CONCEPTS).map(label),
    mastered: catalog
      .filter((concept) => mastery.get(concept.id) === "MASTERED" && !weakIds.has(concept.id) && now.get(concept.id) !== "STRUGGLING")
      .slice(0, MAX_MASTERED_CONCEPTS)
      .map(label),
    placement,
  };
}

/** Loads the student's attempts in the course and builds their profile for the assistant. */
export async function loadLearnerProfile(input: { userId: string; courseId: string; attemptId: string; languageId: string }): Promise<LearnerProfile> {
  const db = getDb();
  const [attempts, courseProblems, current, placements] = await Promise.all([
    db.attempt.findMany({
      where: { userId: input.userId, courseId: input.courseId, id: { not: input.attemptId } },
      select: {
        id: true,
        problemId: true,
        status: true,
        startedAt: true,
        problem: { select: { concepts: true } },
        observations: { orderBy: { createdAt: "asc" }, select: { conceptId: true, signal: true } },
        runs: { where: { kind: "submit" }, orderBy: { createdAt: "desc" }, take: 1, select: { passedCount: true, totalCount: true } },
      },
    }),
    db.courseProblem.findMany({ where: { courseId: input.courseId }, select: { problemId: true, assignment: { select: { mode: true } } } }),
    db.conceptObservation.findMany({ where: { attemptId: input.attemptId }, orderBy: { createdAt: "asc" }, select: { conceptId: true, signal: true } }),
    loadPlacements([input.userId], input.languageId),
  ]);
  const modes = new Map(courseProblems.map((item) => [item.problemId, item.assignment.mode]));
  const evidence: AttemptEvidence[] = attempts.map((attempt) => {
    const mode = modes.get(attempt.problemId) ?? "HOMEWORK";
    const last = attempt.runs[0];
    return {
      attemptId: attempt.id,
      startedAt: attempt.startedAt,
      mode,
      status: attempt.status,
      concepts: orderConceptIds(input.languageId, attempt.problem.concepts),
      observations: mode === "HOMEWORK" ? attempt.observations : [],
      submitShare: last && last.totalCount > 0 ? last.passedCount / last.totalCount : null,
    };
  });
  return buildLearnerProfile(input.languageId, evidence, current, placements.get(input.userId) ?? null);
}
