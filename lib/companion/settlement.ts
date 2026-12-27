import { getDb } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { loadCourseLearning, type CourseLearningData } from "@/lib/concepts/report";
import { logRoster } from "@/lib/roster/repository";
import {
  canGrantLate,
  compareCandidates,
  examScore,
  ineligibleReason,
  mythicQuota,
  mythicXp,
  selectMythic,
  type ExamAttempt,
  type ExamScore,
  type Ineligible,
  type MythicCandidate,
  type MythicExam,
  type Quota,
} from "./mythic";
import { syncCompanions, type CompanionState } from "./repository";
import { MYTHIC, type CompanionStage, type SpeciesId } from "./species";

export const MAX_EXAM_WEIGHT = 10;

async function loadExams(courseId: string): Promise<MythicExam[]> {
  const rows = await getDb().assignment.findMany({
    where: { courseId, mode: "EXAM", problems: { some: {} } },
    orderBy: [{ startsAt: { sort: "asc", nulls: "first" } }, { createdAt: "asc" }],
    select: { id: true, title: true, mythicWeight: true, startsAt: true, endsAt: true, problems: { select: { problemId: true } } },
  });
  return rows.map((row) => ({ id: row.id, title: row.title, weight: row.mythicWeight, startsAt: row.startsAt, endsAt: row.endsAt, problemIds: row.problems.map((item) => item.problemId) }));
}

async function loadExamAttempts(courseId: string, exams: MythicExam[], userIds: string[]): Promise<Map<string, ExamAttempt[]>> {
  const problemIds = exams.flatMap((exam) => exam.problemIds);
  if (problemIds.length === 0 || userIds.length === 0) return new Map();
  const rows = await getDb().attempt.findMany({
    where: { courseId, reviewOfId: null, problemId: { in: problemIds }, userId: { in: userIds } },
    select: { userId: true, problemId: true, status: true, grades: { orderBy: { version: "desc" }, take: 1, select: { status: true, total: true } } },
  });
  const byUser = Map.groupBy(rows, (row) => row.userId);
  return new Map(
    [...byUser].map(([userId, list]) => [
      userId,
      list.map((row) => ({ problemId: row.problemId, status: row.status, published: row.grades[0]?.status === "PUBLISHED", total: row.grades[0]?.total ?? null })),
    ]),
  );
}

export interface StudentMythic {
  xp: number;
  /** Published exams light a mark by the student's own score; the others are still dark. */
  exams: { id: string; title: string; score: number | null }[];
  /** Classmates who chose to show their mythic companion (the student not included). */
  classmates: { studentName: string; companionName: string; species: SpeciesId }[];
}

/** What one student sees: only their own exams, and classmates who chose to be shown. Null when the course has no exam. */
export async function loadStudentMythic(userId: string, courseId: string, now = new Date()): Promise<StudentMythic | null> {
  const exams = (await loadExams(courseId)).filter((exam) => exam.weight > 0);
  if (exams.length === 0) return null;
  const db = getDb();
  const [attempts, shown] = await Promise.all([
    loadExamAttempts(courseId, exams, [userId]),
    db.companion.findMany({ where: { courseId, stage: MYTHIC, mythicPublic: true, userId: { not: userId } }, orderBy: { mythicAt: "asc" }, select: { userId: true, name: true, species: true } }),
  ]);
  const names = shown.length
    ? new Map((await db.rosterEntry.findMany({ where: { courseId, userId: { in: shown.map((item) => item.userId) } }, select: { userId: true, name: true } })).map((entry) => [entry.userId, entry.name]))
    : new Map<string | null, string>();
  const scores = exams.map((exam) => examScore(exam, attempts.get(userId) ?? [], now));
  return {
    xp: mythicXp(exams, scores),
    exams: exams.map((exam, index) => {
      const score = scores[index];
      return { id: exam.id, title: exam.title, score: score.state === "done" ? Math.round(score.score) : null };
    }),
    classmates: shown.flatMap((item) => {
      const studentName = names.get(item.userId);
      return studentName ? [{ studentName, companionName: item.name, species: item.species as SpeciesId }] : [];
    }),
  };
}

export interface MythicRow {
  entryId: string;
  studentNumber: string;
  name: string;
  companion: { id: string; name: string; species: SpeciesId; stage: CompanionStage; xp: number } | null;
  mythicXp: number;
  /** Per exam, in the order of `exams`; null while it is not over or not published. */
  scores: (number | null)[];
  masteredShare: number;
  completedShare: number;
  reason: Ineligible | null;
  /** Before the settlement: would be chosen now. After it: is mythic. */
  selected: boolean;
  /** After the settlement: corrected exam results now reach the lowest selected result. */
  canGrant: boolean;
}

export interface MythicOverview {
  exams: { id: string; title: string; weight: number; pending: number }[];
  plannedProblems: number | null;
  students: number;
  quota: Quota;
  /** Best first; students who are not eligible come last. */
  rows: MythicRow[];
  /** Why the teacher cannot settle yet; null when they can (or already did). */
  blocker: "no_exam" | "no_weight" | "pending_exam" | "nobody" | null;
  settlement: { createdAt: Date; actorEmail: string; students: number; cutoffXp: number } | null;
}

interface StoredResult {
  companionId: string;
  xp: number;
  eligible: boolean;
  selected: boolean;
}

function candidateOf(learning: CourseLearningData, companion: CompanionState, xp: number, locked: boolean): MythicCandidate {
  const homework = learning.problems.filter((problem) => problem.mode === "HOMEWORK");
  const student = learning.students.find((item) => item.userId === companion.userId);
  const completed = homework.filter((problem) => student?.attempts.some((attempt) => attempt.problemId === problem.id && attempt.status === "COMPLETED")).length;
  return {
    id: companion.id,
    xp,
    masteredShare: companion.covered > 0 ? companion.mastered / companion.covered : 0,
    completedShare: homework.length > 0 ? completed / homework.length : 0,
    stage: companion.stage,
    locked,
  };
}

/** The teacher's list for one class: everyone's exam experience, who is eligible, and who would be (or was) chosen. */
export async function loadMythicOverview(courseId: string, now = new Date()): Promise<MythicOverview | null> {
  const db = getDb();
  const [learning, exams, course] = await Promise.all([
    loadCourseLearning(courseId, { startedBy: now }),
    loadExams(courseId),
    db.course.findUnique({ where: { id: courseId }, select: { plannedProblems: true, mythicSettlement: true } }),
  ]);
  if (!learning || !course) return null;
  const bound = learning.students.filter((student) => student.userId);
  const [companions, attempts] = await Promise.all([
    syncCompanions(courseId, { learning, now }),
    loadExamAttempts(
      courseId,
      exams,
      bound.flatMap((student) => (student.userId ? [student.userId] : [])),
    ),
  ]);
  const quota = mythicQuota(bound.length);
  const settlement = course.mythicSettlement;
  const stored = new Map(((settlement?.resultJson ?? []) as unknown as StoredResult[]).map((item) => [item.companionId, item]));

  const pending = exams.map(() => 0);
  const candidates: MythicCandidate[] = [];
  const drafts = bound.map((student) => {
    const mine = attempts.get(student.userId ?? "") ?? [];
    const scores: ExamScore[] = exams.map((exam) => examScore(exam, mine, now, true));
    scores.forEach((score, index) => {
      if (score.state === "pending") pending[index] += 1;
    });
    const xp = mythicXp(exams, scores);
    const companion = companions.get(student.userId ?? "") ?? null;
    // An exam that counts for nothing does not keep a student out either.
    const locked = scores.some((score, index) => score.state === "done" && score.locked && exams[index].weight > 0);
    const candidate = companion ? candidateOf(learning, companion, xp, locked) : null;
    if (candidate) candidates.push(candidate);
    return { student, scores, xp, companion, candidate };
  });
  const chosen = new Set(settlement ? candidates.filter((item) => item.stage === MYTHIC).map((item) => item.id) : selectMythic(candidates, quota));

  const rows = drafts.map(({ student, scores, xp, companion, candidate }): MythicRow & { candidate: MythicCandidate | null } => ({
    candidate,
    entryId: student.entryId,
    studentNumber: student.studentNumber,
    name: student.name,
    companion: companion ? { id: companion.id, name: companion.name, species: companion.species, stage: companion.stage, xp: companion.xp } : null,
    mythicXp: xp,
    scores: scores.map((score) => (score.state === "done" ? Math.round(score.score) : null)),
    masteredShare: candidate?.masteredShare ?? 0,
    completedShare: candidate?.completedShare ?? 0,
    reason: ineligibleReason(candidate),
    selected: candidate !== null && chosen.has(candidate.id),
    canGrant: settlement !== null && candidate !== null && canGrantLate(candidate, { cutoffXp: settlement.cutoffXp, xpThen: stored.get(candidate.id)?.xp ?? 0 }),
  }));
  rows.sort((a, b) => {
    const rank = (row: (typeof rows)[number]) => (row.selected ? 0 : row.reason === null ? 1 : row.candidate ? 2 : 3);
    return rank(a) - rank(b) || (a.candidate && b.candidate ? compareCandidates(a.candidate, b.candidate) : 0) || a.studentNumber.localeCompare(b.studentNumber);
  });

  const counted = exams.map((exam, index) => ({ weight: exam.weight, pending: pending[index] })).filter((exam) => exam.weight > 0);
  const blocker = settlement ? null : exams.length === 0 ? "no_exam" : counted.length === 0 ? "no_weight" : counted.some((exam) => exam.pending > 0) ? "pending_exam" : chosen.size === 0 ? "nobody" : null;
  return {
    exams: exams.map((exam, index) => ({ id: exam.id, title: exam.title, weight: exam.weight, pending: pending[index] })),
    plannedProblems: course.plannedProblems,
    students: bound.length,
    quota,
    rows: rows.map((row): MythicRow => {
      const { candidate: _candidate, ...rest } = row;
      void _candidate;
      return rest;
    }),
    blocker,
    settlement: settlement ? { createdAt: settlement.createdAt, actorEmail: settlement.actorEmail, students: settlement.students, cutoffXp: settlement.cutoffXp } : null,
  };
}

export type SettleOutcome = { ok: true; selected: number } | { ok: false; reason: "not_found" | "settled" | "blocked" | "changed" };

/**
 * Settles the mythic stage for one class, once. `expected`: the companions the teacher saw as chosen; when the
 * list has changed since (a grade was corrected), nothing is settled and they look again.
 */
export async function settleMythic(courseId: string, actor: { email: string }, expected: readonly string[], now = new Date()): Promise<SettleOutcome> {
  const overview = await loadMythicOverview(courseId, now);
  if (!overview) return { ok: false, reason: "not_found" };
  if (overview.settlement) return { ok: false, reason: "settled" };
  if (overview.blocker) return { ok: false, reason: "blocked" };
  const chosen = overview.rows.filter((row) => row.selected && row.companion);
  const ids = chosen.flatMap((row) => (row.companion ? [row.companion.id] : []));
  if (ids.length !== new Set(expected).size || ids.some((id) => !expected.includes(id))) return { ok: false, reason: "changed" };
  const result: StoredResult[] = overview.rows.flatMap((row) => (row.companion ? [{ companionId: row.companion.id, xp: row.mythicXp, eligible: row.reason === null, selected: row.selected }] : []));
  try {
    await getDb().$transaction(async (tx) => {
      // One settlement per course (unique): a second click or a second teacher fails here.
      await tx.mythicSettlement.create({
        data: {
          courseId,
          actorEmail: actor.email,
          students: overview.students,
          quotaMin: overview.quota.min,
          quotaMax: overview.quota.max,
          cutoffXp: Math.min(...chosen.map((row) => row.mythicXp)),
          resultJson: result as unknown as Prisma.InputJsonValue,
          createdAt: now,
        },
      });
      await tx.companion.updateMany({ where: { id: { in: ids }, courseId }, data: { stage: MYTHIC, mythicAt: now } });
      await logRoster(tx, { actorEmail: actor.email, action: "mythic_settled", courseId, detail: { students: overview.students, selected: ids.length } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { ok: false, reason: "settled" };
    throw error;
  }
  return { ok: true, selected: ids.length };
}

/** Gives the mythic stage after the settlement to a student whose corrected exam results reach the lowest selected one. */
export async function grantMythicLate(courseId: string, actor: { email: string }, companionId: string, now = new Date()): Promise<boolean> {
  const overview = await loadMythicOverview(courseId, now);
  const row = overview?.rows.find((item) => item.companion?.id === companionId);
  if (!row?.canGrant) return false;
  return getDb().$transaction(async (tx) => {
    const { count } = await tx.companion.updateMany({ where: { id: companionId, courseId, stage: { lt: MYTHIC } }, data: { stage: MYTHIC, mythicAt: now } });
    if (count === 1) await logRoster(tx, { actorEmail: actor.email, action: "mythic_granted", courseId, studentNumber: row.studentNumber, detail: { xp: row.mythicXp } });
    return count === 1;
  });
}

export type SettingsOutcome = "ok" | "invalid" | "settled";

/** The teacher's settings: how many homework problems the term has, and how much each exam counts. Fixed once settled. */
export async function saveCompanionSettings(courseId: string, input: { plannedProblems: unknown; weights: unknown }): Promise<SettingsOutcome> {
  const planned = input.plannedProblems;
  if (planned !== null && (typeof planned !== "number" || !Number.isInteger(planned) || planned < 10 || planned > 80)) return "invalid";
  if (typeof input.weights !== "object" || input.weights === null) return "invalid";
  const weights = Object.entries(input.weights as Record<string, unknown>);
  if (weights.length > 100 || weights.some(([, weight]) => typeof weight !== "number" || !Number.isInteger(weight) || weight < 0 || weight > MAX_EXAM_WEIGHT)) return "invalid";
  return getDb().$transaction(async (tx) => {
    if (await tx.mythicSettlement.findUnique({ where: { courseId }, select: { id: true } })) return "settled";
    await tx.course.update({ where: { id: courseId }, data: { plannedProblems: planned } });
    for (const [id, weight] of weights) await tx.assignment.updateMany({ where: { id, courseId, mode: "EXAM" }, data: { mythicWeight: weight as number } });
    return "ok";
  });
}
