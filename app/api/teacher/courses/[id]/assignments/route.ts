import { after } from "next/server";
import { jsonWithSize } from "@/lib/progress/progress";
import { courseFromRequest } from "@/lib/auth/teacher-api";
import { listApplyChoices, listBankChoices, parseAssignmentInput, saveAssignment } from "@/lib/courses/assignments";
import { prepareTranslationsQuietly } from "@/lib/problems/translations";

// Translations for the class are written after the response.
export const maxDuration = 120;

/** Creates an assignment (homework or exam) in one of the teacher's own courses. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/assignments">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  const { course } = check;
  const input = parseAssignmentInput(await request.json().catch(() => null));
  if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
  const result = await saveAssignment(course, input.value, check.teacher.email);
  if (result.ok) after(() => prepareTranslationsQuietly(result.id));
  if (result.ok) return Response.json({ id: result.id }, { status: 201 });
  return result.reason === "invalid" ? Response.json({ error: result.error }, { status: 409 }) : Response.json({ error: "找不到這份作業" }, { status: 404 });
}

/** The bank problems in the course's language for the problem picker, and the classes the assignment can be applied to. */
export async function GET(_request: Request, context: RouteContext<"/api/teacher/courses/[id]/assignments">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  const [bank, applyChoices] = await Promise.all([listBankChoices(check.course.id, check.course.languageId), listApplyChoices(check.course.id, check.course.languageId)]);
  return jsonWithSize({ bank, applyChoices });
}
