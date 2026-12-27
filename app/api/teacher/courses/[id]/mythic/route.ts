import { courseFromRequest } from "@/lib/auth/teacher-api";
import { grantMythicLate, saveCompanionSettings, settleMythic } from "@/lib/companion/settlement";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";

const bodyOf = async (request: Request) => ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

const SETTLE_ERRORS = {
  not_found: { status: 404, error: "找不到這門課" },
  settled: { status: 409, error: "這門課已經結算過了，請重新整理頁面。" },
  blocked: { status: 409, error: "還不能結算，請重新整理頁面看原因。" },
  changed: { status: 409, error: "名單剛剛有變動，請重新整理後再確認一次。" },
} as const;

/** The planned number of problems and each exam's weight: { plannedProblems, weights }. The teacher only, not assistants. */
export async function PUT(request: Request, context: RouteContext<"/api/teacher/courses/[id]/mythic">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;
  const body = await bodyOf(request);
  const outcome = await saveCompanionSettings(id, { plannedProblems: body.plannedProblems, weights: body.weights });
  if (outcome === "invalid") return Response.json({ error: "預計題數請填 10 到 80，考試權重請填 0 到 10 的整數。" }, { status: 400 });
  if (outcome === "settled") return Response.json({ error: "已經結算，不能再修改設定。" }, { status: 409 });
  return Response.json({ ok: true });
}

/** Settles the mythic stage ({ action: "settle", expected }) or grants it late ({ action: "grant", companionId }). The teacher only. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/mythic">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "publish");
  if (!check.ok) return check.response;
  const body = await bodyOf(request);
  if (body.action === "settle" && Array.isArray(body.expected) && body.expected.every((item): item is string => typeof item === "string")) {
    await closeEndedAssignmentsAndGrade({ courseIds: [id] });
    const outcome = await settleMythic(id, check.teacher, body.expected);
    if (outcome.ok) return Response.json(outcome);
    return Response.json({ error: SETTLE_ERRORS[outcome.reason].error }, { status: SETTLE_ERRORS[outcome.reason].status });
  }
  if (body.action === "grant" && typeof body.companionId === "string") {
    if (await grantMythicLate(id, check.teacher, body.companionId)) return Response.json({ ok: true });
    return Response.json({ error: "這位學生目前不符合補發條件，請重新整理頁面。" }, { status: 409 });
  }
  return Response.json({ error: "資料格式錯誤" }, { status: 400 });
}
