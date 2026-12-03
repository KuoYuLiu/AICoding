import { addCourseStaff, removeCourseStaff } from "@/lib/accounts/course-staff";
import { isEmail } from "@/lib/accounts/parse";
import { courseFromRequest } from "@/lib/auth/teacher-api";

const ADD_ERRORS = {
  no_account: "找不到這個教師或助教帳號，請先請系統管理者在「帳號管理」建立",
  owner: "開課老師本來就能管理這門課",
  already: "這位已經是這門課的助教",
} as const;

/** The course's teacher adds an assistant by email or removes one. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/staff">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (body?.action === "add" && typeof body.email === "string" && isEmail(body.email.trim().toLowerCase())) {
    const outcome = await addCourseStaff(id, body.email, check.teacher);
    return outcome === "ok" ? Response.json({ ok: true }) : Response.json({ error: ADD_ERRORS[outcome] }, { status: outcome === "no_account" ? 404 : 409 });
  }
  if (body?.action === "remove" && typeof body.userId === "string") {
    return (await removeCourseStaff(id, body.userId, check.teacher)) ? Response.json({ ok: true }) : Response.json({ error: "這位不是這門課的助教" }, { status: 404 });
  }
  return Response.json({ error: "資料格式錯誤" }, { status: 400 });
}
