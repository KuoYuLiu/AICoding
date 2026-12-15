import type { GradeStatus } from "@/lib/generated/prisma/enums";
import { getDb } from "@/lib/db";
import { createGraderModel, gradeVersion, type GraderModel } from "@/lib/ai/grader";
import type { AutoPublishOutcome } from "./auto-publish";
import type { PublishOverride } from "./auto-publish-rules";

/**
 * Re-grades unpublished grades with the platform's current grading rules (grader prompt, calibration,
 * low-engagement and review caps) and then applies the assignment's auto-publish setting, as if the
 * student had just finished. Used by scripts/regrade-unpublished.ts after the rules change.
 */

export const RULES_REGRADE_ACTOR = "platform-rules";
export const RULES_REGRADE_ACTION = "rules_regrade";

export interface RegradeCandidate {
  gradeId: string;
  attemptId: string;
  version: number;
  status: GradeStatus;
  hasResult: boolean;
  queued: boolean;
  attemptStatus: string;
  /** A teacher edited the levels or comments of this version. */
  teacherEdited: boolean;
  /** A teacher asked for this version with a note (重改). */
  teacherRequested: boolean;
}

export interface SelectOptions {
  includeConfirmed?: boolean;
  includeEdited?: boolean;
}

export type SkipReason = "published" | "queued" | "locked" | "no_result" | "confirmed" | "edited";

/**
 * Decides what to do with an attempt's latest grade: regrade it (a new version), retry it (a PENDING
 * version whose AI grading failed) or skip it. Teacher work (confirmed, edited, or a 重改 note) is
 * left alone unless the options say otherwise; a locked exam or a 0-point deadline grade without an
 * AI result is never re-sent.
 */
export function planRegrade(candidate: RegradeCandidate, options: SelectOptions = {}): { action: "regrade" | "retry" } | { action: "skip"; reason: SkipReason } {
  if (candidate.status === "PUBLISHED") return { action: "skip", reason: "published" };
  if (candidate.attemptStatus === "LOCKED") return { action: "skip", reason: "locked" };
  if (candidate.status === "PENDING") return candidate.queued ? { action: "skip", reason: "queued" } : { action: "retry" };
  if (!candidate.hasResult) return { action: "skip", reason: "no_result" };
  if (candidate.status === "TEACHER_CONFIRMED" && !options.includeConfirmed) return { action: "skip", reason: "confirmed" };
  if ((candidate.teacherEdited || candidate.teacherRequested) && !options.includeEdited) return { action: "skip", reason: "edited" };
  return { action: "regrade" };
}

/** Each attempt's newest grade version, whatever order the rows come in. */
export function latestPerAttempt<T extends { attemptId: string; version: number }>(grades: T[]): T[] {
  const latest = new Map<string, T>();
  for (const grade of grades) {
    const seen = latest.get(grade.attemptId);
    if (!seen || grade.version > seen.version) latest.set(grade.attemptId, grade);
  }
  return [...latest.values()];
}

export interface RegradeResult {
  ok: boolean;
  gradeId: string;
  total: number | null;
  status: GradeStatus | null;
  autoPublish: AutoPublishOutcome | "unknown";
}

/**
 * Regrades one attempt. "regrade" adds a new version (the old one stays, with an audit entry saying
 * why); "retry" grades the failed PENDING version itself. The new grade goes through auto-publish.
 */
export async function regradeWithCurrentRules(
  candidate: Pick<RegradeCandidate, "gradeId" | "attemptId" | "version">,
  action: "regrade" | "retry",
  model: GraderModel = createGraderModel(),
  publishOverride?: PublishOverride,
): Promise<RegradeResult> {
  const db = getDb();
  let gradeId = candidate.gradeId;
  if (action === "regrade") {
    const created = await db.$transaction(async (tx) => {
      const latest = await tx.grade.findFirst({ where: { attemptId: candidate.attemptId }, orderBy: { version: "desc" }, select: { id: true, status: true } });
      // Someone acted on the attempt since the list was read: leave it.
      if (latest?.id !== candidate.gradeId || latest.status === "PUBLISHED") return null;
      const next = await tx.grade.create({ data: { attemptId: candidate.attemptId, version: candidate.version + 1, status: "PENDING" }, select: { id: true } });
      await tx.gradeAuditLog.create({
        data: { gradeId: candidate.gradeId, actorEmail: RULES_REGRADE_ACTOR, action: RULES_REGRADE_ACTION, detailJson: { newVersion: candidate.version + 1 } },
      });
      return next;
    });
    if (!created) return { ok: false, gradeId, total: null, status: null, autoPublish: "unknown" };
    gradeId = created.id;
  }
  const stored = await gradeVersion(gradeId, model, null, { automatic: true, publishOverride });
  const after = await db.grade.findUnique({ where: { id: gradeId }, select: { status: true, total: true } });
  const held = await db.gradeAuditLog.findFirst({ where: { gradeId, action: { in: ["auto_published", "auto_publish_held"] } }, select: { action: true } });
  return {
    ok: stored !== null,
    gradeId,
    total: after?.total ?? null,
    status: after?.status ?? null,
    autoPublish: held ? (held.action === "auto_published" ? "published" : "held") : "off",
  };
}
