import { courseFromRequest } from "@/lib/auth/teacher-api";
import { deleteMaterial } from "@/lib/courses/materials";

/** Removes a reference material from one of the teacher's own courses. */
export async function DELETE(_request: Request, context: RouteContext<"/api/teacher/courses/[id]/materials/[materialId]">) {
  const { id, materialId } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  return (await deleteMaterial(id, materialId)) ? Response.json({ ok: true }) : Response.json({ error: "找不到這份資料" }, { status: 404 });
}
