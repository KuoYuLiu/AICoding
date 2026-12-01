import { auth } from "@/auth";
import { LEAVE_KINDS, recordLeave, type LeaveKind } from "@/lib/exam/repository";

/** The exam screen reports that the student left it (switched tab or window, or left full screen). */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/leave">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  if (!LEAVE_KINDS.includes(body?.kind as LeaveKind)) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  const outcome = await recordLeave(id, session.user.id, body?.kind as LeaveKind);
  if (!outcome.ok) {
    if (outcome.reason === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
    if (outcome.reason === "closed") return Response.json({ error: "這份作答已經結束", locked: true }, { status: 409 });
    return Response.json({ error: "這一題不是考試" }, { status: 400 });
  }
  return Response.json({ leaveCount: outcome.leaveCount, leaveLimit: outcome.leaveLimit, locked: outcome.locked });
}
