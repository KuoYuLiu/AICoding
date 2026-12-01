import { after } from "next/server";
import { gradeVersion } from "@/lib/ai/grader";
import { closeEndedExams, type EndedExamFilter } from "./deadline";

/**
 * For routes and pages: finishes exams whose time is up, then grades them with AI after the
 * response. Returns how many attempts were closed.
 */
export async function closeEndedExamsAndGrade(filter: EndedExamFilter): Promise<number> {
  const { closed, pending } = await closeEndedExams(filter);
  if (pending.length > 0) {
    after(async () => {
      for (const gradeId of pending) {
        try {
          await gradeVersion(gradeId);
        } catch (error) {
          console.error("grading failed", error instanceof Error ? error.message : error);
        }
      }
    });
  }
  return closed;
}
