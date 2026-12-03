import { getDb } from "@/lib/db";
import { logRoster } from "@/lib/roster/repository";

/** Publishes (or withdraws) the course's learning reports to its students. The caller checks the publish permission. False when the course is missing. */
export async function setReportsPublished(courseId: string, teacher: { email: string }, published: boolean, now = new Date()): Promise<boolean> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const { count } = await tx.course.updateMany({ where: { id: courseId }, data: { reportsPublishedAt: published ? now : null } });
    if (count === 1) await logRoster(tx, { actorEmail: teacher.email, action: published ? "reports_published" : "reports_withdrawn", courseId });
    return count === 1;
  });
}

/** The roster entry of a student bound to the course, with whether reports are published. */
export async function findStudentCourse(userId: string, courseId: string) {
  return getDb().rosterEntry.findFirst({
    where: { userId, courseId },
    select: { id: true, studentNumber: true, name: true, course: { select: { id: true, name: true, term: true, reportsPublishedAt: true } } },
  });
}
