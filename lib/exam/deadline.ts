import { finishAttempt } from "@/lib/attempts/finish";
import { closeOpenReviews } from "@/lib/self-study/reviews";
import { getDb } from "@/lib/db";
import { isUntouched } from "@/lib/problems/starter-code";

export const NO_ANSWER_FEEDBACK = "截止時沒有作答（沒有程式碼也沒有提交），本題以 0 分計。";

/** Which open attempts to check; omit all to check every course. */
export interface EndedAttemptFilter {
  attemptId?: string;
  courseIds?: string[];
  userId?: string;
}

/**
 * Finishes open attempts of assignments (homework or exam) whose end time has passed. An attempt with no code of
 * the student's own (empty, or only the problem's starter code) and no submission gets a confirmed 0 points; the rest are finished as the student left them and get a
 * pending grade. Returns how many closed and the pending grade ids, so the caller can start AI grading.
 */
export async function closeEndedAssignments(filter: EndedAttemptFilter, now: Date = new Date()): Promise<{ closed: number; pending: string[] }> {
  const db = getDb();
  if (filter.attemptId) {
    // A self-study review problem ends with the assigned problem it belongs to.
    const target = await db.attempt.findUnique({ where: { id: filter.attemptId }, select: { reviewOfId: true } });
    if (target?.reviewOfId) filter = { ...filter, attemptId: target.reviewOfId };
  }
  const rows = await db.courseProblem.findMany({
    where: { assignment: { endsAt: { lte: now } }, ...(filter.courseIds ? { courseId: { in: filter.courseIds } } : {}) },
    select: { courseId: true, problemId: true, assignment: { select: { endsAt: true } } },
  });
  const ended = rows.map((row) => ({ courseId: row.courseId, problemId: row.problemId, endsAt: row.assignment.endsAt }));
  if (ended.length === 0) return { closed: 0, pending: [] };
  const attempts = await db.attempt.findMany({
    where: {
      status: "IN_PROGRESS",
      reviewOfId: null,
      ...(filter.attemptId ? { id: filter.attemptId } : {}),
      ...(filter.userId ? { userId: filter.userId } : {}),
      OR: ended.map(({ courseId, problemId }) => ({ courseId, problemId })),
    },
    select: { id: true, courseId: true, problemId: true, code: true, starterCode: true, _count: { select: { runs: { where: { kind: "submit" } } } } },
  });

  const pending: string[] = [];
  let closed = 0;
  for (const attempt of attempts) {
    const endsAt = ended.find((item) => item.courseId === attempt.courseId && item.problemId === attempt.problemId)?.endsAt ?? now;
    if (isUntouched(attempt.code, attempt.starterCode) && attempt._count.runs === 0) {
      await db.$transaction(async (tx) => {
        const updated = await tx.attempt.updateMany({ where: { id: attempt.id, status: "IN_PROGRESS" }, data: { status: "INCOMPLETE", finishedAt: endsAt } });
        if (updated.count === 0) return;
        await closeOpenReviews(tx, attempt.id, endsAt);
        await tx.examEvent.create({ data: { attemptId: attempt.id, kind: "time_up", createdAt: endsAt } });
        const previous = await tx.grade.findFirst({ where: { attemptId: attempt.id }, orderBy: { version: "desc" }, select: { version: true } });
        const grade = await tx.grade.create({
          data: { attemptId: attempt.id, version: (previous?.version ?? 0) + 1, status: "TEACHER_CONFIRMED", total: 0 },
          select: { id: true },
        });
        await tx.gradeAuditLog.create({ data: { gradeId: grade.id, actorEmail: "system", action: "exam_no_answer", detailJson: {} } });
      });
      closed++;
      continue;
    }
    const outcome = await finishAttempt(attempt.id, null, endsAt);
    if (!outcome.ok) continue;
    await db.examEvent.create({ data: { attemptId: attempt.id, kind: "time_up", createdAt: endsAt } });
    if (outcome.gradeId) pending.push(outcome.gradeId);
    closed++;
  }
  return { closed, pending };
}
