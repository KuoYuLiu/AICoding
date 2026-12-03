import { PERMISSION_ERRORS, staffFromRequest } from "@/lib/auth/teacher-api";
import { accessFor, COURSE_PERMISSIONS } from "@/lib/courses/access";
import { applyReviewAction, gradeCourseOwner, parseReviewAction } from "@/lib/grading/review";

// A regrade waits for the AI grader.
export const maxDuration = 120;

const ERRORS = {
  not_found: { status: 404, error: "找不到這份成績" },
  not_latest: { status: 409, error: "這不是最新版本，請重新整理頁面" },
  invalid_state: { status: 409, error: "目前的狀態不能進行這個動作，請重新整理頁面" },
  invalid_input: { status: 400, error: "資料格式錯誤" },
  grading_failed: { status: 502, error: "AI 評分失敗，請稍後再試一次" },
} as const;

/** Review actions on one grade version: edit, regrade, retry, confirm (teacher or assistant), publish (teacher only). */
export async function POST(request: Request, context: RouteContext<"/api/teacher/grades/[id]">) {
  const check = await staffFromRequest();
  if (!check.ok) return check.response;

  const action = parseReviewAction(await request.json().catch(() => null));
  if (!action) return Response.json({ error: ERRORS.invalid_input.error }, { status: 400 });

  const { id } = await context.params;
  // A grade in a course the user neither teaches nor assists on looks the same as a missing one.
  const ownerId = await gradeCourseOwner(id, check.teacher.id);
  if (!ownerId) return Response.json({ error: ERRORS.not_found.error }, { status: 404 });
  const permissions = COURSE_PERMISSIONS[accessFor(check.teacher, ownerId)];
  if (action.action === "publish" && !permissions.publish) return Response.json({ error: PERMISSION_ERRORS.publish }, { status: 403 });
  const outcome = await applyReviewAction(id, check.teacher.email, action);
  if (outcome.ok) return Response.json({ gradeId: outcome.gradeId });
  const failure = ERRORS[outcome.reason];
  return Response.json({ error: failure.error }, { status: failure.status });
}
