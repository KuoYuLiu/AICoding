import { getDb } from "@/lib/db";
import { countWaitingByCourse } from "@/lib/grading/review";

export interface CourseTabCounts {
  assignments: number;
  materials: number;
  staff: number;
  /** Finished attempts in the review tab (self-study review problems are listed under their original). */
  finished: number;
  /** Finished attempts still waiting for the teacher. */
  waiting: number;
}

/** The numbers on the course page's tab labels, counted without reading the tabs' data. */
export async function countCourseTabs(courseId: string): Promise<CourseTabCounts> {
  const db = getDb();
  const [assignments, materials, staff, finished, waiting] = await Promise.all([
    db.assignment.count({ where: { courseId } }),
    db.courseMaterial.count({ where: { courseId } }),
    db.courseStaff.count({ where: { courseId } }),
    db.attempt.count({ where: { courseId, status: { not: "IN_PROGRESS" }, reviewOfId: null } }),
    countWaitingByCourse([courseId]),
  ]);
  return { assignments, materials, staff, finished, waiting: waiting.get(courseId) ?? 0 };
}
