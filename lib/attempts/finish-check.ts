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

/** The three 學習反饋 questions asked after the hidden tests pass (prompts/assistant.md 階段 5). */
export const REFLECTION_QUESTIONS = 3;

/**
 * How many reflection questions the student has not answered yet: each student message after the platform's
 * opening question counts as one answer. 0 before the opener (tests not passed yet) or once three were answered.
 */
export function reflectionRemaining(messages: readonly { role: "student" | "assistant"; content: string }[], opener: string | readonly string[]): number {
  const openers: readonly string[] = typeof opener === "string" ? [opener] : opener;
  const start = messages.findIndex((message) => message.role === "assistant" && openers.includes(message.content));
  if (start < 0) return 0;
  const answers = messages.slice(start + 1).filter((message) => message.role === "student").length;
  return Math.max(0, REFLECTION_QUESTIONS - answers);
}
