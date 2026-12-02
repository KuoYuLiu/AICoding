import { after } from "next/server";
import { startGrading } from "@/lib/ai/grade-batch";
import { closeEndedAssignments, type EndedAttemptFilter } from "./deadline";

/**
 * For routes and pages: finishes homework and exams whose time is up, then grades them with AI after the
 * response. Returns how many attempts were closed.
 */
export async function closeEndedAssignmentsAndGrade(filter: EndedAttemptFilter): Promise<number> {
  const { closed, pending } = await closeEndedAssignments(filter);
  if (pending.length > 0) {
    // One batch for the whole class when a deadline closes many attempts at once.
    after(() => startGrading(pending));
  }
  return closed;
}
