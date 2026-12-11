import { jsonWithSize } from "@/lib/progress/progress";
import { courseFromRequest } from "@/lib/auth/teacher-api";
import { listReviewQueue } from "@/lib/grading/review";

/** The finished attempts on one problem of the course, read when the teacher opens that problem on the review tab. */
export async function GET(request: Request, context: RouteContext<"/api/teacher/courses/[id]/review">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "review");
  if (!check.ok) return check.response;
  const problemId = new URL(request.url).searchParams.get("problemId");
  if (!problemId) return Response.json({ error: "請指定題目" }, { status: 400 });
  const items = await listReviewQueue(check.teacher, check.course.id, { problemId });
  if (!items) return Response.json({ error: "找不到這門課" }, { status: 404 });
  return jsonWithSize({ items });
}
