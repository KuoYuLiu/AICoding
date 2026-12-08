import { auth } from "@/auth";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { parseAutosavePayload } from "@/lib/attempts/edit-history";
import { saveAutosave } from "@/lib/attempts/repository";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { recordLeave } from "@/lib/exam/repository";


// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;
/** Saves the current code and the edit history recorded since the last save. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/autosave">) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  const payload = parseAutosavePayload(body);
  if (!payload) {
    return Response.json({ error: "資料格式錯誤或程式碼過長" }, { status: 400 });
  }

  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  const result = await saveAutosave(id, session.user.id, payload);
  if (!result.ok) {
    return result.reason === "closed"
      ? Response.json({ error: "這份作答已經結束，無法再修改" }, { status: 409 })
      : Response.json({ error: "找不到這份作答" }, { status: 404 });
  }
  // In an exam, text that likely did not come from typing counts against the limit like leaving the screen.
  if (result.flagged > 0) {
    const leave = await recordLeave(id, session.user.id, "paste");
    if (leave.ok) return Response.json({ savedAt: result.savedAt, leaveCount: leave.leaveCount, leaveLimit: leave.leaveLimit, locked: leave.locked });
  }
  return Response.json({ savedAt: result.savedAt });
}
