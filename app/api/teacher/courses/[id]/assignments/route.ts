import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { parseAssignmentInput, saveAssignment } from "@/lib/courses/assignments";
import { getTeacherCourse } from "@/lib/courses/repository";

/** Creates an assignment (homework or exam) in one of the teacher's own courses. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/assignments">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  const course = await getTeacherCourse(id, check.teacher.id);
  if (!course) return Response.json({ error: "找不到這門課" }, { status: 404 });
  const input = parseAssignmentInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const result = await saveAssignment(course, input.value, check.teacher.email);
  if (result.ok) return Response.json({ id: result.id }, { status: 201 });
  return result.reason === "invalid" ? Response.json({ error: result.error }, { status: 409 }) : Response.json({ error: "找不到這份作業" }, { status: 404 });
}
