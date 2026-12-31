import { after } from "next/server";
import { courseFromRequest } from "@/lib/auth/teacher-api";
import { deleteAssignment, parseAssignmentInput, saveAssignment } from "@/lib/courses/assignments";
import { prepareTranslationsQuietly } from "@/lib/problems/translations";

// Translations for the class are written after the response.
export const maxDuration = 120;

type Context = RouteContext<"/api/teacher/courses/[id]/assignments/[assignmentId]">;

const NOT_FOUND = () => Response.json({ error: "找不到這份作業" }, { status: 404 });

/** Replaces an assignment's name, type, times and problems. */
export async function PUT(request: Request, context: Context) {
  const { id, assignmentId } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  const { course } = check;
  const input = parseAssignmentInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const result = await saveAssignment(course, input.value, check.teacher.email, assignmentId);
  if (result.ok) after(() => prepareTranslationsQuietly(result.id));
  if (result.ok) return Response.json({ id: result.id });
  return result.reason === "invalid" ? Response.json({ error: result.error }, { status: 409 }) : NOT_FOUND();
}

/** Deletes an assignment; its problems leave the course, students' attempts and grades stay. */
export async function DELETE(_request: Request, context: Context) {
  const { id, assignmentId } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  return (await deleteAssignment(id, assignmentId, check.teacher.email)) ? Response.json({ ok: true }) : NOT_FOUND();
}
