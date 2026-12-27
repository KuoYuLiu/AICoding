import { getViewer, type Viewer } from "@/lib/auth/viewer";
import { createCompanion, updateCompanion } from "@/lib/companion/repository";
import { COMPANION_NAME_CHARS } from "@/lib/companion/species";

const NOT_FOUND = { error: "找不到這門課" };
const NAME_ERROR = { error: `請選一位夥伴，並取一個 1 到 ${COMPANION_NAME_CHARS} 個字的名字` };

async function student(): Promise<{ viewer: Viewer } | { response: Response }> {
  const viewer = await getViewer();
  if (!viewer) return { response: Response.json({ error: "請先登入" }, { status: 401 }) };
  if (viewer.role !== "STUDENT") return { response: Response.json({ error: "只有學生可以選學習夥伴" }, { status: 403 }) };
  return { viewer };
}

const bodyOf = async (request: Request) => ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

/** The student chooses their companion for this course: { species, name }. Once per course. */
export async function POST(request: Request, context: RouteContext<"/api/courses/[courseId]/companion">) {
  const check = await student();
  if ("response" in check) return check.response;
  const { courseId } = await context.params;
  const { species, name } = await bodyOf(request);
  const outcome = await createCompanion(check.viewer.id, courseId, { species, name });
  if (outcome.ok) return Response.json({ ok: true });
  if (outcome.reason === "invalid") return Response.json(NAME_ERROR, { status: 400 });
  if (outcome.reason === "exists") return Response.json({ error: "這門課已經選過夥伴了，請重新整理頁面。" }, { status: 409 });
  return Response.json(NOT_FOUND, { status: 404 });
}

/** Changes the name, whether classmates see a mythic companion, or marks an evolution as watched: { name?, mythicPublic?, stageSeen? }. */
export async function PATCH(request: Request, context: RouteContext<"/api/courses/[courseId]/companion">) {
  const check = await student();
  if ("response" in check) return check.response;
  const { courseId } = await context.params;
  const { name, mythicPublic, stageSeen } = await bodyOf(request);
  const outcome = await updateCompanion(check.viewer.id, courseId, { name, mythicPublic, stageSeen });
  if (outcome === "not_found") return Response.json(NOT_FOUND, { status: 404 });
  if (outcome === "invalid") return Response.json(name === undefined ? { error: "資料格式錯誤" } : NAME_ERROR, { status: 400 });
  return Response.json({ ok: true });
}
