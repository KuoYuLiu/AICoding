import { auth } from "@/auth";
import { bindStudent, joinWithCode, type JoinOutcome } from "@/lib/roster/repository";

const ERRORS = {
  invalid_input: { status: 400, error: "請輸入課程代碼、學號和姓名" },
  mismatch: { status: 400, error: "課程代碼、學號或姓名不符，或這個學號已經綁定其他帳號。請確認後再試，或請老師協助。" },
  rate_limited: { status: 429, error: "嘗試次數過多，請 15 分鐘後再試，或請老師協助。" },
} as const;

/** Messages when a student who already bound a number joins with the code alone. */
function codeOnlyError(outcome: Exclude<JoinOutcome, { ok: true }>): { status: number; error: string } {
  switch (outcome.reason) {
    case "invalid_input":
      return { status: 400, error: "請輸入課程代碼" };
    case "rate_limited":
      return ERRORS.rate_limited;
    case "needs_identity":
      return { status: 400, error: "第一次加入課程請輸入課程代碼、學號和姓名" };
    case "join_code":
      return { status: 400, error: "找不到這個課程代碼，請確認老師公布的代碼後再試。" };
    case "not_on_roster":
      return { status: 400, error: `這門課的名單上沒有你的學號 ${outcome.studentNumber}。請老師把你加入名單後再試；名單上用的是其他學號時，請改用學號和姓名加入。` };
    case "name_differs":
      return { status: 400, error: `這門課名單上學號 ${outcome.studentNumber} 的姓名和你綁定的姓名不同，請老師確認名單，或改用學號和姓名加入。` };
    case "taken":
      return { status: 400, error: `這門課名單上的學號 ${outcome.studentNumber} 已經綁定其他帳號，請老師協助。` };
  }
}

/**
 * A student joins a course. With student number and name, the join code picks the course and they pick
 * the roster entry. A student who already bound a number sends the code alone, and the number and name
 * the account holds pick the entry.
 */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  // Staff never bind, also not while an administrator looks at the site as a student.
  if (session.user.role === "ADMIN") return Response.json({ error: "系統管理者以學生視角預覽時不會真的加入課程" }, { status: 403 });
  if (session.user.role !== "STUDENT") return Response.json({ error: "教師與助教帳號不需要綁定學號" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (key: string) => (typeof body?.[key] === "string" ? (body[key] as string).slice(0, 100) : "");
  const user = { id: session.user.id, email: session.user.email };
  if (!field("studentNumber").trim() && !field("name").trim()) {
    const joined = await joinWithCode(user, field("joinCode"));
    if (joined.ok) return Response.json(joined.membership);
    const failure = codeOnlyError(joined);
    return Response.json({ error: failure.error, reason: joined.reason }, { status: failure.status });
  }
  const outcome = await bindStudent(user, { studentNumber: field("studentNumber"), name: field("name"), joinCode: field("joinCode") });
  if (outcome.ok) return Response.json(outcome.membership);
  const failure = ERRORS[outcome.reason];
  return Response.json({ error: failure.error }, { status: failure.status });
}
