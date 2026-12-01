import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { deleteMaterial } from "@/lib/courses/materials";
import { getTeacherCourse } from "@/lib/courses/repository";

/** Removes a reference material from one of the teacher's own courses. */
export async function DELETE(_request: Request, context: RouteContext<"/api/teacher/courses/[id]/materials/[materialId]">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id, materialId } = await context.params;
  if (!(await getTeacherCourse(id, check.teacher.id))) return Response.json({ error: "找不到這門課" }, { status: 404 });
  return (await deleteMaterial(id, materialId)) ? Response.json({ ok: true }) : Response.json({ error: "找不到這份資料" }, { status: 404 });
}
