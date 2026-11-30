import { auth } from "@/auth";
import { changeRosterEntry } from "@/lib/roster/repository";

/** Unbind a student's Google account from a roster entry, or remove the entry. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/roster/[id]">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  if (session.user.role !== "TEACHER") return Response.json({ error: "只有老師可以管理名單" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  if (body?.action !== "unbind" && body?.action !== "remove") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  const changed = await changeRosterEntry(id, body.action, session.user.email);
  return changed ? Response.json({ ok: true }) : Response.json({ error: "找不到這位學生" }, { status: 404 });
}
