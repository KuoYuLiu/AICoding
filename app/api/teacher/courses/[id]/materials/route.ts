import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { addMaterial, parseMaterialInput } from "@/lib/courses/materials";
import { getTeacherCourse } from "@/lib/courses/repository";

/** Adds a reference material (a note or a link) to one of the teacher's own courses. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/materials">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  if (!(await getTeacherCourse(id, check.teacher.id))) return Response.json({ error: "找不到這門課" }, { status: 404 });
  const input = parseMaterialInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const result = await addMaterial(id, input.value);
  return result.ok ? Response.json({ id: result.id }) : Response.json({ error: result.error }, { status: 400 });
}
