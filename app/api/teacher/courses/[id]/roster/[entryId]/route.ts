import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { getTeacherCourse } from "@/lib/courses/repository";
import { changeRosterEntry } from "@/lib/roster/repository";

/** Unbind a student's Google account from a roster entry, or remove the entry. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/roster/[entryId]">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  if (body?.action !== "unbind" && body?.action !== "remove") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id, entryId } = await context.params;
  if (!(await getTeacherCourse(id, check.teacher.id))) return Response.json({ error: "找不到這門課" }, { status: 404 });
  const changed = await changeRosterEntry(id, entryId, body.action, check.teacher.email);
  return changed ? Response.json({ ok: true }) : Response.json({ error: "找不到這位學生" }, { status: 404 });
}
