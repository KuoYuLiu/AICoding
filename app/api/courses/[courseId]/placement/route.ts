import { getViewer } from "@/lib/auth/viewer";
import { answerPlacement, skipPlacement, startPlacement, studentCourseLanguage, type PlacementView } from "@/lib/placement/repository";
import type { SubmittedAnswer } from "@/lib/placement/engine";

const ANSWER_ERRORS = {
  not_started: { status: 409, error: "檢測還沒開始或已經結束，請重新整理頁面。" },
  stale: { status: 409, error: "這題已經作答過了，請重新整理頁面。" },
  invalid: { status: 400, error: "答案格式不正確，請再試一次。" },
} as const;

function parseAnswer(body: Record<string, unknown>): SubmittedAnswer | null {
  if (body.dontKnow === true) return { dontKnow: true };
  if (typeof body.choice === "number") return { choice: body.choice };
  if (Array.isArray(body.order) && body.order.length <= 40 && body.order.every((item) => typeof item === "number")) return { order: body.order as number[] };
  return null;
}

/** Placement test (起點檢測) for the student in this course's language: start, answer the current question, or skip. */
export async function POST(request: Request, context: RouteContext<"/api/courses/[courseId]/placement">) {
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "請先登入" }, { status: 401 });
  if (viewer.role !== "STUDENT") return Response.json({ error: "起點檢測只給學生做" }, { status: 403 });
  const { courseId } = await context.params;
  const languageId = await studentCourseLanguage(viewer.id, courseId);
  if (!languageId) return Response.json({ error: "找不到這門課" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const action = body?.action;
  let view: PlacementView;
  if (action === "start") {
    const units = Array.isArray(body?.selfAssessed) ? body.selfAssessed.filter((item): item is string => typeof item === "string").slice(0, 10) : [];
    view = await startPlacement(viewer.id, languageId, units);
  } else if (action === "skip") {
    view = await skipPlacement(viewer.id, languageId);
  } else if (action === "answer" && body && typeof body.questionId === "string") {
    const answer = parseAnswer(body);
    if (!answer) return Response.json({ error: ANSWER_ERRORS.invalid.error }, { status: 400 });
    const outcome = await answerPlacement(viewer.id, languageId, body.questionId, answer);
    if (!outcome.ok) return Response.json({ error: ANSWER_ERRORS[outcome.reason].error }, { status: ANSWER_ERRORS[outcome.reason].status });
    view = outcome.view;
  } else {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  return Response.json(serialize(view));
}

export type PlacementResponse = ReturnType<typeof serialize>;

function serialize(view: PlacementView) {
  if (view.state !== "done") return view;
  return { state: "done" as const, record: { ...view.record, finishedAt: view.record.finishedAt.toISOString() } };
}
