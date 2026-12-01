import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { unlockAttempt } from "@/lib/exam/repository";

/** A teacher reopens an exam attempt that was locked for leaving the screen too often. */
export async function POST(_request: Request, context: RouteContext<"/api/teacher/attempts/[id]/unlock">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  const result = await unlockAttempt(id, check.teacher.id, check.teacher.email);
  if (result === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
  if (result === "not_locked") return Response.json({ error: "這份作答沒有被鎖定，或成績已公佈" }, { status: 409 });
  return Response.json({ ok: true });
}
