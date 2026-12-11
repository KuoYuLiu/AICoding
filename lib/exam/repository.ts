import { getDb } from "@/lib/db";
import { INTEGRITY_LABELS, type IntegrityKind } from "@/lib/attempts/integrity";
import { courseScope } from "@/lib/courses/access";
import type { AssignmentMode, Role } from "@/lib/generated/prisma/enums";

/**
 * What counts against the limit: leaving the solving screen, text that was likely pasted
 * (lib/attempts/paste-detect.ts), and the integrity checks (lib/attempts/integrity.ts).
 */
export const LEAVE_KINDS = ["hidden", "blur", "fullscreen_exit", "paste", "tamper", "automation"] as const;
export type LeaveKind = (typeof LEAVE_KINDS)[number];

/** Leaving the screen fires several of these at once; they count as one. Other kinds stand alone. */
const SCREEN_KINDS: readonly LeaveKind[] = ["hidden", "blur", "fullscreen_exit"];

/** Leaves closer together than this are one leave (switching windows fires blur and hidden together). */
export const LEAVE_DEBOUNCE_MS = 2_000;

export const LOCKED_FEEDBACK = "作答期間違規（離開作答畫面、疑似貼上或防弊偵測）的次數達到上限，本題以 0 分計。";

export interface ExamSettings {
  leaveLimit: number;
  leaveCount: number;
}

/**
 * The limit on leaving the solving screen for the problem in the course: always for an exam, for homework
 * when the teacher turned it on. Null when there is none (or in a teacher's preview).
 */
export async function getGuardSettings(courseId: string | null, problemId: string): Promise<{ leaveLimit: number; endsAt: Date | null; exam: boolean } | null> {
  if (!courseId) return null;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { mode: true, leaveGuard: true, leaveLimit: true, endsAt: true } } },
  });
  const assignment = row?.assignment;
  if (!assignment || (assignment.mode !== "EXAM" && !assignment.leaveGuard)) return null;
  return { leaveLimit: assignment.leaveLimit, endsAt: assignment.endsAt, exam: assignment.mode === "EXAM" };
}

/** The exam settings of the problem in the course, or null when it is homework (or a teacher's preview). */
export async function getExamSettings(courseId: string | null, problemId: string): Promise<{ leaveLimit: number; testWeight: number; endsAt: Date | null } | null> {
  if (!courseId) return null;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { mode: true, leaveLimit: true, testWeight: true, endsAt: true } } },
  });
  const assignment = row?.assignment;
  return assignment?.mode === "EXAM" ? { leaveLimit: assignment.leaveLimit, testWeight: assignment.testWeight, endsAt: assignment.endsAt } : null;
}

export type LeaveOutcome =
  | { ok: true; leaveCount: number; leaveLimit: number; locked: boolean; counted: boolean }
  | { ok: false; reason: "not_found" | "closed" | "not_exam" };

/**
 * Records that the student left the exam screen. When the count reaches the limit the attempt is
 * locked: no more answering, and a 0-point grade (already confirmed) waits for the teacher to publish.
 */
export async function recordLeave(attemptId: string, userId: string, kind: LeaveKind, now: Date = new Date(), detail: string | null = null): Promise<LeaveOutcome> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: { userId: true, status: true, courseId: true, problemId: true, leaveCount: true },
  });
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };
  const exam = await getGuardSettings(attempt.courseId, attempt.problemId);
  if (!exam) return { ok: false, reason: "not_exam" };

  // One switch of window fires several events; count them once.
  const sameGroup = SCREEN_KINDS.includes(kind) ? [...SCREEN_KINDS] : [kind];
  const last = await db.examEvent.findFirst({ where: { attemptId, kind: { in: sameGroup } }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  if (last && now.getTime() - last.createdAt.getTime() < LEAVE_DEBOUNCE_MS) {
    return { ok: true, leaveCount: attempt.leaveCount, leaveLimit: exam.leaveLimit, locked: false, counted: false };
  }

  return db.$transaction(async (tx) => {
    const updated = await tx.attempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS" }, data: { leaveCount: { increment: 1 } } });
    if (updated.count === 0) return { ok: false, reason: "closed" } as const;
    await tx.examEvent.create({ data: { attemptId, kind, detail, createdAt: now } });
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
/** `ownerId` null: an administrator, who can unlock in any course. */
export async function unlockAttempt(attemptId: string, ownerId: string | null, teacherEmail: string): Promise<"ok" | "not_found" | "not_locked"> {
  const db = getDb();
  const attempt = await db.attempt.findFirst({ where: { id: attemptId, ...(ownerId === null ? { courseId: { not: null } } : { course: { ownerId } }) }, select: { status: true } });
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

export type IntegrityOutcome =
  | { ok: true; counted: false }
  | { ok: true; counted: true; leaveCount: number; leaveLimit: number; locked: boolean }
  | { ok: false; reason: "not_found" | "closed" };

/** The same finding again within this time (say, after a reload) is not recorded again. */
export const INTEGRITY_REPEAT_MS = 30 * 60_000;

/**
 * Records what an integrity check found (lib/attempts/integrity.ts). Where leaving the screen is
 * limited (exams, and homework the teacher limited) it counts as one violation; otherwise it is
 * only kept for the teacher.
 */
export async function recordIntegrity(attemptId: string, userId: string, kind: IntegrityKind, detail: string, now: Date = new Date()): Promise<IntegrityOutcome> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true } });
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };
  const repeat = await db.examEvent.findFirst({
    where: { attemptId, kind, detail, createdAt: { gte: new Date(now.getTime() - INTEGRITY_REPEAT_MS) } },
    select: { id: true },
  });
  if (repeat) return { ok: true, counted: false };

  const leave = await recordLeave(attemptId, userId, kind, now, detail);
  if (leave.ok && leave.counted) return { ok: true, counted: true, leaveCount: leave.leaveCount, leaveLimit: leave.leaveLimit, locked: leave.locked };
  if (!leave.ok && leave.reason !== "not_exam") return { ok: false, reason: leave.reason };
  // No limit here (or the same kind was just counted): kept for the teacher only.
  await db.examEvent.create({ data: { attemptId, kind, detail, createdAt: now } });
  return { ok: true, counted: false };
}

export const EXAM_EVENT_LABELS: Record<string, string> = {
  hidden: "切換分頁或縮小視窗",
  time_up: "考試時間到，自動送出",
  blur: "切換到其他視窗",
  fullscreen_exit: "離開全螢幕",
  paste: "疑似貼上（大段文字瞬間出現或輸入速度不像手打）",
  tamper: INTEGRITY_LABELS.tamper,
  automation: INTEGRITY_LABELS.automation,
  locked: "達到上限，已鎖定",
  unlocked: "老師解鎖",
};

/** Kinds that can lock an attempt, for telling the teacher what happened. */
const VIOLATION_KINDS: readonly string[] = LEAVE_KINDS;

export interface LockedAttempt {
  attemptId: string;
  studentName: string;
  /** Null until the student binds a roster entry. */
  studentNumber: string | null;
  problemTitle: string;
  /** The problem's place within its assignment. */
  problemOrder: number;
  assignment: { id: string; title: string; mode: AssignmentMode } | null;
  lockedAt: string | null;
  leaveCount: number;
  leaveLimit: number | null;
  /** Violations since the last unlock, by kind (EXAM_EVENT_LABELS names them). */
  violations: { kind: string; count: number }[];
  /** A published 0 cannot be reopened (unlockAttempt refuses it). */
  published: boolean;
}

/**
 * The course's attempts locked for reaching the violation limit (exams and limited homework), newest
 * first, for the teacher to see per assignment and unlock. Null when the viewer neither teaches nor assists on the course.
 */
export async function listLockedAttempts(viewer: { id: string; role: Role }, courseId: string): Promise<LockedAttempt[] | null> {
  const db = getDb();
  const course = await db.course.findFirst({ where: { id: courseId, ...courseScope(viewer) }, select: { id: true } });
  if (!course) return null;
  const attempts = await db.attempt.findMany({
    where: { courseId: course.id, status: "LOCKED", reviewOfId: null },
    orderBy: { finishedAt: "desc" },
    select: {
      id: true,
      finishedAt: true,
      leaveCount: true,
      user: { select: { name: true, email: true, roster: { where: { courseId: course.id }, select: { studentNumber: true, name: true } } } },
      problem: {
        select: {
          title: true,
          courses: { where: { courseId: course.id }, select: { order: true, assignment: { select: { id: true, title: true, mode: true, leaveLimit: true } } } },
        },
      },
      examEvents: { orderBy: { createdAt: "asc" }, select: { kind: true } },
      grades: { orderBy: { version: "desc" }, take: 1, select: { status: true } },
    },
  });
  return attempts.map((attempt): LockedAttempt => {
    const entry = attempt.user.roster[0];
    const placement = attempt.problem.courses[0];
    const assignment = placement?.assignment ?? null;
    // Only what happened since the teacher last unlocked it.
    const lastUnlock = attempt.examEvents.map((event) => event.kind).lastIndexOf("unlocked");
    const counts = new Map<string, number>();
    for (const event of attempt.examEvents.slice(lastUnlock + 1)) {
      if (VIOLATION_KINDS.includes(event.kind)) counts.set(event.kind, (counts.get(event.kind) ?? 0) + 1);
    }
    return {
      attemptId: attempt.id,
      studentName: entry?.name ?? attempt.user.name ?? attempt.user.email,
      studentNumber: entry?.studentNumber ?? null,
      problemTitle: attempt.problem.title,
      problemOrder: placement?.order ?? 0,
      assignment: assignment && { id: assignment.id, title: assignment.title, mode: assignment.mode },
      lockedAt: attempt.finishedAt?.toISOString() ?? null,
      leaveCount: attempt.leaveCount,
      leaveLimit: assignment?.leaveLimit ?? null,
      violations: [...counts].map(([kind, count]) => ({ kind, count })),
      published: attempt.grades[0]?.status === "PUBLISHED",
    };
  });
}
