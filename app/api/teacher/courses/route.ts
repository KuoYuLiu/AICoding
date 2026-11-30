import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { createCourse, parseCourseInput } from "@/lib/courses/repository";

/** A teacher opens a new course. */
export async function POST(request: Request) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const input = parseCourseInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const id = await createCourse(check.teacher, input.value);
  return Response.json({ id }, { status: 201 });
}
