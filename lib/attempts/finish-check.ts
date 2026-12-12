import type { RunKind, RunView } from "@/lib/attempts/run";

/**
 * Where the attempt stands on 提交測試 when the student asks to finish, so the dialog can warn first:
 * - `running`: a submission is still being judged;
 * - `none`: never submitted (running the samples does not count), so it would end as 未完成;
 * - `outdated`: the code was edited after the latest submission, which is what finishing goes by;
 * - `failed`: the latest submission did not pass every hidden test;
 * - `passed`: the latest submission, for the current code, passed every hidden test.
 */
export type FinishCheck = "running" | "none" | "outdated" | "failed" | "passed";

export function finishCheck(submit: RunView | null, outdated: boolean, running: RunKind | null): FinishCheck {
  if (running === "submit") return "running";
  if (!submit) return "none";
  if (outdated) return "outdated";
  return submitPassed(submit) ? "passed" : "failed";
}

/** The server's rule (lib/attempts/finish.ts): COMPLETED only when the latest submission passed every hidden test. */
export function submitPassed(submit: RunView | null): boolean {
  return Boolean(submit && submit.total > 0 && submit.passed === submit.total);
}
