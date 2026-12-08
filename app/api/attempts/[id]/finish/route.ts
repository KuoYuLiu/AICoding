import { after } from "next/server";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { auth } from "@/auth";
import { startGrading } from "@/lib/ai/grade-batch";
import { finishAttempt } from "@/lib/attempts/finish";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";

// AI grading is queued (or, with batches off, runs) after the response, within this function's time budget.
export const maxDuration = 120;

/** Ends the attempt and starts AI grading in the background. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/finish">) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }
  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  const outcome = await finishAttempt(id, session.user.id);
  if (!outcome.ok) {
    return outcome.reason === "closed"
      ? Response.json({ error: "這份作答已經結束" }, { status: 409 })
      : Response.json({ error: "找不到這份作答" }, { status: 404 });
  }

  // Grading takes a while (a batch, usually within an hour); the student does not wait for it.
  // A failure leaves the grade pending for the teacher to retry.
  const gradeId = outcome.gradeId;
  if (gradeId) after(() => startGrading([gradeId]));
  return Response.json({ status: outcome.status });
}
