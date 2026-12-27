import { getDb } from "@/lib/db";
import { placementEvidence } from "@/lib/placement/evidence";
import { loadPlacements, type PlacementRecord } from "@/lib/placement/repository";
import type { StoredGrade } from "@/lib/grading/rubric";
import { getConceptCatalog, orderConceptIds, type Concept } from "./catalog";
import type { ConceptSignalName } from "./diagnosis";
import { computeMastery, levelOf, suggestReview, type AttemptEvidence, type AttemptOutcome, type ConceptMastery, type MasteryLevel } from "./mastery";

/** Who reads a report: teachers see every grade version's latest; students only published grades. */
export type ReportAudience = "teacher" | "student";

export interface AttemptRecord {
  id: string;
  problemId: string;
  title: string;
  mode: "HOMEWORK" | "EXAM";
  status: AttemptOutcome;
  startedAt: Date;
  finishedAt: Date | null;
  /** Student messages to the assistant. */
  turns: number;
  runCount: number;
  submitCount: number;
  lastSubmit: { passed: number; total: number } | null;
  observations: { conceptId: string; signal: ConceptSignalName; evidence: string; createdAt: Date }[];
  /** The latest grade version, with its status; null before grading. */
  grade: { status: string; total: number | null; levels: { name: string; level: number }[] } | null;
}

export interface CourseProblemInfo {
  id: string;
  slug: string;
  title: string;
  mode: "HOMEWORK" | "EXAM";
  concepts: string[];
}

export interface StudentRecord {
  entryId: string;
  /** The account bound to the entry; server-side only (never copied into a report). */
  userId?: string | null;
  studentNumber: string;
  name: string;
  bound: boolean;
  attempts: AttemptRecord[];
  /** The student's placement test in the course language (finished or skipped); null when not taken. */
  placement?: PlacementRecord | null;
}

export interface CourseLearningData {
  course: { id: string; name: string; term: string | null; languageId: string; reportsPublishedAt: Date | null };
  catalog: Concept[];
  problems: CourseProblemInfo[];
  students: StudentRecord[];
}

/** Everything the learning map and reports need for one course (callers check access first). Pass `userId` to load a single student. */
/**
 * Everything the learning map and reports need for one course. `userId` narrows the roster to one student;
 * `startedBy` leaves out problems whose assignment has not started then, so a student's own map never
 * hints at what an upcoming assignment covers.
 */
export async function loadCourseLearning(courseId: string, scope: { userId?: string; startedBy?: Date } = {}): Promise<CourseLearningData | null> {
  const db = getDb();
  const course = await db.course.findFirst({
    where: { id: courseId },
    select: {
      id: true,
      name: true,
      term: true,
      languageId: true,
      reportsPublishedAt: true,
      problems: {
        where: scope.startedBy ? { assignment: { OR: [{ startsAt: null }, { startsAt: { lte: scope.startedBy } }] } } : {},
        orderBy: [{ assignment: { createdAt: "asc" } }, { order: "asc" }],
        select: { assignment: { select: { mode: true } }, problem: { select: { id: true, slug: true, title: true, concepts: true } } },
      },
      roster: {
        where: scope.userId ? { userId: scope.userId } : {},
        orderBy: { studentNumber: "asc" },
        select: { id: true, studentNumber: true, name: true, userId: true },
      },
    },
  });
  if (!course) return null;
  const userIds = course.roster.flatMap((entry) => (entry.userId ? [entry.userId] : []));
  const attempts = userIds.length
    ? await db.attempt.findMany({
        where: { courseId, userId: { in: userIds } },
        orderBy: { startedAt: "asc" },
        select: {
          id: true,
          userId: true,
          problemId: true,
          status: true,
          startedAt: true,
          finishedAt: true,
          problem: { select: { title: true, concepts: true } },
          observations: { orderBy: { createdAt: "asc" }, select: { conceptId: true, signal: true, evidence: true, createdAt: true } },
          runs: { orderBy: { createdAt: "asc" }, select: { kind: true, passedCount: true, totalCount: true } },
          _count: { select: { messages: { where: { role: "STUDENT" } } } },
          grades: { orderBy: { version: "desc" }, take: 1, select: { status: true, total: true, resultJson: true } },
        },
      })
    : [];

  const placements = await loadPlacements(userIds, course.languageId);
  const modes = new Map(course.problems.map((item) => [item.problem.id, item.assignment.mode]));
  const problems: CourseProblemInfo[] = course.problems.map((item) => ({ ...item.problem, mode: item.assignment.mode, concepts: orderConceptIds(course.languageId, item.problem.concepts) }));
  const records = new Map<string, AttemptRecord[]>();
  for (const attempt of attempts) {
    const submits = attempt.runs.filter((run) => run.kind === "submit");
    const last = submits.at(-1);
    const grade = attempt.grades[0];
    const stored = grade?.resultJson as unknown as StoredGrade | null | undefined;
    const record: AttemptRecord = {
      id: attempt.id,
      problemId: attempt.problemId,
      title: attempt.problem.title,
      mode: modes.get(attempt.problemId) ?? "HOMEWORK",
      status: attempt.status,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
      turns: attempt._count.messages,
      runCount: attempt.runs.length - submits.length,
      submitCount: submits.length,
      lastSubmit: last ? { passed: last.passedCount, total: last.totalCount } : null,
      observations: attempt.observations,
      grade: grade ? { status: grade.status, total: grade.total, levels: stored?.dimensions?.map((item) => ({ name: item.name, level: item.level })) ?? [] } : null,
    };
    const list = records.get(attempt.userId) ?? [];
    list.push(record);
    records.set(attempt.userId, list);
  }

  return {
    course: { id: course.id, name: course.name, term: course.term, languageId: course.languageId, reportsPublishedAt: course.reportsPublishedAt },
    catalog: getConceptCatalog(course.languageId),
    problems,
    students: course.roster.map((entry) => ({
      entryId: entry.id,
      userId: entry.userId,
      studentNumber: entry.studentNumber,
      name: entry.name,
      bound: entry.userId !== null,
      attempts: entry.userId ? (records.get(entry.userId) ?? []) : [],
      placement: entry.userId ? (placements.get(entry.userId) ?? null) : null,
    })),
  };
}

// ---------------------------------------------------------------- building

/** Concepts the course touches: every assigned problem's plus any the assistant noted, in catalog order. */
export function coveredConcepts(data: Pick<CourseLearningData, "course" | "problems" | "students">): string[] {
  const ids = new Set(data.problems.flatMap((problem) => problem.concepts));
  for (const student of data.students) for (const attempt of student.attempts) for (const item of attempt.observations) ids.add(item.conceptId);
  return orderConceptIds(data.course.languageId, ids);
}

function conceptsOfProblem(data: Pick<CourseLearningData, "problems">, problemId: string): string[] {
  return data.problems.find((problem) => problem.id === problemId)?.concepts ?? [];
}

export function toEvidence(data: Pick<CourseLearningData, "problems">, attempt: AttemptRecord): AttemptEvidence {
  return {
    attemptId: attempt.id,
    startedAt: attempt.startedAt,
    mode: attempt.mode,
    status: attempt.status,
    concepts: conceptsOfProblem(data, attempt.problemId),
    observations: attempt.mode === "HOMEWORK" ? attempt.observations : [],
    submitShare: attempt.lastSubmit && attempt.lastSubmit.total > 0 ? attempt.lastSubmit.passed / attempt.lastSubmit.total : null,
  };
}

export function studentMastery(data: CourseLearningData, student: StudentRecord, conceptIds = coveredConcepts(data)): ConceptMastery[] {
  const start = placementEvidence(student.placement);
  return computeMastery(conceptIds, [...(start ? [start] : []), ...student.attempts.map((attempt) => toEvidence(data, attempt))]);
}

export interface ClassConceptSummary {
  conceptId: string;
  /** Assigned problems that use the concept. */
  problems: string[];
  /** Mean score of students who practiced it; null if nobody has. */
  average: number | null;
  level: MasteryLevel;
  counts: Record<MasteryLevel, number>;
}

export interface ClassMap {
  concepts: string[];
  summaries: ClassConceptSummary[];
  rows: { student: StudentRecord; mastery: Map<string, ConceptMastery> }[];
}

export function buildClassMap(data: CourseLearningData): ClassMap {
  const concepts = coveredConcepts(data);
  const rows = data.students.map((student) => ({
    student,
    mastery: new Map(studentMastery(data, student, concepts).map((item) => [item.conceptId, item])),
  }));
  const summaries = concepts.map((conceptId) => {
    const counts: Record<MasteryLevel, number> = { UNPRACTICED: 0, NEEDS_WORK: 0, DEVELOPING: 0, MASTERED: 0 };
    const scores: number[] = [];
    for (const row of rows) {
      const item = row.mastery.get(conceptId);
      counts[item?.level ?? "UNPRACTICED"] += 1;
      if (item?.score !== null && item?.score !== undefined) scores.push(item.score);
    }
    const average = scores.length ? Math.round((scores.reduce((sum, value) => sum + value, 0) / scores.length) * 100) / 100 : null;
    return {
      conceptId,
      problems: data.problems.filter((problem) => problem.concepts.includes(conceptId)).map((problem) => problem.title),
      average,
      level: levelOf(average),
      counts,
    };
  });
  return { concepts, summaries, rows };
}

export interface ReportTimelineItem {
  attemptId: string;
  title: string;
  mode: "HOMEWORK" | "EXAM";
  status: AttemptOutcome;
  startedAt: Date;
  finishedAt: Date | null;
  turns: number;
  runCount: number;
  submitCount: number;
  lastSubmit: { passed: number; total: number } | null;
  /** Shown only when the audience may see it. */
  grade: { total: number | null; levels: { name: string; level: number }[]; status: string } | null;
  /** Per concept in this attempt: how it went. */
  concepts: { conceptId: string; trace: "struggled" | "reinforced" | "understood" | "practiced" }[];
}

export interface StudentReport {
  student: Pick<StudentRecord, "entryId" | "studentNumber" | "name">;
  concepts: string[];
  mastery: ConceptMastery[];
  suggestions: { conceptId: string; becauseOf?: string }[];
  /** The assistant's latest notes per concept, newest first (at most 3 each). */
  notes: Map<string, { signal: ConceptSignalName; evidence: string; title: string; at: Date }[]>;
  timeline: ReportTimelineItem[];
  /** The placement test in the course language, if taken or skipped. */
  placement: PlacementRecord | null;
}

export interface StudentProgress {
  concepts: string[];
  mastery: ConceptMastery[];
  suggestions: { conceptId: string; becauseOf?: string }[];
}

/**
 * What a student always sees on their course page: mastery per covered concept and what to review.
 * No grades and none of the assistant's notes; those stay in the report the teacher publishes.
 */
export function buildStudentProgress(data: CourseLearningData, student: StudentRecord): StudentProgress {
  const concepts = coveredConcepts(data);
  const mastery = studentMastery(data, student, concepts);
  const prerequisites = new Map(data.catalog.map((concept) => [concept.id, concept.prerequisites]));
  return { concepts, mastery, suggestions: suggestReview(mastery, prerequisites) };
}

export function buildStudentReport(data: CourseLearningData, student: StudentRecord, audience: ReportAudience): StudentReport {
  const { concepts, mastery, suggestions } = buildStudentProgress(data, student);
  const notes = new Map<string, { signal: ConceptSignalName; evidence: string; title: string; at: Date }[]>();
  for (const attempt of [...student.attempts].reverse()) {
    if (attempt.mode !== "HOMEWORK") continue;
    for (const item of [...attempt.observations].reverse()) {
      const list = notes.get(item.conceptId) ?? [];
      if (list.length < 3) list.push({ signal: item.signal, evidence: item.evidence, title: attempt.title, at: item.createdAt });
      notes.set(item.conceptId, list);
    }
  }
  const timeline = student.attempts.map((attempt): ReportTimelineItem => {
    const visible = attempt.grade && (audience === "teacher" ? attempt.grade.status !== "PENDING" : attempt.grade.status === "PUBLISHED");
    const tagged = conceptsOfProblem(data, attempt.problemId);
    const ids = orderConceptIds(data.course.languageId, [...tagged, ...(attempt.mode === "HOMEWORK" ? attempt.observations.map((item) => item.conceptId) : [])]);
    return {
      attemptId: attempt.id,
      title: attempt.title,
      mode: attempt.mode,
      status: attempt.status,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
      turns: attempt.turns,
      runCount: attempt.runCount,
      submitCount: attempt.submitCount,
      lastSubmit: attempt.lastSubmit,
      grade: visible && attempt.grade ? attempt.grade : null,
      concepts: ids.map((conceptId) => {
        const signals = attempt.mode === "HOMEWORK" ? attempt.observations.filter((item) => item.conceptId === conceptId) : [];
        if (signals.length === 0) return { conceptId, trace: "practiced" as const };
        const struggled = signals.some((item) => item.signal === "STRUGGLING");
        if (!struggled) return { conceptId, trace: "understood" as const };
        return { conceptId, trace: signals.at(-1)?.signal === "UNDERSTOOD" ? ("reinforced" as const) : ("struggled" as const) };
      }),
    };
  });
  return {
    student: { entryId: student.entryId, studentNumber: student.studentNumber, name: student.name },
    concepts,
    mastery,
    suggestions,
    notes,
    timeline,
    placement: student.placement ?? null,
  };
}
