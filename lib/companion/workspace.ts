import { NO_SUBMITS, type WorkspaceCompanion } from "./celebrate";
import { findCompanion, loadSubmitHistory, syncCompanions } from "./repository";
import { XP_KIND_LABELS, type XpKind } from "./xp";

/** What a teacher sees when previewing a problem. */
export const SAMPLE_COMPANION: WorkspaceCompanion = { species: "forge-bear", name: "示範夥伴", stage: 2, history: NO_SUBMITS, gained: [] };

/** The companion for the solving screen; null before the student chose one. Once the attempt has ended, with the experience it gave. */
export async function loadWorkspaceCompanion(userId: string, courseId: string, attempt: { id: string; ended: boolean }): Promise<WorkspaceCompanion | null> {
  const companion = await findCompanion(userId, courseId);
  if (!companion) return null;
  const history = await loadSubmitHistory(attempt.id);
  if (!attempt.ended) return { species: companion.species, name: companion.name, stage: companion.stage, history, gained: [] };
  const state = (await syncCompanions(courseId, { userId })).get(userId);
  const byKind = new Map<XpKind, number>();
  for (const event of state?.events ?? []) if (event.attemptId === attempt.id) byKind.set(event.kind, (byKind.get(event.kind) ?? 0) + event.points);
  return {
    species: companion.species,
    name: companion.name,
    stage: state?.stage ?? companion.stage,
    history,
    gained: [...byKind].map(([kind, points]) => ({ label: XP_KIND_LABELS[kind], points })),
  };
}
