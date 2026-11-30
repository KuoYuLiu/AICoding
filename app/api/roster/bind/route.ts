import { auth } from "@/auth";
import { bindStudent } from "@/lib/roster/repository";

const ERRORS = {
  invalid_input: { status: 400, error: "請輸入學號和姓名" },
  closed: { status: 409, error: "老師還沒開放綁定，請等老師公布課程代碼" },
  mismatch: { status: 400, error: "課程代碼、學號或姓名不符，或這個學號已經綁定其他帳號。請確認後再試，或請老師協助。" },
  rate_limited: { status: 429, error: "嘗試次數過多，請 15 分鐘後再試，或請老師協助。" },
} as const;

/** A student binds their Google account to a roster entry: join code, student number and name. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  if (session.user.role !== "STUDENT") return Response.json({ error: "老師帳號不需要綁定學號" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (key: string) => (typeof body?.[key] === "string" ? (body[key] as string).slice(0, 100) : "");
  const outcome = await bindStudent(
    { id: session.user.id, email: session.user.email },
    { studentNumber: field("studentNumber"), name: field("name"), joinCode: field("joinCode") },
  );
  if (outcome.ok) return Response.json({ studentNumber: outcome.studentNumber, name: outcome.name });
  const failure = ERRORS[outcome.reason];
  return Response.json({ error: failure.error }, { status: failure.status });
}
