import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { createProblem } from "@/lib/problems/authoring";
import { checkProblemRequest } from "@/lib/problems/save-route";

// The reference solution runs on every test case before saving.
export const maxDuration = 120;

/** Any teacher adds a problem to the shared bank, once its reference solution passes every case. */
export async function POST(request: Request) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const checked = await checkProblemRequest(request);
  if (!checked.ok) return checked.response;
  const created = await createProblem(checked.input, check.teacher.id);
  return Response.json({ ...created, results: checked.results }, { status: 201 });
}
