import { PERMISSION_ERRORS, staffFromRequest } from "@/lib/auth/teacher-api";
import { canTeach } from "@/lib/auth/roles";
import { unlockAttempt } from "@/lib/exam/repository";

/** The course's teacher reopens an exam attempt that was locked for leaving the screen too often. Assistants cannot. */
export async function POST(_request: Request, context: RouteContext<"/api/teacher/attempts/[id]/unlock">) {
  const check = await staffFromRequest();
  if (!check.ok) return check.response;
  if (!canTeach(check.teacher.role)) return Response.json({ error: PERMISSION_ERRORS.unlock }, { status: 403 });
  const { id } = await context.params;
  // Teachers unlock in their own courses (a course they assist on looks missing); administrators in any course.
  const result = await unlockAttempt(id, check.teacher.role === "ADMIN" ? null : check.teacher.id, check.teacher.email);
  if (result === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
  if (result === "not_locked") return Response.json({ error: "這份作答沒有被鎖定，或成績已公佈" }, { status: 409 });
  return Response.json({ ok: true });
}
