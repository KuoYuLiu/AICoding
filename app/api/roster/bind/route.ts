import { auth } from "@/auth";
import { bindStudent } from "@/lib/roster/repository";

const ERRORS = {
  invalid_input: { status: 400, error: "請輸入課程代碼、學號和姓名" },
  mismatch: { status: 400, error: "課程代碼、學號或姓名不符，或這個學號已經綁定其他帳號。請確認後再試，或請老師協助。" },
  rate_limited: { status: 429, error: "嘗試次數過多，請 15 分鐘後再試，或請老師協助。" },
} as const;

/** A student joins a course: the join code picks the course, student number and name pick the roster entry. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  // Staff never bind, also not while an administrator looks at the site as a student.
  if (session.user.role === "ADMIN") return Response.json({ error: "系統管理者以學生視角預覽時不會真的加入課程" }, { status: 403 });
  if (session.user.role !== "STUDENT") return Response.json({ error: "教師與助教帳號不需要綁定學號" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (key: string) => (typeof body?.[key] === "string" ? (body[key] as string).slice(0, 100) : "");
  const outcome = await bindStudent(
    { id: session.user.id, email: session.user.email },
    { studentNumber: field("studentNumber"), name: field("name"), joinCode: field("joinCode") },
  );
  if (outcome.ok) return Response.json(outcome.membership);
  const failure = ERRORS[outcome.reason];
  return Response.json({ error: failure.error }, { status: failure.status });
}
