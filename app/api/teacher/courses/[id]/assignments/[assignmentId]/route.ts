import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { deleteAssignment, parseAssignmentInput, saveAssignment } from "@/lib/courses/assignments";
import { getTeacherCourse } from "@/lib/courses/repository";

type Context = RouteContext<"/api/teacher/courses/[id]/assignments/[assignmentId]">;

const COURSE_NOT_FOUND = () => Response.json({ error: "找不到這門課" }, { status: 404 });
const NOT_FOUND = () => Response.json({ error: "找不到這份作業" }, { status: 404 });

/** Replaces an assignment's name, type, times and problems. */
export async function PUT(request: Request, context: Context) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id, assignmentId } = await context.params;
  const course = await getTeacherCourse(id, check.teacher.id);
  if (!course) return COURSE_NOT_FOUND();
  const input = parseAssignmentInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const result = await saveAssignment(course, input.value, check.teacher.email, assignmentId);
  if (result.ok) return Response.json({ id: result.id });
  return result.reason === "invalid" ? Response.json({ error: result.error }, { status: 409 }) : NOT_FOUND();
}

/** Deletes an assignment; its problems leave the course, students' attempts and grades stay. */
export async function DELETE(_request: Request, context: Context) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id, assignmentId } = await context.params;
  if (!(await getTeacherCourse(id, check.teacher.id))) return COURSE_NOT_FOUND();
  return (await deleteAssignment(id, assignmentId, check.teacher.email)) ? Response.json({ ok: true }) : NOT_FOUND();
}
