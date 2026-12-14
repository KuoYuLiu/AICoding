import { conceptNames } from "@/lib/concepts/catalog";
import { getDb } from "@/lib/db";
import { primaryConcept } from "@/lib/problems/bank-sort";
import type { AssignmentMode } from "@/lib/generated/prisma/enums";
import { logRoster } from "@/lib/roster/repository";
import { parseSebConfigKey } from "@/lib/exam/seb";
import { defaultReferenceIds, materialIds } from "@/lib/materials/builtin";
import { isAssistantModelChoice, type AssistantModelChoice } from "@/lib/ai/models";

/**
 * Assignments: a teacher groups problems of the bank into homework or an exam, with a start and an
 * end time. A problem appears at most once in a course, so it belongs to at most one assignment.
 */
export const ASSIGNMENT_LIMITS = {
  title: 80,
  problems: { min: 1, max: 50 },
  leaveLimit: { min: 1, max: 20 },
  /** Built-in reference materials one assignment may list. */
  references: 40,
} as const;

export interface AssignmentInput {
  title: string;
  mode: AssignmentMode;
  /** null: open as soon as it is saved. */
  startsAt: Date | null;
  /** null: no deadline. */
  endsAt: Date | null;
  /** Homework only: limit leaving the solving screen as in an exam (exams always do). */
  leaveGuard: boolean;
  leaveLimit: number;
  /** Exam points for hidden tests (0–100); the rubric gets the rest. */
  testWeight: number;
  /** Editor suggestions for students. */
  codeHints: boolean;
  /** The AI assistant's model for this assignment; null: the platform default. */
  assistantModel: AssistantModelChoice | null;
  /** Exam only: students must answer in Safe Exam Browser (lib/exam/seb.ts). */
  sebOnly: boolean;
  /** The exam's SEB Config Key (64 hex); null: only SEB's browser name is checked. */
  sebConfigKey: string | null;
  problemIds: string[];
  /**
   * Built-in reference materials (knowledge point ids) for the assignment. null: the default, the
   * knowledge points of its problems for homework and none for an exam.
   */
  referenceConcepts: string[] | null;
}

type Parsed = { ok: true; value: AssignmentInput } | { ok: false; error: string };

function parseTime(value: unknown): Date | null | "invalid" {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return "invalid";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "invalid" : date;
}

export function parseAssignmentInput(body: unknown): Parsed {
  const data = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) return { ok: false, error: "請輸入作業名稱" };
  if (title.length > ASSIGNMENT_LIMITS.title) return { ok: false, error: `作業名稱最多 ${ASSIGNMENT_LIMITS.title} 字` };
  if (data.mode !== "HOMEWORK" && data.mode !== "EXAM") return { ok: false, error: "請選擇作業或考試" };

  const startsAt = parseTime(data.startsAt);
  const endsAt = parseTime(data.endsAt);
  if (startsAt === "invalid" || endsAt === "invalid") return { ok: false, error: "時間格式錯誤" };
  if (startsAt && endsAt && endsAt <= startsAt) return { ok: false, error: "截止時間要晚於開始時間" };

  const leaveLimit = Number(data.leaveLimit ?? 3);
  if (!Number.isInteger(leaveLimit) || leaveLimit < ASSIGNMENT_LIMITS.leaveLimit.min || leaveLimit > ASSIGNMENT_LIMITS.leaveLimit.max) {
    return { ok: false, error: `可違規次數要是 ${ASSIGNMENT_LIMITS.leaveLimit.min} 到 ${ASSIGNMENT_LIMITS.leaveLimit.max} 的整數` };
  }
  const testWeight = Number(data.testWeight ?? 30);
  if (!Number.isInteger(testWeight) || testWeight < 0 || testWeight > 100) return { ok: false, error: "測資比例要是 0 到 100 的整數" };

  if (data.codeHints !== undefined && typeof data.codeHints !== "boolean") return { ok: false, error: "資料格式錯誤" };
  if (data.leaveGuard !== undefined && typeof data.leaveGuard !== "boolean") return { ok: false, error: "資料格式錯誤" };
  // An exam always limits leaving; homework only when the teacher turns it on.
  const leaveGuard = data.mode === "EXAM" || data.leaveGuard === true;
  // Missing: on for homework, off for an exam.
  const codeHints = typeof data.codeHints === "boolean" ? data.codeHints : data.mode !== "EXAM";

  if (data.assistantModel !== undefined && data.assistantModel !== null && data.assistantModel !== "" && !isAssistantModelChoice(data.assistantModel)) {
    return { ok: false, error: "請選擇 AI 助理模型" };
  }
  const assistantModel = isAssistantModelChoice(data.assistantModel) ? data.assistantModel : null;

  if (data.sebOnly !== undefined && typeof data.sebOnly !== "boolean") return { ok: false, error: "資料格式錯誤" };
  const sebOnly = data.mode === "EXAM" && data.sebOnly === true;
  const configKey = parseSebConfigKey(data.sebConfigKey);
  if (!configKey.ok) return { ok: false, error: "Safe Exam Browser 的 Config Key 要是 64 個英數字（0–9、a–f），可留空" };
  const sebConfigKey = sebOnly ? configKey.value : null;

  const ids = data.problemIds;
  if (!Array.isArray(ids) || !ids.every((item) => typeof item === "string")) return { ok: false, error: "資料格式錯誤" };
  const problemIds = [...new Set(ids as string[])];
  if (problemIds.length < ASSIGNMENT_LIMITS.problems.min) return { ok: false, error: "請至少選一題" };
  if (problemIds.length > ASSIGNMENT_LIMITS.problems.max) return { ok: false, error: `一份作業最多 ${ASSIGNMENT_LIMITS.problems.max} 題` };

  let referenceConcepts: string[] | null = null;
  if (data.referenceConcepts !== undefined && data.referenceConcepts !== null) {
    const refs = data.referenceConcepts;
    if (!Array.isArray(refs) || !refs.every((item) => typeof item === "string")) return { ok: false, error: "資料格式錯誤" };
    referenceConcepts = [...new Set(refs as string[])];
    if (referenceConcepts.length > ASSIGNMENT_LIMITS.references) return { ok: false, error: `參考教材最多 ${ASSIGNMENT_LIMITS.references} 份` };
  }

  return { ok: true, value: { title, mode: data.mode, startsAt, endsAt, leaveGuard, leaveLimit, testWeight, codeHints, assistantModel, sebOnly, sebConfigKey, problemIds, referenceConcepts } };
}

export type AssignmentState = "upcoming" | "open" | "closed";

/** Before the start, between start and end, or after the end. */
export function assignmentState(window: { startsAt: Date | null; endsAt: Date | null }, now: Date = new Date()): AssignmentState {
  if (window.startsAt && now < window.startsAt) return "upcoming";
  if (window.endsAt && now >= window.endsAt) return "closed";
  return "open";
}

// ---------------------------------------------------------------- teacher

export interface TeacherAssignment {
  id: string;
  title: string;
  mode: AssignmentMode;
  startsAt: string | null;
  endsAt: string | null;
  leaveGuard: boolean;
  leaveLimit: number;
  testWeight: number;
  codeHints: boolean;
  assistantModel: AssistantModelChoice | null;
  sebOnly: boolean;
  sebConfigKey: string | null;
  /** Built-in reference materials kept for the assignment (knowledge point ids that have a material). */
  referenceConcepts: string[];
  state: AssignmentState;
  problems: { id: string; slug: string; title: string }[];
}

export interface BankChoice {
  id: string;
  slug: string;
  title: string;
  /** Knowledge points in catalog order, for filtering while picking. */
  concepts: { id: string; name: string }[];
  /** The main knowledge point (first in problem.json), which decides the problem's unit. */
  primaryConceptId: string | null;
  /** 1–5 stars; null: not set. */
  difficulty: number | null;
  /** The assignment in this course that already holds the problem, if any. */
  assignmentId: string | null;
}

/** The course's assignments, by start time, then creation. */
export async function listAssignments(courseId: string, now: Date = new Date()): Promise<TeacherAssignment[]> {
  const assignments = await getDb().assignment.findMany({
    where: { courseId },
    orderBy: [{ startsAt: { sort: "asc", nulls: "first" } }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      mode: true,
      startsAt: true,
      endsAt: true,
      leaveGuard: true,
      leaveLimit: true,
      testWeight: true,
      codeHints: true,
      assistantModel: true,
      sebOnly: true,
      sebConfigKey: true,
      referenceConcepts: true,
      course: { select: { languageId: true } },
      problems: { orderBy: { order: "asc" }, select: { problem: { select: { id: true, slug: true, title: true } } } },
    },
  });
  return assignments.map(({ course, ...assignment }) => ({
    ...assignment,
    assistantModel: isAssistantModelChoice(assignment.assistantModel) ? assignment.assistantModel : null,
    referenceConcepts: materialIds(course.languageId, assignment.referenceConcepts),
    startsAt: assignment.startsAt?.toISOString() ?? null,
    endsAt: assignment.endsAt?.toISOString() ?? null,
    state: assignmentState(assignment, now),
    problems: assignment.problems.map((item) => item.problem),
  }));
}

/**
 * The bank problems in the course's language, for picking problems into an assignment. Read only when
 * the assignment form opens, since a language can have hundreds of problems.
 */
export async function listBankChoices(courseId: string, languageId: string): Promise<BankChoice[]> {
  const bank = await getDb().problem.findMany({
    where: { languageId },
    orderBy: { createdAt: "asc" },
    select: { id: true, slug: true, title: true, concepts: true, difficulty: true, courses: { where: { courseId }, select: { assignmentId: true } } },
  });
  return bank.map(({ courses, concepts, ...problem }) => ({ ...problem, concepts: conceptNames(languageId, concepts), primaryConceptId: primaryConcept(languageId, concepts), assignmentId: courses[0]?.assignmentId ?? null }));
}

export type SaveOutcome = { ok: true; id: string } | { ok: false; reason: "not_found" } | { ok: false; reason: "invalid"; error: string };

function settings(input: AssignmentInput, referenceConcepts: string[]) {
  return {
    title: input.title,
    mode: input.mode,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    leaveGuard: input.leaveGuard,
    leaveLimit: input.leaveLimit,
    testWeight: input.testWeight,
    codeHints: input.codeHints,
    assistantModel: input.assistantModel,
    sebOnly: input.sebOnly,
    sebConfigKey: input.sebConfigKey,
    referenceConcepts,
  };
}

/**
 * Creates an assignment, or replaces one's settings and problems when `assignmentId` is given.
 * Problems taken out leave the course; students' attempts and grades on them are kept.
 */
export async function saveAssignment(course: { id: string; languageId: string }, input: AssignmentInput, teacherEmail: string, assignmentId?: string): Promise<SaveOutcome> {
  return getDb().$transaction(async (tx) => {
    if (assignmentId && !(await tx.assignment.findFirst({ where: { id: assignmentId, courseId: course.id }, select: { id: true } }))) {
      return { ok: false, reason: "not_found" } as const;
    }
    const problems = await tx.problem.findMany({ where: { id: { in: input.problemIds }, languageId: course.languageId }, select: { id: true, concepts: true } });
    if (problems.length !== input.problemIds.length) return { ok: false, reason: "invalid", error: "有題目不在題庫或不是這門課的語言" } as const;
    const taken = await tx.courseProblem.findMany({
      where: { courseId: course.id, problemId: { in: input.problemIds }, ...(assignmentId ? { assignmentId: { not: assignmentId } } : {}) },
      select: { problem: { select: { title: true } }, assignment: { select: { title: true } } },
    });
    if (taken.length > 0) {
      const names = taken.map((item) => `「${item.problem.title}」已在「${item.assignment.title}」`).join("、");
      return { ok: false, reason: "invalid", error: `${names}，同一題在一門課只能放在一份作業` } as const;
    }

    // Only materials that exist for the course's language are kept.
    const referenceConcepts =
      input.referenceConcepts === null
        ? defaultReferenceIds(
            course.languageId,
            input.mode,
            problems.map((problem) => problem.concepts),
          )
        : materialIds(course.languageId, input.referenceConcepts);
    const saved = assignmentId
      ? await tx.assignment.update({ where: { id: assignmentId }, data: settings(input, referenceConcepts), select: { id: true } })
      : await tx.assignment.create({ data: { courseId: course.id, ...settings(input, referenceConcepts) }, select: { id: true } });
    await tx.courseProblem.deleteMany({ where: { assignmentId: saved.id, problemId: { notIn: input.problemIds } } });
    for (const [order, problemId] of input.problemIds.entries()) {
      await tx.courseProblem.upsert({
        where: { courseId_problemId: { courseId: course.id, problemId } },
        create: { courseId: course.id, problemId, assignmentId: saved.id, order },
        update: { order },
      });
    }
    await logRoster(tx, {
      actorEmail: teacherEmail,
      action: assignmentId ? "assignment_updated" : "assignment_created",
      courseId: course.id,
      detail: { assignmentId: saved.id, problemIds: input.problemIds },
    });
    return { ok: true, id: saved.id } as const;
  });
}

/** Deletes an assignment; its problems leave the course, students' attempts and grades stay. */
export async function deleteAssignment(courseId: string, assignmentId: string, teacherEmail: string): Promise<boolean> {
  const db = getDb();
  const { count } = await db.assignment.deleteMany({ where: { id: assignmentId, courseId } });
  if (count === 0) return false;
  await logRoster(db, { actorEmail: teacherEmail, action: "assignment_deleted", courseId, detail: { assignmentId } });
  return true;
}

// ---------------------------------------------------------------- student

/** Whether the editor offers suggestions for this problem: the assignment decides; a teacher's preview has them. */
export async function codeHintsFor(courseId: string | null, problemId: string): Promise<boolean> {
  if (!courseId) return true;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { codeHints: true } } },
  });
  return row?.assignment.codeHints ?? true;
}

/** When the assignment holding this problem ends; null when it has no end time or the problem is not in the course. */
export async function assignmentEndsAt(courseId: string, problemId: string): Promise<Date | null> {
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { endsAt: true } } },
  });
  return row?.assignment.endsAt ?? null;
}
