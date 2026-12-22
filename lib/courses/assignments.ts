import { conceptNames } from "@/lib/concepts/catalog";
import { getDb } from "@/lib/db";
import { primaryConcept } from "@/lib/problems/bank-sort";
import type { AssignmentMode } from "@/lib/generated/prisma/enums";
import { logRoster } from "@/lib/roster/repository";
import { parseSebConfigKey } from "@/lib/exam/seb";
import { defaultReferenceIds, materialIds } from "@/lib/materials/builtin";
import { isAssistantModelChoice, type AssistantModelChoice } from "@/lib/ai/models";
import { AUTO_PUBLISH_DEFAULTS } from "@/lib/grading/auto-publish-rules";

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
  /** Other classes one assignment may be applied to. */
  applyTo: 50,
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
  /** Homework only: self-study, where the AI assistant teaches and gives review problems (lib/self-study). */
  selfStudy: boolean;
  /** The AI assistant's model for this assignment; null: the platform default. */
  assistantModel: AssistantModelChoice | null;
  /** Apply AI grades directly; grades at or above `autoPublishHigh`, at or below `autoPublishLow`, or with any concern stay for review (lib/grading/auto-publish.ts). */
  autoPublish: boolean;
  autoPublishHigh: number;
  autoPublishLow: number;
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
  /**
   * Other classes (same language) that get a synced copy. null: keep the classes it is applied to now
   * (an older form, or an API call that does not say).
   */
  applyTo: string[] | null;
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
  if (data.selfStudy !== undefined && typeof data.selfStudy !== "boolean") return { ok: false, error: "資料格式錯誤" };
  // Exams never use self-study.
  const selfStudy = data.mode !== "EXAM" && data.selfStudy === true;

  if (data.assistantModel !== undefined && data.assistantModel !== null && data.assistantModel !== "" && !isAssistantModelChoice(data.assistantModel)) {
    return { ok: false, error: "請選擇 AI 助理模型" };
  }
  const assistantModel = isAssistantModelChoice(data.assistantModel) ? data.assistantModel : null;

  if (data.autoPublish !== undefined && typeof data.autoPublish !== "boolean") return { ok: false, error: "資料格式錯誤" };
  const autoPublish = data.autoPublish === true;
  const autoPublishHigh = Number(data.autoPublishHigh ?? AUTO_PUBLISH_DEFAULTS.high);
  const autoPublishLow = Number(data.autoPublishLow ?? AUTO_PUBLISH_DEFAULTS.low);
  if (![autoPublishHigh, autoPublishLow].every((value) => Number.isInteger(value) && value >= 0 && value <= 100)) {
    return { ok: false, error: "直接套用 AI 評分的分數門檻要是 0 到 100 的整數" };
  }
  if (autoPublishLow >= autoPublishHigh) return { ok: false, error: "直接套用 AI 評分：低分門檻要小於高分門檻" };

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

  let applyTo: string[] | null = null;
  if (data.applyTo !== undefined && data.applyTo !== null) {
    const targets = data.applyTo;
    if (!Array.isArray(targets) || !targets.every((item) => typeof item === "string")) return { ok: false, error: "資料格式錯誤" };
    applyTo = [...new Set(targets as string[])];
    if (applyTo.length > ASSIGNMENT_LIMITS.applyTo) return { ok: false, error: `一次最多套用到 ${ASSIGNMENT_LIMITS.applyTo} 個班級` };
  }

  return { ok: true, value: { title, mode: data.mode, startsAt, endsAt, leaveGuard, leaveLimit, testWeight, codeHints, selfStudy, assistantModel, autoPublish, autoPublishHigh, autoPublishLow, sebOnly, sebConfigKey, problemIds, referenceConcepts, applyTo } };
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
  selfStudy: boolean;
  assistantModel: AssistantModelChoice | null;
  autoPublish: boolean;
  autoPublishHigh: number;
  autoPublishLow: number;
  sebOnly: boolean;
  sebConfigKey: string | null;
  /** Built-in reference materials kept for the assignment (knowledge point ids that have a material). */
  referenceConcepts: string[];
  state: AssignmentState;
  problems: { id: string; slug: string; title: string }[];
  /** Applied here from another class: that class and its teacher. Nobody here can edit it; the owner can remove it. */
  source: { courseName: string; ownerName: string } | null;
  /** Other classes this assignment is applied to. */
  appliedTo: { courseId: string; courseName: string }[];
}

/** Another class of the same language that an assignment can be applied to. */
export interface ApplyChoice {
  id: string;
  name: string;
  term: string | null;
  ownerName: string;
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

/** When an assignment opens: its start time, or when it was created if it has none (open from the start). */
function openedAt(assignment: { startsAt: Date | null; createdAt: Date }): number {
  return (assignment.startsAt ?? assignment.createdAt).getTime();
}

/** Newest first, by when each assignment opens; ties keep the newer one created first. */
export function newestFirst<T extends { startsAt: Date | null; createdAt: Date }>(assignments: T[]): T[] {
  return [...assignments].sort((a, b) => openedAt(b) - openedAt(a) || b.createdAt.getTime() - a.createdAt.getTime());
}

/** The course's assignments, newest first (the same order students see). */
export async function listAssignments(courseId: string, now: Date = new Date()): Promise<TeacherAssignment[]> {
  const assignments = await getDb().assignment.findMany({
    where: { courseId },
    select: {
      id: true,
      createdAt: true,
      title: true,
      mode: true,
      startsAt: true,
      endsAt: true,
      leaveGuard: true,
      leaveLimit: true,
      testWeight: true,
      codeHints: true,
      selfStudy: true,
      assistantModel: true,
      autoPublish: true,
      autoPublishHigh: true,
      autoPublishLow: true,
      sebOnly: true,
      sebConfigKey: true,
      referenceConcepts: true,
      course: { select: { languageId: true } },
      problems: { orderBy: { order: "asc" }, select: { problem: { select: { id: true, slug: true, title: true } } } },
      source: { select: { course: { select: { name: true, owner: { select: { name: true, email: true } } } } } },
      copies: { orderBy: { course: { name: "asc" } }, select: { course: { select: { id: true, name: true } } } },
    },
  });
  return newestFirst(assignments).map(({ course, source, copies, ...assignment }) => ({
    ...assignment,
    source: source ? { courseName: source.course.name, ownerName: source.course.owner.name ?? source.course.owner.email } : null,
    appliedTo: copies.map((copy) => ({ courseId: copy.course.id, courseName: copy.course.name })),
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

/**
 * Classes an assignment of this course can be applied to: every other course in the same language,
 * whoever teaches it (required courses often have many sections with different teachers).
 */
export async function listApplyChoices(courseId: string, languageId: string): Promise<ApplyChoice[]> {
  const courses = await getDb().course.findMany({
    where: { languageId, id: { not: courseId } },
    orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, term: true, owner: { select: { name: true, email: true } } },
  });
  return courses.map(({ owner, ...course }) => ({ ...course, ownerName: owner.name ?? owner.email }));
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
    selfStudy: input.selfStudy,
    assistantModel: input.assistantModel,
    autoPublish: input.autoPublish,
    autoPublishHigh: input.autoPublishHigh,
    autoPublishLow: input.autoPublishLow,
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
    const existing = assignmentId
      ? await tx.assignment.findFirst({ where: { id: assignmentId, courseId: course.id }, select: { id: true, sourceId: true, copies: { select: { courseId: true } } } })
      : null;
    if (assignmentId && !existing) return { ok: false, reason: "not_found" } as const;
    if (existing?.sourceId) return { ok: false, reason: "invalid", error: COPY_LOCKED } as const;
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

    // The other classes get the same assignment, kept in step with this one.
    const targets = input.applyTo ?? existing?.copies.map((copy) => copy.courseId) ?? [];
    const synced = await syncCopies(tx, { id: saved.id, course, data: settings(input, referenceConcepts), problemIds: input.problemIds, targets, teacherEmail });
    if (!synced.ok) throw new CopyConflict(synced.error);
    return { ok: true, id: saved.id } as const;
  }).catch((error: unknown) => {
    // A class that cannot take the copy undoes the whole save.
    if (error instanceof CopyConflict) return { ok: false, reason: "invalid", error: error.message } as const;
    throw error;
  });
}

/** Shown when someone tries to edit an assignment applied from another class. */
export const COPY_LOCKED = "這份作業由其他班級套用，內容與時間跟著原作業，不能在這裡編輯；可以把它移出本班。";

class CopyConflict extends Error {}

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["$transaction"]>[0]>[0];

/**
 * Makes the copies of an assignment match it: one per target class, with the same settings, times and
 * problems. Classes no longer listed lose their copy (students' attempts and grades stay, as when an
 * assignment is deleted).
 */
async function syncCopies(
  tx: Tx,
  source: { id: string; course: { id: string; languageId: string }; data: ReturnType<typeof settings>; problemIds: string[]; targets: string[]; teacherEmail: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const targets = source.targets.filter((id) => id !== source.course.id);
  const courses = targets.length > 0 ? await tx.course.findMany({ where: { id: { in: targets } }, select: { id: true, name: true, languageId: true } }) : [];
  if (courses.length !== targets.length || courses.some((target) => target.languageId !== source.course.languageId)) {
    return { ok: false, error: "只能套用到相同程式語言的其他班級" };
  }
  const removed = await tx.assignment.findMany({ where: { sourceId: source.id, courseId: { notIn: targets } }, select: { id: true, courseId: true } });
  for (const copy of removed) {
    await tx.assignment.delete({ where: { id: copy.id } });
    await logRoster(tx, { actorEmail: source.teacherEmail, action: "assignment_copy_removed", courseId: copy.courseId, detail: { assignmentId: copy.id, sourceId: source.id } });
  }
  for (const target of courses) {
    const copy = await tx.assignment.findUnique({ where: { sourceId_courseId: { sourceId: source.id, courseId: target.id } }, select: { id: true } });
    const taken = await tx.courseProblem.findMany({
      where: { courseId: target.id, problemId: { in: source.problemIds }, ...(copy ? { assignmentId: { not: copy.id } } : {}) },
      select: { problem: { select: { title: true } }, assignment: { select: { title: true } } },
    });
    if (taken.length > 0) {
      const names = taken.map((item) => `「${item.problem.title}」已在「${item.assignment.title}」`).join("、");
      return { ok: false, error: `「${target.name}」${names}，同一題在一門課只能放在一份作業，沒有套用` };
    }
    const saved = copy
      ? await tx.assignment.update({ where: { id: copy.id }, data: source.data, select: { id: true } })
      : await tx.assignment.create({ data: { courseId: target.id, sourceId: source.id, ...source.data }, select: { id: true } });
    await tx.courseProblem.deleteMany({ where: { assignmentId: saved.id, problemId: { notIn: source.problemIds } } });
    for (const [order, problemId] of source.problemIds.entries()) {
      await tx.courseProblem.upsert({
        where: { courseId_problemId: { courseId: target.id, problemId } },
        create: { courseId: target.id, problemId, assignmentId: saved.id, order },
        update: { order },
      });
    }
    await logRoster(tx, {
      actorEmail: source.teacherEmail,
      action: copy ? "assignment_copy_updated" : "assignment_applied",
      courseId: target.id,
      detail: { assignmentId: saved.id, sourceId: source.id, problemIds: source.problemIds },
    });
  }
  return { ok: true };
}

/**
 * Deletes an assignment; its problems leave the course, students' attempts and grades stay. Deleting
 * the original also takes it out of every class it was applied to; deleting a copy only removes it from this class.
 */
export async function deleteAssignment(courseId: string, assignmentId: string, teacherEmail: string): Promise<boolean> {
  const db = getDb();
  const assignment = await db.assignment.findFirst({ where: { id: assignmentId, courseId }, select: { sourceId: true, copies: { select: { id: true, courseId: true } } } });
  if (!assignment) return false;
  const { count } = await db.assignment.deleteMany({ where: { id: assignmentId, courseId } });
  if (count === 0) return false;
  await logRoster(db, { actorEmail: teacherEmail, action: assignment.sourceId ? "assignment_copy_removed" : "assignment_deleted", courseId, detail: { assignmentId, sourceId: assignment.sourceId } });
  for (const copy of assignment.copies) {
    await logRoster(db, { actorEmail: teacherEmail, action: "assignment_copy_removed", courseId: copy.courseId, detail: { assignmentId: copy.id, sourceId: assignmentId } });
  }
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

/**
 * Whether self-study is on for this problem: the homework assignment holding it decides (exams never). A review
 * problem (another attempt of the same course) follows the assignment of the problem it reviews.
 */
export async function selfStudyFor(courseId: string | null, problemId: string): Promise<boolean> {
  if (!courseId) return false;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { selfStudy: true, mode: true } } },
  });
  return Boolean(row && row.assignment.mode !== "EXAM" && row.assignment.selfStudy);
}

/** When the assignment holding this problem ends; null when it has no end time or the problem is not in the course. */
export async function assignmentEndsAt(courseId: string, problemId: string): Promise<Date | null> {
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { endsAt: true } } },
  });
  return row?.assignment.endsAt ?? null;
}
