import type { Prisma } from "@/lib/generated/prisma/client";
import { getDb } from "@/lib/db";
import { LEAVE_KINDS } from "@/lib/exam/repository";
import { isLowEngagement, type StoredGrade } from "./rubric";
import { autoPublishHolds, overridePublishHolds, type PublishOverride } from "./auto-publish-rules";

export const AUTO_PUBLISH_AI_ACTOR = "ai-grader";

export interface AutoPublishRecord {
  messages: { role: string; content: string; stage?: number }[];
  incomplete: boolean;
  reviews?: { completed: boolean }[];
  teacherNote?: string | null;
  edits: { flagged: boolean }[];
}

export type AutoPublishOutcome = "off" | "published" | "held";

/**
 * After an automatic AI grade is saved (a student finished, or the deadline sent the attempt in):
 * when the attempt's assignment applies AI grades directly, publish it or record why it is held.
 * Grades a teacher asked for (立即評分、重改) never come here.
 */
export async function applyAutoPublish(
  gradeId: string,
  attemptId: string,
  stored: StoredGrade,
  record: AutoPublishRecord,
  override?: PublishOverride,
): Promise<AutoPublishOutcome> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: {
      courseId: true,
      problemId: true,
      status: true,
      examEvents: { where: { kind: { in: [...LEAVE_KINDS, "locked", "unlocked"] } }, select: { id: true } },
    },
  });
  if (!attempt?.courseId) return "off";
  const row = await db.courseProblem.findUnique({
    where: { courseId_problemId: { courseId: attempt.courseId, problemId: attempt.problemId } },
    select: { assignment: { select: { autoPublish: true, autoPublishHigh: true, autoPublishLow: true, mode: true } } },
  });
  const assignment = row?.assignment;
  if (!assignment || (!override && !assignment.autoPublish)) return "off";

  const facts = {
      total: stored.total,
      confidence: stored.confidence,
      flags: stored.flags,
      pastedCount: record.edits.filter((edit) => edit.flagged).length,
      violationCount: attempt.examEvents.length + (attempt.status === "LOCKED" ? 1 : 0),
      lowEngagement: isLowEngagement(record.messages),
      incomplete: record.incomplete,
      unfinishedReview: (record.reviews ?? []).some((review) => !review.completed),
      teacherNote: Boolean(record.teacherNote?.trim()),
    };
  const holds = override
    ? overridePublishHolds({ ...facts, exam: assignment.mode === "EXAM" }, override)
    : autoPublishHolds(facts, { high: assignment.autoPublishHigh, low: assignment.autoPublishLow });
  const policy = override ? { policy: "regrade_override", max: override.max } : {};

  const log = (action: string, detail: Prisma.InputJsonValue) => db.gradeAuditLog.create({ data: { gradeId, actorEmail: AUTO_PUBLISH_AI_ACTOR, action, detailJson: detail } });
  if (holds.length > 0) {
    await log("auto_publish_held", { reasons: holds, total: stored.total, ...policy });
    return "held";
  }
  // Only a grade still AI_GRADED moves: a teacher may have acted on it in the meantime.
  const moved = await db.grade.updateMany({ where: { id: gradeId, status: "AI_GRADED" }, data: { status: "PUBLISHED" } });
  if (moved.count !== 1) return "held";
  await log("auto_published", { total: stored.total, ...policy });
  return "published";
}
