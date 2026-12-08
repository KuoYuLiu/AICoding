import { auth } from "@/auth";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { parseChatSuspect, recordChatSuspect } from "@/lib/attempts/repository";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { recordLeave } from "@/lib/exam/repository";

// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;

/**
 * The assistant's message box reports text that likely was not typed (pasted through an extension, or
 * "typed" by one). Saved for the teacher; in an exam it counts against the limit.
 */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/paste">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  const input = parseChatSuspect(await request.json().catch(() => null));
  if (!input) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  const outcome = await recordChatSuspect(id, session.user.id, input);
  if (outcome === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
  if (outcome === "closed") return Response.json({ error: "這份作答已經結束" }, { status: 409 });
  const leave = await recordLeave(id, session.user.id, "paste");
  if (leave.ok) return Response.json({ recorded: true, leaveCount: leave.leaveCount, leaveLimit: leave.leaveLimit, locked: leave.locked });
  return Response.json({ recorded: true });
}
