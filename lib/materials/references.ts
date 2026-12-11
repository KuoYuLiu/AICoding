import { getDb } from "@/lib/db";
import { materialIds, materialsFor, type BuiltinMaterial } from "./builtin";

/**
 * Which built-in materials an attempt's assignment points to (作業參考教材).
 * - In a course: the ones the teacher kept for the assignment (`Assignment.referenceConcepts`).
 * - A self-study review problem: the knowledge point it reviews.
 * - A teacher's preview outside any course: the problem's own knowledge points.
 */
export function referenceIdsFor(input: {
  languageId: string;
  courseId: string | null;
  problemConcepts: string[];
  reviewConceptId: string | null;
  /** The assignment holding the problem in the course; null when the problem is not in one. */
  assignment: { referenceConcepts: string[] } | null;
}): string[] {
  if (input.reviewConceptId) return materialIds(input.languageId, [input.reviewConceptId]);
  if (!input.courseId) return materialIds(input.languageId, input.problemConcepts);
  return materialIds(input.languageId, input.assignment?.referenceConcepts ?? []);
}

export async function loadAttemptReferences(attemptId: string): Promise<BuiltinMaterial[]> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: { courseId: true, problemId: true, reviewConceptId: true, problem: { select: { concepts: true, languageId: true } } },
  });
  if (!attempt) return [];
  const row =
    attempt.courseId && !attempt.reviewConceptId
      ? await db.courseProblem.findUnique({
          where: { courseId_problemId: { courseId: attempt.courseId, problemId: attempt.problemId } },
          select: { assignment: { select: { referenceConcepts: true } } },
        })
      : null;
  const ids = referenceIdsFor({
    languageId: attempt.problem.languageId,
    courseId: attempt.courseId,
    problemConcepts: attempt.problem.concepts,
    reviewConceptId: attempt.reviewConceptId,
    assignment: row?.assignment ?? null,
  });
  return materialsFor(attempt.problem.languageId, ids);
}

export interface AssignmentReferences {
  assignmentId: string;
  title: string;
  materials: BuiltinMaterial[];
}

/**
 * Reference materials of the course's assignments that have started, newest first, for the student's
 * course page. Assignments without references are left out.
 */
export async function listCourseReferences(courseId: string, now: Date = new Date()): Promise<AssignmentReferences[]> {
  const course = await getDb().course.findUnique({
    where: { id: courseId },
    select: {
      languageId: true,
      assignments: {
        where: { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        orderBy: [{ startsAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        select: { id: true, title: true, referenceConcepts: true },
      },
    },
  });
  if (!course) return [];
  return course.assignments
    .map((assignment) => ({ assignmentId: assignment.id, title: assignment.title, materials: materialsFor(course.languageId, assignment.referenceConcepts) }))
    .filter((item) => item.materials.length > 0);
}
