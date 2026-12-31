import { getDb } from "@/lib/db";
import { selfStudyFor } from "@/lib/courses/assignments";
import { relatedConceptIds } from "@/lib/self-study/teaching";
import { materialIds, materialsFor } from "./builtin";
import type { TranslatableMaterial } from "./localized";
import { withTranslations } from "./translated";

/**
 * Which built-in materials an attempt's assignment points to (作業參考教材).
 * - In a course: the ones the teacher kept for the assignment (`Assignment.referenceConcepts`).
 * - A self-study review problem: the knowledge point it reviews.
 * - A teacher's preview outside any course: the problem's own knowledge points.
 * - Self-study homework also gets the problem's knowledge points and their direct prerequisites, so
 *   the assistant can hand the student the note of whatever it teaches.
 */
export function referenceIdsFor(input: {
  languageId: string;
  courseId: string | null;
  problemConcepts: string[];
  reviewConceptId: string | null;
  /** The assignment holding the problem in the course; null when the problem is not in one. */
  assignment: { referenceConcepts: string[]; mode?: "HOMEWORK" | "EXAM" } | null;
  /** The assignment has self-study on. */
  selfStudy?: boolean;
}): string[] {
  if (input.reviewConceptId) return materialIds(input.languageId, [input.reviewConceptId]);
  if (!input.courseId) return materialIds(input.languageId, input.problemConcepts);
  const assigned = input.assignment?.referenceConcepts ?? [];
  const teaching = input.selfStudy && input.assignment && input.assignment.mode !== "EXAM" ? relatedConceptIds(input.languageId, input.problemConcepts) : [];
  return materialIds(input.languageId, [...assigned, ...teaching]);
}

export async function loadAttemptReferences(attemptId: string): Promise<TranslatableMaterial[]> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: {
      courseId: true,
      problemId: true,
      reviewConceptId: true,
      problem: { select: { concepts: true, languageId: true } },
    },
  });
  if (!attempt) return [];
  const row =
    attempt.courseId && !attempt.reviewConceptId
      ? await db.courseProblem.findUnique({
          where: { courseId_problemId: { courseId: attempt.courseId, problemId: attempt.problemId } },
          select: { assignment: { select: { referenceConcepts: true, mode: true } } },
        })
      : null;
  const ids = referenceIdsFor({
    languageId: attempt.problem.languageId,
    courseId: attempt.courseId,
    problemConcepts: attempt.problem.concepts,
    reviewConceptId: attempt.reviewConceptId,
    assignment: row?.assignment ?? null,
    selfStudy: await selfStudyFor(attempt.courseId, attempt.problemId),
  });
  return withTranslations(attempt.problem.languageId, materialsFor(attempt.problem.languageId, ids));
}

export interface AssignmentReferences {
  assignmentId: string;
  title: string;
  materials: TranslatableMaterial[];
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
    .map((assignment) => ({ assignmentId: assignment.id, title: assignment.title, materials: withTranslations(course.languageId, materialsFor(course.languageId, assignment.referenceConcepts)) }))
    .filter((item) => item.materials.length > 0);
}
