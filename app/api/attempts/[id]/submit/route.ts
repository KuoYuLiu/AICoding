import { handleRunRequest } from "@/lib/attempts/run-route";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";


// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;
/** Runs the code against the hidden test cases and returns verdicts only. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/submit">) {
  const { id } = await context.params;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  return handleRunRequest(request, id, "submit");
}
