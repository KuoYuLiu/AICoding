import { gradeVersion, type GraderModel, createGraderModel } from "@/lib/ai/grader";
import { courseScope } from "@/lib/courses/access";
import type { Role } from "@/lib/generated/prisma/enums";

type StaffViewer = { id: string; role: Role };
import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { AssignmentMode, AttemptStatus, GradeStatus } from "@/lib/generated/prisma/enums";
import { DIMENSION_NAMES, LEVEL_LABELS, toStoredGrade, validateGradeResult, type StoredGrade } from "./rubric";
import { INTEGRITY_KINDS } from "@/lib/attempts/integrity";

// ---------------------------------------------------------------- queue

export interface QueueItem {
  attemptId: string;
  courseId: string;
  studentName: string;
  studentEmail: string;
  /** Null until the student binds a roster entry. */
  studentNumber: string | null;
  problemId: string;
  problemTitle: string;
  /** The problem's place within its assignment, for listing problems in the order the teacher set; 0 once taken out of the course. */
  problemOrder: number;
  /** The assignment the problem sits in within the course; null once the problem was taken out of the course. */
  assignment: { id: string; title: string; mode: AssignmentMode; endsAt: string | null } | null;
  attemptStatus: AttemptStatus;
  finishedAt: string | null;
  gradeStatus: GradeStatus | null;
  gradeVersion: number | null;
  total: number | null;
  flaggedEdits: number;
  /** Integrity findings (lib/attempts/integrity.ts): blocks switched off, automated browser. */
  integrityFlags: number;
}

/**
 * How many finished attempts on one problem have their latest grade in one status: what the review tab
 * shows before the teacher opens a problem, so a large course does not send every attempt up front.
 */
export interface QueueCount {
  problemId: string;
  problemTitle: string;
  problemOrder: number;
  assignment: QueueItem["assignment"];
  gradeStatus: GradeStatus | null;
  count: number;
}

export interface QueueGroup<T extends QueueItem | QueueCount = QueueItem> {
  /** The assignment id, or null for attempts on problems no longer in the course. */
  id: string | null;
  title: string;
  mode: AssignmentMode | null;
  endsAt: string | null;
  /** Attempts still waiting for the teacher (pending AI grading or AI graded). */
  waiting: number;
  /** All finished attempts in the group. */
  total: number;
  items: T[];
}

/** How many attempts an entry stands for: one for an attempt, its count for a summary row. */
function weight(item: QueueItem | QueueCount): number {
  return "count" in item ? item.count : 1;
}

const QUEUE_ORDER: Record<string, number> = { AI_GRADED: 0, PENDING: 1, TEACHER_CONFIRMED: 2, PUBLISHED: 3, none: 4 };

/** Whether the teacher still has to look at this attempt's grade. */
export function needsReview(status: GradeStatus | null): boolean {
  return status === "AI_GRADED" || status === "PENDING";
}

/** The student's roster entry in the attempt's course, for showing student number and roster name. */
function rosterIn<T extends { courseId: string }>(entries: T[], courseId: string | null): T | undefined {
  return entries.find((entry) => entry.courseId === courseId);
}

/**
 * Finished attempts in one course with their latest grade version, the ones needing the teacher first.
 * Returns null when the viewer neither teaches nor assists on the course (an administrator sees every course).
 */
export async function listReviewQueue(viewer: StaffViewer, courseId: string, filter: { problemId?: string } = {}): Promise<QueueItem[] | null> {
  const db = getDb();
  const course = await db.course.findFirst({ where: { id: courseId, ...courseScope(viewer) }, select: { id: true } });
  if (!course) return null;
  const attempts = await db.attempt.findMany({
    // Self-study review problems are not graded on their own; they appear under their original attempt.
    where: { courseId: course.id, status: { not: "IN_PROGRESS" }, reviewOfId: null, ...(filter.problemId ? { problemId: filter.problemId } : {}) },
    orderBy: { finishedAt: "desc" },
    select: {
      id: true,
      status: true,
      finishedAt: true,
      user: { select: { name: true, email: true, roster: { select: { courseId: true, studentNumber: true, name: true } } } },
      problem: {
        select: {
          id: true,
          title: true,
          courses: { where: { courseId: course.id }, select: { order: true, assignment: { select: { id: true, title: true, mode: true, endsAt: true } } } },
        },
      },
      grades: { orderBy: { version: "desc" }, take: 1, select: { status: true, version: true, total: true } },
      _count: { select: { editEvents: { where: { flagged: true } }, examEvents: { where: { kind: { in: [...INTEGRITY_KINDS] } } } } },
    },
  });
  const items = attempts.map((attempt): QueueItem => {
    const grade = attempt.grades[0];
    const entry = rosterIn(attempt.user.roster, course.id);
    const placement = attempt.problem.courses[0];
    const assignment = placement?.assignment ?? null;
    return {
      attemptId: attempt.id,
      courseId: course.id,
      studentName: entry?.name ?? attempt.user.name ?? attempt.user.email,
      studentEmail: attempt.user.email,
      studentNumber: entry?.studentNumber ?? null,
      problemId: attempt.problem.id,
      problemTitle: attempt.problem.title,
      problemOrder: placement?.order ?? 0,
      assignment: assignment && { id: assignment.id, title: assignment.title, mode: assignment.mode, endsAt: assignment.endsAt?.toISOString() ?? null },
      attemptStatus: attempt.status,
      finishedAt: attempt.finishedAt?.toISOString() ?? null,
      gradeStatus: grade?.status ?? null,
      gradeVersion: grade?.version ?? null,
      total: grade?.total ?? null,
      flaggedEdits: attempt._count.editEvents,
      integrityFlags: attempt._count.examEvents,
    };
  });
  return items.sort((a, b) => QUEUE_ORDER[a.gradeStatus ?? "none"] - QUEUE_ORDER[b.gradeStatus ?? "none"]);
}

/**
 * The review tab's summary of one course: finished attempts counted by problem and latest grade status.
 * The attempts themselves are read per problem when the teacher opens it (`listReviewQueue` with a problem).
 * Returns null when the viewer neither teaches nor assists on the course.
 */
export async function listReviewCounts(viewer: StaffViewer, courseId: string): Promise<QueueCount[] | null> {
  const db = getDb();
  const course = await db.course.findFirst({
    where: { id: courseId, ...courseScope(viewer) },
    select: { id: true, problems: { select: { problemId: true, order: true, assignment: { select: { id: true, title: true, mode: true, endsAt: true } } } } },
  });
  if (!course) return null;
  const attempts = await db.attempt.findMany({
    where: { courseId: course.id, status: { not: "IN_PROGRESS" }, reviewOfId: null },
    select: { problemId: true, grades: { orderBy: { version: "desc" }, take: 1, select: { status: true } } },
  });
  const placements = new Map(course.problems.map((item) => [item.problemId, item]));
  const counts = new Map<string, QueueCount>();
  for (const attempt of attempts) {
    const status = attempt.grades[0]?.status ?? null;
    const key = `${attempt.problemId}:${status}`;
    const row = counts.get(key);
    if (row) {
      row.count += 1;
      continue;
    }
    const placement = placements.get(attempt.problemId);
    const assignment = placement?.assignment;
    counts.set(key, {
      problemId: attempt.problemId,
      problemTitle: "",
      problemOrder: placement?.order ?? 0,
      assignment: assignment ? { id: assignment.id, title: assignment.title, mode: assignment.mode, endsAt: assignment.endsAt?.toISOString() ?? null } : null,
      gradeStatus: status,
      count: 1,
    });
  }
  const rows = [...counts.values()];
  const titles = new Map(
    (await db.problem.findMany({ where: { id: { in: [...new Set(rows.map((row) => row.problemId))] } }, select: { id: true, title: true } })).map((problem) => [problem.id, problem.title]),
  );
  return rows.map((row) => ({ ...row, problemTitle: titles.get(row.problemId) ?? "" }));
}

/**
 * Splits a course's queue (attempts, or counts by problem and status) by assignment, keeping the order
 * inside each group. Groups with work waiting come first, then the most recently ending; attempts on
 * problems taken out of the course go last.
 */
export function groupQueueByAssignment<T extends QueueItem | QueueCount>(items: T[]): QueueGroup<T>[] {
  const groups = new Map<string | null, QueueGroup<T>>();
  for (const item of items) {
    const key = item.assignment?.id ?? null;
    let group = groups.get(key);
    if (!group) {
      group = item.assignment
        ? { id: item.assignment.id, title: item.assignment.title, mode: item.assignment.mode, endsAt: item.assignment.endsAt, waiting: 0, total: 0, items: [] }
        : { id: null, title: "已移出課程的題目", mode: null, endsAt: null, waiting: 0, total: 0, items: [] };
      groups.set(key, group);
    }
    group.items.push(item);
    group.total += weight(item);
    if (needsReview(item.gradeStatus)) group.waiting += weight(item);
  }
  return [...groups.values()].sort((a, b) => {
    if ((a.id === null) !== (b.id === null)) return a.id === null ? 1 : -1;
    if ((a.waiting > 0) !== (b.waiting > 0)) return a.waiting > 0 ? -1 : 1;
    return (b.endsAt ?? "").localeCompare(a.endsAt ?? "") || a.title.localeCompare(b.title, "zh-TW");
  });
}

/** How many finished attempts wait for the teacher in each of the given courses (judged by each attempt's latest grade). */
export async function countWaitingByCourse(courseIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (courseIds.length === 0) return counts;
  const attempts = await getDb().attempt.findMany({
    where: { courseId: { in: courseIds }, status: { not: "IN_PROGRESS" }, reviewOfId: null },
    select: { courseId: true, grades: { orderBy: { version: "desc" }, take: 1, select: { status: true } } },
  });
  for (const attempt of attempts) {
    if (attempt.courseId && needsReview(attempt.grades[0]?.status ?? null)) counts.set(attempt.courseId, (counts.get(attempt.courseId) ?? 0) + 1);
  }
  return counts;
}

// ---------------------------------------------------------------- actions

export type ReviewAction =
  | { action: "edit"; levels: Record<string, number>; comments: Record<string, string>; feedback: string }
  | { action: "regrade"; note: string }
  | { action: "retry" }
  | { action: "confirm" }
  | { action: "publish" };

export type ReviewOutcome = { ok: true; gradeId: string } | { ok: false; reason: "not_found" | "not_latest" | "invalid_state" | "invalid_input" | "grading_failed" };

/** Parses a request body into an action, or null. */
export function parseReviewAction(body: unknown): ReviewAction | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = body as Record<string, unknown>;
  switch (raw.action) {
    case "edit": {
      const levels = raw.levels as Record<string, unknown> | undefined;
      const comments = raw.comments as Record<string, unknown> | undefined;
      if (!levels || !comments || typeof raw.feedback !== "string") return null;
      const cleanLevels: Record<string, number> = {};
      const cleanComments: Record<string, string> = {};
      for (const name of DIMENSION_NAMES) {
        const level = levels[name];
        const comment = comments[name];
        if (!Number.isInteger(level) || (level as number) < 1 || (level as number) > 4 || typeof comment !== "string") return null;
        cleanLevels[name] = level as number;
        cleanComments[name] = comment.slice(0, 2000);
      }
      return { action: "edit", levels: cleanLevels, comments: cleanComments, feedback: raw.feedback.slice(0, 2000) };
    }
    case "regrade":
      return typeof raw.note === "string" && raw.note.trim() ? { action: "regrade", note: raw.note.trim().slice(0, 2000) } : null;
    case "retry":
    case "confirm":
    case "publish":
      return { action: raw.action };
    default:
      return null;
  }
}

function summary(stored: StoredGrade) {
  return { total: stored.total, levels: Object.fromEntries(stored.dimensions.map((item) => [item.name, item.level])), feedback: stored.feedback_to_student };
}

/** The owner of the course the grade belongs to, when the user teaches or assists on it; otherwise null. */
export async function gradeCourseOwner(gradeId: string, viewer: StaffViewer): Promise<string | null> {
  const grade = await getDb().grade.findFirst({ where: { id: gradeId, attempt: { course: courseScope(viewer) } }, select: { attempt: { select: { course: { select: { ownerId: true } } } } } });
  return grade?.attempt.course?.ownerId ?? null;
}

/**
 * Applies one teacher action to a grade. Only the latest version can change, and a published grade
 * is final. Every change appends to GradeAuditLog; a regrade creates a new version and keeps the old one.
 */
export async function applyReviewAction(
  gradeId: string,
  teacherEmail: string,
  input: ReviewAction,
  model: GraderModel = createGraderModel(),
): Promise<ReviewOutcome> {
  const db = getDb();
  const grade = await db.grade.findUnique({
    where: { id: gradeId },
    select: { id: true, attemptId: true, version: true, status: true, resultJson: true },
  });
  if (!grade) return { ok: false, reason: "not_found" };
  const latest = await db.grade.findFirst({ where: { attemptId: grade.attemptId }, orderBy: { version: "desc" }, select: { id: true } });
  if (latest?.id !== grade.id) return { ok: false, reason: "not_latest" };
  if (grade.status === "PUBLISHED") return { ok: false, reason: "invalid_state" };
  const stored = grade.resultJson as unknown as StoredGrade | null;
  const log = (action: string, detail: Prisma.InputJsonValue, id = gradeId) =>
    db.gradeAuditLog.create({ data: { gradeId: id, actorEmail: teacherEmail, action, detailJson: detail } });

  switch (input.action) {
    case "edit": {
      if (!stored || grade.status === "PENDING") return { ok: false, reason: "invalid_state" };
      const checked = validateGradeResult({
        ...stored,
        dimensions: stored.dimensions.map((item) => ({ ...item, level: input.levels[item.name], comment: input.comments[item.name] })),
        feedback_to_student: input.feedback,
      });
      if (!checked.ok) return { ok: false, reason: "invalid_input" };
      const next = toStoredGrade(checked.result, stored.exam);
      await db.$transaction([
        db.grade.update({ where: { id: gradeId }, data: { resultJson: next as unknown as Prisma.InputJsonValue, total: next.total } }),
        log("edited", { before: summary(stored), after: summary(next) } as Prisma.InputJsonValue),
      ]);
      return { ok: true, gradeId };
    }
    case "confirm": {
      if (grade.status !== "AI_GRADED") return { ok: false, reason: "invalid_state" };
      await db.$transaction([db.grade.update({ where: { id: gradeId }, data: { status: "TEACHER_CONFIRMED" } }), log("confirmed", { total: stored?.total ?? null })]);
      return { ok: true, gradeId };
    }
    case "publish": {
      if (grade.status !== "TEACHER_CONFIRMED") return { ok: false, reason: "invalid_state" };
      await db.$transaction([db.grade.update({ where: { id: gradeId }, data: { status: "PUBLISHED" } }), log("published", { total: stored?.total ?? null })]);
      return { ok: true, gradeId };
    }
    case "retry": {
      if (grade.status !== "PENDING") return { ok: false, reason: "invalid_state" };
      const result = await gradeVersion(gradeId, model);
      return result ? { ok: true, gradeId } : { ok: false, reason: "grading_failed" };
    }
    case "regrade": {
      const created = await db.$transaction(async (tx) => {
        const next = await tx.grade.create({ data: { attemptId: grade.attemptId, version: grade.version + 1, status: "PENDING" }, select: { id: true } });
        await tx.gradeAuditLog.create({
          data: { gradeId, actorEmail: teacherEmail, action: "regrade_requested", detailJson: { note: input.note, newVersion: grade.version + 1 } },
        });
        return next;
      });
      const result = await gradeVersion(created.id, model, input.note);
      return result ? { ok: true, gradeId: created.id } : { ok: false, reason: "grading_failed" };
    }
  }
}

// ---------------------------------------------------------------- detail

export interface GradeVersionView {
  id: string;
  version: number;
  status: GradeStatus;
  result: StoredGrade | null;
  /** Set without a result only for a locked exam attempt (0 points). */
  total: number | null;
  createdAt: string;
  /** Waiting in a Message Batches request for the AI grader's result. */
  queued: boolean;
  audit: { action: string; actor: string; at: string; detail: unknown }[];
}

export const ACTION_LABELS: Record<string, string> = {
  ai_queued: "排入 AI 批次評分",
  ai_retried: "AI 評分格式不符，自動重試",
  ai_graded: "AI 評分完成",
  ai_failed: "AI 評分失敗",
  edited: "老師修改",
  regrade_requested: "老師請 AI 重改",
  rules_regrade: "平台評分規則更新，AI 依新規則重評",
  confirmed: "老師確認",
  published: "已公佈",
  exam_locked: "考試離開次數達上限，0 分鎖定",
  exam_unlocked: "老師解鎖考試",
  exam_no_answer: "考試結束時沒有作答，0 分",
  auto_published: "直接套用 AI 評分，已公佈",
  auto_publish_held: "直接套用 AI 評分：留給老師審核",
};

export const GRADE_STATUS_LABELS: Record<GradeStatus, string> = {
  PENDING: "待評分",
  AI_GRADED: "AI 已評",
  TEACHER_CONFIRMED: "教師已確認",
  PUBLISHED: "已公佈",
};

/** One attempt for review, only if it is in a course the user teaches or assists on. */
export async function getReviewDetail(attemptId: string, viewer: StaffViewer) {
  const attempt = await getDb().attempt.findFirst({
    where: { id: attemptId, course: courseScope(viewer) },
    select: {
      id: true,
      status: true,
      courseId: true,
      course: { select: { id: true, name: true, ownerId: true } },
      code: true,
      starterCode: true,
      startedAt: true,
      finishedAt: true,
      leaveCount: true,
      examEvents: { orderBy: { createdAt: "asc" }, select: { kind: true, actor: true, detail: true, createdAt: true } },
      observations: { orderBy: { createdAt: "asc" }, select: { id: true, conceptId: true, signal: true, evidence: true, messageId: true, createdAt: true } },
      // Self-study review problems given under this attempt; the grader reads them too.
      reviews: {
        orderBy: { startedAt: "asc" },
        select: {
          id: true,
          status: true,
          reviewConceptId: true,
          code: true,
          problem: { select: { title: true, aiGenerated: true } },
          messages: { orderBy: { createdAt: "asc" }, select: { id: true, role: true, content: true } },
          runs: { where: { kind: "submit" }, orderBy: { createdAt: "desc" }, take: 1, select: { passedCount: true, totalCount: true } },
        },
      },
      user: { select: { name: true, email: true, roster: { select: { courseId: true, studentNumber: true, name: true } } } },
      problem: { select: { title: true, slug: true, languageId: true } },
      messages: { orderBy: { createdAt: "asc" }, select: { id: true, role: true, content: true, createdAt: true } },
      // id breaks ties: one change of several places is saved as rows with the same time, in replay order.
      editEvents: { orderBy: [{ createdAt: "asc" }, { id: "asc" }], select: { insertedChars: true, deletedChars: true, kind: true, flagged: true, source: true, snippet: true, offset: true, text: true, createdAt: true } },
      runs: { orderBy: { createdAt: "asc" }, select: { kind: true, passedCount: true, totalCount: true, resultJson: true, createdAt: true } },
      grades: {
        orderBy: { version: "desc" },
        select: {
          id: true,
          version: true,
          status: true,
          resultJson: true,
          total: true,
          createdAt: true,
          aiBatchId: true,
          auditLogs: { orderBy: { createdAt: "asc" }, select: { action: true, actorEmail: true, createdAt: true, detailJson: true } },
        },
      },
    },
  });
  if (!attempt || attempt.status === "IN_PROGRESS") return null;
  const grades: GradeVersionView[] = attempt.grades.map((grade) => ({
    id: grade.id,
    version: grade.version,
    status: grade.status,
    result: grade.resultJson as unknown as StoredGrade | null,
    total: grade.total,
    createdAt: grade.createdAt.toISOString(),
    queued: grade.status === "PENDING" && grade.aiBatchId !== null,
    audit: grade.auditLogs.map((entry) => ({ action: entry.action, actor: entry.actorEmail, at: entry.createdAt.toISOString(), detail: entry.detailJson })),
  }));
  const entry = rosterIn(attempt.user.roster, attempt.courseId);
  return { ...attempt, student: entry ? `${entry.studentNumber} ${entry.name}` : (attempt.user.name ?? attempt.user.email), grades };
}

export { LEVEL_LABELS };
