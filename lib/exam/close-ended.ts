import { after } from "next/server";
import { gradeVersion } from "@/lib/ai/grader";
import { closeEndedAssignments, type EndedAttemptFilter } from "./deadline";

/**
 * For routes and pages: finishes homework and exams whose time is up, then grades them with AI after the
 * response. Returns how many attempts were closed.
 */
export async function closeEndedAssignmentsAndGrade(filter: EndedAttemptFilter): Promise<number> {
  const { closed, pending } = await closeEndedAssignments(filter);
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
