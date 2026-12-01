import { getDb } from "@/lib/db";
import { NO_ANSWER_FEEDBACK } from "@/lib/exam/deadline";
import { LOCKED_FEEDBACK } from "@/lib/exam/repository";
import type { StoredGrade } from "./rubric";

/** What a student sees once a grade is published: levels, total and feedback. No evidence, flags or confidence. */
export interface PublishedGradeView {
  total: number;
  levels: { name: string; level: number }[];
  feedback: string;
  /** Exams only: points for hidden tests and for thinking. */
  exam?: { testScore: number; testWeight: number; thinkingScore: number; passed: number; totalTests: number };
}

export function toPublishedGradeView(stored: StoredGrade): PublishedGradeView {
  return {
    total: stored.total,
    levels: stored.dimensions.map((dimension) => ({ name: dimension.name, level: dimension.level })),
    feedback: stored.feedback_to_student,
    ...(stored.exam
      ? {
          exam: {
            testScore: stored.exam.testScore,
            testWeight: stored.exam.testWeight,
            thinkingScore: stored.exam.thinkingScore,
            passed: stored.exam.passed,
            totalTests: stored.exam.totalTests,
          },
        }
      : {}),
  };
}

/** The student's grade for an attempt, only if a teacher has published it. */
export async function getPublishedGrade(attemptId: string): Promise<PublishedGradeView | null> {
  const grade = await getDb().grade.findFirst({
    where: { attemptId, status: "PUBLISHED" },
    orderBy: { version: "desc" },
    select: { resultJson: true, total: true, auditLogs: { where: { action: { in: ["exam_locked", "exam_no_answer"] } }, select: { action: true }, take: 1 } },
  });
  if (!grade) return null;
  if (grade.resultJson) return toPublishedGradeView(grade.resultJson as unknown as StoredGrade);
  // A locked or unanswered exam attempt has a 0-point grade with no rubric levels.
  const automatic = grade.auditLogs[0]?.action;
  if (automatic) return { total: grade.total ?? 0, levels: [], feedback: automatic === "exam_locked" ? LOCKED_FEEDBACK : NO_ANSWER_FEEDBACK };
  return null;
}
