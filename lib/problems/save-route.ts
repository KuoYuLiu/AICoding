import { createRunner } from "@/lib/runner";
import { parseProblemInput, verifyProblem, type ProblemInput, type VerifyResult } from "./authoring";

type Checked = { ok: true; input: ProblemInput; results: VerifyResult[] } | { ok: false; response: Response };

/**
 * Shared by create and update: validates the form, then runs the reference solution on every case.
 * Fails with the per-case results (outputs included: only the author sees them) unless all pass.
 */
export async function checkProblemRequest(request: Request): Promise<Checked> {
  const parsed = parseProblemInput(await request.json().catch(() => null));
  if (!parsed.ok) return { ok: false, response: Response.json({ error: parsed.error }, { status: 400 }) };
  let results: VerifyResult[];
  try {
    results = await verifyProblem(createRunner(), parsed.value);
  } catch (error) {
    console.error("problem verification failed", error instanceof Error ? error.message : error);
    return { ok: false, response: Response.json({ error: "執行服務沒有設定好，請聯絡管理者" }, { status: 503 }) };
  }
  if (results.some((result) => result.status === "internal_error")) {
    return { ok: false, response: Response.json({ error: "執行服務暫時無法使用，請稍後再試", results }, { status: 503 }) };
  }
  const failing = results.filter((result) => !result.passed).length;
  if (failing > 0) {
    return { ok: false, response: Response.json({ error: `參考解答有 ${failing} 筆測資沒通過，題目尚未儲存`, results }, { status: 422 }) };
  }
  return { ok: true, input: parsed.value, results };
}
