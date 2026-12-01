import { getDb } from "@/lib/db";
import type { AssignmentMode } from "@/lib/generated/prisma/enums";

export const LEAVE_KINDS = ["hidden", "blur", "fullscreen_exit"] as const;
export type LeaveKind = (typeof LEAVE_KINDS)[number];

export const LEAVE_LIMIT_RANGE = { min: 1, max: 20 } as const;

/** Leaves closer together than this are one leave (switching windows fires blur and hidden together). */
export const LEAVE_DEBOUNCE_MS = 2_000;

export const LOCKED_FEEDBACK = "考試期間離開作答畫面的次數達到上限，本題以 0 分計。";

export interface ExamSettings {
  leaveLimit: number;
  leaveCount: number;
}

export interface AssignmentSettings {
  mode: AssignmentMode;
  leaveLimit: number;
  /** Exam points for hidden tests (0–100); the rubric gets the rest. */
  testWeight: number;
  /** When the exam ends; null means no end time. */
  endsAt: Date | null;
}

/** The exam settings of the problem in the course, or null when it is homework (or a teacher's preview). */
export async function getExamSettings(courseId: string | null, problemId: string): Promise<{ leaveLimit: number; testWeight: number; endsAt: Date | null } | null> {
  if (!courseId) return null;
  const assignment = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { mode: true, leaveLimit: true, testWeight: true, endsAt: true },
  });
  return assignment?.mode === "EXAM" ? { leaveLimit: assignment.leaveLimit, testWeight: assignment.testWeight, endsAt: assignment.endsAt } : null;
}

export function parseAssignmentSettings(body: unknown): AssignmentSettings | null {
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (raw.mode !== "HOMEWORK" && raw.mode !== "EXAM") return null;
  const leaveLimit = Number(raw.leaveLimit ?? 3);
  if (!Number.isInteger(leaveLimit) || leaveLimit < LEAVE_LIMIT_RANGE.min || leaveLimit > LEAVE_LIMIT_RANGE.max) return null;
  const testWeight = Number(raw.testWeight ?? 30);
  if (!Number.isInteger(testWeight) || testWeight < 0 || testWeight > 100) return null;
  let endsAt: Date | null = null;
  if (raw.endsAt !== undefined && raw.endsAt !== null && raw.endsAt !== "") {
    if (typeof raw.endsAt !== "string") return null;
    endsAt = new Date(raw.endsAt);
    if (Number.isNaN(endsAt.getTime())) return null;
  }
  return { mode: raw.mode, leaveLimit, testWeight, endsAt };
}

/** Sets one assigned problem to homework or exam. False when the problem is not assigned to the course. */
export async function setAssignmentSettings(courseId: string, problemId: string, settings: AssignmentSettings): Promise<boolean> {
  const { count } = await getDb().courseProblem.updateMany({ where: { courseId, problemId }, data: settings });
  return count > 0;
}

export type LeaveOutcome =
  | { ok: true; leaveCount: number; leaveLimit: number; locked: boolean; counted: boolean }
  | { ok: false; reason: "not_found" | "closed" | "not_exam" };

/**
 * Records that the student left the exam screen. When the count reaches the limit the attempt is
 * locked: no more answering, and a 0-point grade (already confirmed) waits for the teacher to publish.
 */
export async function recordLeave(attemptId: string, userId: string, kind: LeaveKind, now: Date = new Date()): Promise<LeaveOutcome> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: { userId: true, status: true, courseId: true, problemId: true, leaveCount: true },
  });
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };
  const exam = await getExamSettings(attempt.courseId, attempt.problemId);
  if (!exam) return { ok: false, reason: "not_exam" };

  // One switch of window fires several events; count them once.
  const last = await db.examEvent.findFirst({ where: { attemptId, kind: { in: [...LEAVE_KINDS] } }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  if (last && now.getTime() - last.createdAt.getTime() < LEAVE_DEBOUNCE_MS) {
    return { ok: true, leaveCount: attempt.leaveCount, leaveLimit: exam.leaveLimit, locked: false, counted: false };
  }

  return db.$transaction(async (tx) => {
    const updated = await tx.attempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS" }, data: { leaveCount: { increment: 1 } } });
    if (updated.count === 0) return { ok: false, reason: "closed" } as const;
    await tx.examEvent.create({ data: { attemptId, kind, createdAt: now } });
    const { leaveCount } = await tx.attempt.findUniqueOrThrow({ where: { id: attemptId }, select: { leaveCount: true } });
    if (leaveCount < exam.leaveLimit) return { ok: true, leaveCount, leaveLimit: exam.leaveLimit, locked: false, counted: true } as const;

    await tx.attempt.update({ where: { id: attemptId }, data: { status: "LOCKED", finishedAt: now } });
    await tx.examEvent.create({ data: { attemptId, kind: "locked", createdAt: now } });
    const previous = await tx.grade.findFirst({ where: { attemptId }, orderBy: { version: "desc" }, select: { version: true } });
    const version = (previous?.version ?? 0) + 1;
    const grade = await tx.grade.create({ data: { attemptId, version, status: "TEACHER_CONFIRMED", total: 0 }, select: { id: true } });
    await tx.gradeAuditLog.create({
      data: { gradeId: grade.id, actorEmail: "system", action: "exam_locked", detailJson: { leaveCount, leaveLimit: exam.leaveLimit } },
    });
    return { ok: true, leaveCount, leaveLimit: exam.leaveLimit, locked: true, counted: true } as const;
  });
}

/**
 * A teacher lets a locked student continue: the attempt reopens with the leave count reset. The
 * 0-point grade stays as an earlier version; finishing again creates the next version.
 */
export async function unlockAttempt(attemptId: string, ownerId: string, teacherEmail: string): Promise<"ok" | "not_found" | "not_locked"> {
  const db = getDb();
  const attempt = await db.attempt.findFirst({ where: { id: attemptId, course: { ownerId } }, select: { status: true } });
  if (!attempt) return "not_found";
  if (attempt.status !== "LOCKED") return "not_locked";
  const latest = await db.grade.findFirst({ where: { attemptId }, orderBy: { version: "desc" }, select: { id: true, status: true } });
  if (latest?.status === "PUBLISHED") return "not_locked";
  await db.$transaction([
    db.attempt.update({ where: { id: attemptId }, data: { status: "IN_PROGRESS", finishedAt: null, leaveCount: 0 } }),
    db.examEvent.create({ data: { attemptId, kind: "unlocked", actor: teacherEmail } }),
    ...(latest ? [db.gradeAuditLog.create({ data: { gradeId: latest.id, actorEmail: teacherEmail, action: "exam_unlocked", detailJson: {} } })] : []),
  ]);
  return "ok";
}

export const EXAM_EVENT_LABELS: Record<string, string> = {
  hidden: "切換分頁或縮小視窗",
  time_up: "考試時間到，自動送出",
  blur: "切換到其他視窗",
  fullscreen_exit: "離開全螢幕",
  locked: "達到上限，已鎖定",
  unlocked: "老師解鎖",
};
