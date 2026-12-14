import { handleRunRequest } from "@/lib/attempts/run-route";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";


// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;
/** Runs the code once with the input the student typed (the terminal tab); nothing is compared. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/terminal">) {
  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  return handleRunRequest(request, id, "terminal");
}
