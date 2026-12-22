import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { deleteProblem, getEditableProblem, updateProblem } from "@/lib/problems/authoring";
import { checkProblemRequest } from "@/lib/problems/save-route";

export const maxDuration = 120;

const NOT_FOUND = () => Response.json({ error: "找不到這個題目，或你沒有權限修改" }, { status: 404 });

/** The author (or an administrator, for any problem) updates it; the reference solution must pass every case again. */
export async function PUT(request: Request, context: RouteContext<"/api/teacher/problems/[id]">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  if (!(await getEditableProblem(id, check.teacher))) return NOT_FOUND();
  const checked = await checkProblemRequest(request);
  if (!checked.ok) return checked.response;
  const result = await updateProblem(id, checked.input, check.teacher);
  return result.ok ? Response.json({ ok: true, results: checked.results }) : NOT_FOUND();
}

/** The author deletes a problem no course uses and no student has answered. */
export async function DELETE(_request: Request, context: RouteContext<"/api/teacher/problems/[id]">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  const result = await deleteProblem(id, check.teacher.id);
  if (result.ok) return Response.json({ ok: true });
  return result.reason === "in_use"
    ? Response.json({ error: "已有課程使用或學生作答過，不能刪除" }, { status: 409 })
    : NOT_FOUND();
}
