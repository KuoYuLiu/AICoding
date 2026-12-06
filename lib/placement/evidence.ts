import type { AttemptEvidence } from "@/lib/concepts/mastery";
import type { PlacementRecord } from "./record";

/** The placement test as the oldest piece of mastery evidence (a skipped test says nothing). */
export function placementEvidence(record: PlacementRecord | null | undefined): AttemptEvidence | null {
  const scores = record?.summary?.conceptScores;
  if (!record || !scores || Object.keys(scores).length === 0) return null;
  return {
    attemptId: "placement",
    startedAt: new Date(0),
    mode: "HOMEWORK",
    status: "COMPLETED",
    concepts: [],
    observations: [],
    submitShare: null,
    conceptScores: scores,
  };
}
