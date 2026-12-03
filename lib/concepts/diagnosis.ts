import { getDb } from "@/lib/db";
import { conceptMap } from "./catalog";

/** One piece of knowledge point evidence the assistant returns with a homework reply. */
export interface DiagnosisItem {
  concept: string;
  signal: "struggling" | "understood";
  evidence: string;
}

export type ConceptSignalName = "STRUGGLING" | "UNDERSTOOD";

export interface CleanDiagnosis {
  conceptId: string;
  signal: ConceptSignalName;
  evidence: string;
}

/** At most this many observations per reply. */
export const MAX_DIAGNOSIS_PER_TURN = 3;
export const MAX_EVIDENCE_CHARS = 80;

/**
 * Keeps known concepts and valid signals, trims evidence, one item per concept (the last wins),
 * and drops an item that only repeats the concept's latest signal in this attempt.
 */
export function cleanDiagnosis(languageId: string, items: unknown, latestSignal: Map<string, ConceptSignalName> = new Map()): CleanDiagnosis[] {
  if (!Array.isArray(items)) return [];
  const known = conceptMap(languageId);
  const byConcept = new Map<string, CleanDiagnosis>();
  for (const raw of items) {
    if (typeof raw !== "object" || raw === null) continue;
    const item = raw as Record<string, unknown>;
    const conceptId = typeof item.concept === "string" ? item.concept.trim() : "";
    if (!known.has(conceptId)) continue;
    const signal = item.signal === "struggling" ? "STRUGGLING" : item.signal === "understood" ? "UNDERSTOOD" : null;
    if (!signal) continue;
    const text = typeof item.evidence === "string" ? item.evidence.replace(/\s+/g, " ").trim() : "";
    const evidence = text.length > MAX_EVIDENCE_CHARS ? `${text.slice(0, MAX_EVIDENCE_CHARS - 1)}…` : text;
    byConcept.delete(conceptId);
    byConcept.set(conceptId, { conceptId, signal, evidence: evidence || "（未附說明）" });
  }
  return [...byConcept.values()].filter((item) => latestSignal.get(item.conceptId) !== item.signal).slice(-MAX_DIAGNOSIS_PER_TURN);
}

/** The latest signal per concept from rows ordered oldest first. */
export function latestSignals(rows: { conceptId: string; signal: ConceptSignalName }[]): Map<string, ConceptSignalName> {
  const latest = new Map<string, ConceptSignalName>();
  for (const row of rows) latest.set(row.conceptId, row.signal);
  return latest;
}

/** Concepts whose latest signal across the student's earlier attempts in the course is "struggling", in catalog order. */
export async function loadEarlierWeakConcepts(input: { userId: string; courseId: string; attemptId: string; languageId: string }, limit = 5): Promise<string[]> {
  const rows = await getDb().conceptObservation.findMany({
    where: { attempt: { userId: input.userId, courseId: input.courseId, id: { not: input.attemptId } } },
    orderBy: { createdAt: "asc" },
    select: { conceptId: true, signal: true },
  });
  const latest = latestSignals(rows);
  const catalog = conceptMap(input.languageId);
  return [...catalog.values()]
    .filter((concept) => latest.get(concept.id) === "STRUGGLING")
    .slice(0, limit)
    .map((concept) => `${concept.name}（${concept.id}）`);
}
