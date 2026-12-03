import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { setReportsPublished } from "@/lib/concepts/publish";

/** Publishes or withdraws the course's learning reports: { published: boolean }. */
export async function PUT(request: Request, context: RouteContext<"/api/teacher/courses/[id]/reports">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  let published: unknown;
  try {
    published = ((await request.json()) as { published?: unknown }).published;
  } catch {
    published = undefined;
  }
  if (typeof published !== "boolean") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  const ok = await setReportsPublished(id, check.teacher, published);
  if (!ok) return Response.json({ error: "找不到這門課" }, { status: 404 });
  return Response.json({ ok: true, published });
}
