import { auth } from "@/auth";

type TeacherCheck = { ok: true; teacher: { id: string; email: string } } | { ok: false; response: Response };

/** For teacher API routes: 401 when signed out, 403 for students. */
export async function teacherFromRequest(): Promise<TeacherCheck> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, response: Response.json({ error: "請先登入" }, { status: 401 }) };
  if (session.user.role !== "TEACHER") return { ok: false, response: Response.json({ error: "只有老師可以使用這個功能" }, { status: 403 }) };
  return { ok: true, teacher: { id: session.user.id, email: session.user.email } };
}
