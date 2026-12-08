import { getDb } from "@/lib/db";
import type { AssignmentMode, AttemptStatus } from "@/lib/generated/prisma/enums";
import { assignmentState, type AssignmentState } from "./assignments";

// ---------------------------------------------------------------- student

export interface StudentProblem {
  slug: string;
  title: string;
  languageId: string;
  mode: AssignmentMode;
  attemptStatus: AttemptStatus | null;
  /** Only a published grade's total; null until the teacher publishes. */
  publishedTotal: number | null;
}

export interface StudentAssignment {
  id: string;
  title: string;
  mode: AssignmentMode;
  startsAt: string | null;
  endsAt: string | null;
  state: AssignmentState;
  /** How many problems; the problems themselves stay hidden until the start. */
  problemCount: number;
  problems: StudentProblem[];
  /** Shown open on the home page: the newest assignment that has started; the others start collapsed. */
  expanded: boolean;
}

export interface StudentCourse {
  courseId: string;
  courseName: string;
  term: string | null;
  /** The course language (config/languages id). */
  languageId: string;
  /** The teacher has published learning reports. */
  reportsPublished: boolean;
  /** Reference materials the teacher has added. */
  materialCount: number;
  studentNumber: string;
  name: string;
  assignments: StudentAssignment[];
}

/**
 * The student's courses (oldest joined first), each with its assignments (newest first) and this student's attempt on each problem.
 * With `courseId`, only that course is read (a course page does not need the others).
 */
export async function listStudentCourses(userId: string, now: Date = new Date(), courseId?: string): Promise<StudentCourse[]> {
  const entries = await getDb().rosterEntry.findMany({
    where: { userId, ...(courseId ? { courseId } : {}) },
    orderBy: { boundAt: "asc" },
    select: {
      studentNumber: true,
      name: true,
      course: {
        select: {
          id: true,
          name: true,
          term: true,
          languageId: true,
          reportsPublishedAt: true,
          _count: { select: { materials: true } },
          assignments: {
            select: {
              id: true,
              createdAt: true,
              title: true,
              mode: true,
              startsAt: true,
              endsAt: true,
              problems: {
                orderBy: { order: "asc" },
                select: {
                  problem: {
                    select: {
                      slug: true,
                      title: true,
                      languageId: true,
                      attempts: {
                        where: { userId, reviewOfId: null, ...(courseId ? { courseId } : {}) },
                        orderBy: { startedAt: "desc" },
                        select: {
                          courseId: true,
                          status: true,
                          grades: { where: { status: "PUBLISHED" }, orderBy: { version: "desc" }, take: 1, select: { total: true } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  return entries.map(({ course, studentNumber, name }) => ({
    courseId: course.id,
    courseName: course.name,
    term: course.term,
    languageId: course.languageId,
    reportsPublished: Boolean(course.reportsPublishedAt),
    materialCount: course._count.materials,
    studentNumber,
    name,
    assignments: markExpanded(newestFirst(course.assignments).map((assignment) => {
      const state = assignmentState(assignment, now);
      return {
        id: assignment.id,
        title: assignment.title,
        mode: assignment.mode,
        startsAt: assignment.startsAt?.toISOString() ?? null,
        endsAt: assignment.endsAt?.toISOString() ?? null,
        state,
        problemCount: assignment.problems.length,
        problems:
          state === "upcoming"
            ? []
            : assignment.problems.map(({ problem }) => {
                const attempt = problem.attempts.find((item) => item.courseId === course.id);
                return {
                  slug: problem.slug,
                  title: problem.title,
                  languageId: problem.languageId,
                  mode: assignment.mode,
                  attemptStatus: attempt?.status ?? null,
                  publishedTotal: attempt?.grades[0]?.total ?? null,
                };
              }),
        expanded: false,
      };
    })),
  }));
}

/** When an assignment opens: its start time, or when it was created if it has none (open from the start). */
function openedAt(assignment: { startsAt: Date | null; createdAt: Date }): number {
  return (assignment.startsAt ?? assignment.createdAt).getTime();
}

/** Newest first, by when each assignment opens; ties keep the newer one created first. */
export function newestFirst<T extends { startsAt: Date | null; createdAt: Date }>(assignments: T[]): T[] {
  return [...assignments].sort((a, b) => openedAt(b) - openedAt(a) || b.createdAt.getTime() - a.createdAt.getTime());
}

/** Expands the first (newest) assignment the student can already open; upcoming ones have nothing to show. */
export function markExpanded<T extends { state: AssignmentState; expanded: boolean }>(assignments: T[]): T[] {
  const index = assignments.findIndex((assignment) => assignment.state !== "upcoming");
  return assignments.map((assignment, i) => ({ ...assignment, expanded: i === index }));
}

export type StudentProblemAccess =
  | { ok: true; problemId: string; courseName: string; assignmentTitle: string; ended: boolean }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "not_started"; assignmentTitle: string; startsAt: Date }
  | { ok: false; reason: "ended"; assignmentTitle: string; endsAt: Date };

/**
 * The problem if the student is in the course, it is assigned there, and its assignment has started.
 * After the end time a student who never opened the problem cannot start it; one who did can still look
 * at their (finished) attempt and its grade.
 */
export async function findStudentCourseProblem(userId: string, courseId: string, slug: string, now: Date = new Date()): Promise<StudentProblemAccess> {
  const db = getDb();
  const [membership, assignment] = await Promise.all([
    db.rosterEntry.findUnique({ where: { courseId_userId: { courseId, userId } }, select: { course: { select: { name: true } } } }),
    db.courseProblem.findFirst({ where: { courseId, problem: { slug } }, select: { problemId: true, assignment: { select: { title: true, startsAt: true, endsAt: true } } } }),
  ]);
  if (!membership || !assignment) return { ok: false, reason: "not_found" };
  const { startsAt, endsAt, title } = assignment.assignment;
  if (startsAt && now < startsAt) return { ok: false, reason: "not_started", assignmentTitle: title, startsAt };
  if (endsAt && now >= endsAt) {
    const attempt = await db.attempt.findFirst({ where: { userId, courseId, problemId: assignment.problemId, reviewOfId: null }, select: { id: true } });
    if (!attempt) return { ok: false, reason: "ended", assignmentTitle: title, endsAt };
  }
  return { ok: true, problemId: assignment.problemId, courseName: membership.course.name, assignmentTitle: title, ended: endsAt !== null && now >= endsAt };
}
