import { courseFromRequest } from "@/lib/auth/teacher-api";
import { setReportsPublished } from "@/lib/concepts/publish";

/** Publishes or withdraws the course's learning reports: { published: boolean }. Teachers and administrators only, not assistants. */
export async function PUT(request: Request, context: RouteContext<"/api/teacher/courses/[id]/reports">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "publish");
  if (!check.ok) return check.response;
  let published: unknown;
  try {
    published = ((await request.json()) as { published?: unknown }).published;
  } catch {
    published = undefined;
  }
  if (typeof published !== "boolean") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const ok = await setReportsPublished(id, check.teacher, published);
  if (!ok) return Response.json({ error: "找不到這門課" }, { status: 404 });
  return Response.json({ ok: true, published });
}
