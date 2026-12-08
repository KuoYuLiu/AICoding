import { auth } from "@/auth";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { LEAVE_KINDS, recordLeave, type LeaveKind } from "@/lib/exam/repository";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";


// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;
/** The exam screen reports that the student left it (switched tab or window, or left full screen). */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/leave">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  if (!LEAVE_KINDS.includes(body?.kind as LeaveKind)) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  const outcome = await recordLeave(id, session.user.id, body?.kind as LeaveKind);
  if (!outcome.ok) {
    if (outcome.reason === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
    if (outcome.reason === "closed") return Response.json({ error: "這份作答已經結束", locked: true }, { status: 409 });
    return Response.json({ error: "這一題沒有限制離開作答畫面" }, { status: 400 });
  }
  return Response.json({ leaveCount: outcome.leaveCount, leaveLimit: outcome.leaveLimit, locked: outcome.locked });
}
