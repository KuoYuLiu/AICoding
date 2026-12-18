import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { getLanguage } from "@/lib/languages";
import { createRunner, runTestCases, type CodeRunner, type RunStatus, type TestCaseResult } from "@/lib/runner";
import { explainRunError, type ErrorExplanation } from "@/lib/runner/explain";
import { diagnoseMismatch, type MismatchKind } from "@/lib/runner/diagnose";
import type { ChatMessageView } from "@/lib/ai/chat-constants";
import { chatLanguageFromDb, FOREIGN_TEXT, reflectionOpenerFor, reviewOpenerFor } from "@/lib/ai/chat-language";
import { conceptMap } from "@/lib/concepts/catalog";
import { MAX_CODE_CHARS } from "./edit-history";
import { TERMINAL_INPUT_CHARS } from "./terminal";

/** run: the sample tests; submit: the hidden tests; terminal: once with the student's own input, nothing compared. */
export type RunKind = "run" | "submit" | "terminal";

export { TERMINAL_INPUT_CHARS };

/** Runs plus submissions per student per minute. */
export const RUNS_PER_MINUTE = 10;

export type Verdict = "accepted" | "wrong_answer" | Exclude<RunStatus, "ok">;

export function verdictOf(result: Pick<TestCaseResult, "passed" | "run">): Verdict {
  if (result.passed) return "accepted";
  return result.run.status === "ok" ? "wrong_answer" : result.run.status;
}

/** Sample-case detail: everything here is already visible in the problem statement. */
export interface SampleCaseView {
  name: string;
  verdict: Verdict;
  input: string;
  expectedOutput: string;
  stdout: string;
  stderr: string;
  explanation: ErrorExplanation | null;
  timeSec: number | null;
}

/**
 * Hidden-case view: verdict plus a kind of mistake worked out on the server.
 * No input, output or error text, which could reveal the data.
 */
export interface HiddenCaseView {
  index: number;
  verdict: Verdict;
  /** Wrong answers only: what kind of difference it is, and the first line that differs. */
  mismatch?: { kind: MismatchKind; firstDiffLine: number | null };
  /** Errors only: the fixed beginner title and the line in the student's own code. Never the error text. */
  error?: { title: string; line: number | null };
}

/** Builds one hidden case's view: never copies the case's input, expected output, stdout or stderr. */
export function hiddenCaseView(item: StoredCase, index: number, languageId: string): HiddenCaseView {
  const verdict = verdictOf(item);
  const view: HiddenCaseView = { index: index + 1, verdict };
  if (verdict === "wrong_answer") {
    const { kind, firstDiffLine } = diagnoseMismatch(item.run.stdout, item.expectedOutput);
    view.mismatch = { kind, firstDiffLine };
  } else if (verdict !== "accepted") {
    const explanation = explainRunError(getLanguage(languageId), item.run.status, item.run.stderr);
    if (explanation) view.error = { title: explanation.title, line: explanation.line };
  }
  return view;
}

/** A terminal run: what the program printed for the student's own input. Nothing is compared, so there is no verdict. */
export interface TerminalCaseView {
  input: string;
  status: RunStatus;
  stdout: string;
  stderr: string;
  explanation: ErrorExplanation | null;
  timeSec: number | null;
}

/** `code`: the code this result is for (the student's own), so the page can tell when it is out of date. */
export type RunView =
  | { kind: "run"; passed: number; total: number; createdAt: string; code?: string; cases: SampleCaseView[] }
  | { kind: "submit"; passed: number; total: number; createdAt: string; code?: string; cases: HiddenCaseView[] }
  | { kind: "terminal"; passed: number; total: number; createdAt: string; code?: string; result: TerminalCaseView };

export interface StoredCase {
  name: string;
  hidden: boolean;
  passed: boolean;
  input: string;
  expectedOutput: string;
  run: TestCaseResult["run"];
}

/** Builds what the student's browser may see from a stored run. */
export function toRunView(kind: RunKind, stored: StoredCase[], languageId: string, createdAt: Date, code?: string): RunView {
  const language = getLanguage(languageId);
  const passed = stored.filter((item) => item.passed).length;
  const base = { passed, total: stored.length, createdAt: createdAt.toISOString(), ...(code === undefined ? {} : { code }) };
  if (kind === "submit") {
    return { kind, ...base, cases: stored.map((item, index) => hiddenCaseView(item, index, language.id)) };
  }
  if (kind === "terminal") {
    const item = stored[0];
    const run = item?.run ?? { status: "internal_error" as const, stdout: "", stderr: "", timeSec: null, memoryKb: null };
    return {
      kind,
      ...base,
      result: { input: item?.input ?? "", status: run.status, stdout: run.stdout, stderr: run.stderr, explanation: explainRunError(language, run.status, run.stderr), timeSec: run.timeSec },
    };
  }
  return {
    kind,
    ...base,
    cases: stored
      .filter((item) => !item.hidden)
      .map((item) => ({
        name: item.name,
        verdict: verdictOf(item),
        input: item.input,
        expectedOutput: item.expectedOutput,
        stdout: item.run.stdout,
        stderr: item.run.stderr,
        explanation: explainRunError(language, item.run.status, item.run.stderr),
        timeSec: item.run.timeSec,
      })),
  };
}

export type RunOutcome =
  /** reflection: set when this submission passed every hidden test for the first time and the AI opened the reflection stage. */
  | { ok: true; view: RunView; reflection?: ChatMessageView }
  | { ok: false; reason: "not_found" | "closed" | "too_long" | "input_too_long" }
  | { ok: false; reason: "rate_limited"; retryAfterSec: number };

export async function runAttempt(
  attemptId: string,
  userId: string,
  kind: RunKind,
  code: string,
  runner?: CodeRunner,
  now: Date = new Date(),
  /** Terminal only: what the student typed as the program's input. */
  stdin = "",
): Promise<RunOutcome> {
  if (code.length > MAX_CODE_CHARS) return { ok: false, reason: "too_long" };
  if (kind === "terminal" && stdin.length > TERMINAL_INPUT_CHARS) return { ok: false, reason: "input_too_long" };
  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: { userId: true, status: true, stage: true, reviewOfId: true, reviewConceptId: true, problem: { select: { languageId: true, id: true } }, user: { select: { chatLanguage: true } } },
  });
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };

  const windowStart = new Date(now.getTime() - 60_000);
  const recent = await db.runRecord.findMany({
    where: { attempt: { userId }, createdAt: { gt: windowStart } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
    take: RUNS_PER_MINUTE,
  });
  if (recent.length >= RUNS_PER_MINUTE) {
    const retryAfterSec = Math.max(1, Math.ceil((recent[0].createdAt.getTime() + 60_000 - now.getTime()) / 1000));
    return { ok: false, reason: "rate_limited", retryAfterSec };
  }

  // The terminal runs once with the student's input; no test case is read or compared.
  const testCases =
    kind === "terminal"
      ? [{ name: "終端機", input: stdin, expectedOutput: "", hidden: false }]
      : await db.testCase.findMany({
          where: { problemId: attempt.problem.id, hidden: kind === "submit" },
          orderBy: { order: "asc" },
          select: { name: true, input: true, expectedOutput: true, hidden: true },
        });
  const language = getLanguage(attempt.problem.languageId);

  // Keep the code that was run, even if autosave has not caught up yet.
  await db.attempt.update({ where: { id: attemptId }, data: { code } });

  const results = await runTestCases(runner ?? createRunner(), language, code, testCases);
  const stored: StoredCase[] = results.map((result, index) => ({
    name: result.name,
    hidden: result.hidden,
    // A terminal run "passes" when the program ran to the end without an error.
    passed: kind === "terminal" ? result.run.status === "ok" : result.passed,
    input: testCases[index].input,
    expectedOutput: testCases[index].expectedOutput,
    run: result.run,
  }));

  const record = await db.runRecord.create({
    data: {
      attemptId,
      kind,
      code,
      passedCount: stored.filter((item) => item.passed).length,
      totalCount: stored.length,
      resultJson: stored as unknown as Prisma.InputJsonValue,
    },
    select: { createdAt: true },
  });
  const view = toRunView(kind, stored, language.id, record.createdAt, code);

  // All hidden tests pass: the assistant opens stage 5 (learning reflection) with its first question.
  if (kind === "submit" && view.total > 0 && view.passed === view.total && attempt.stage < 5) {
    // A self-study review problem asks one question about its knowledge point instead of the three reflection questions.
    // In the student's chosen conversation language (English or Vietnamese mode for international students).
    const chatLanguage = chatLanguageFromDb(attempt.user?.chatLanguage);
    const opener = attempt.reviewOfId
      ? reviewOpenerFor(chatLanguage, conceptMap(language.id).get(attempt.reviewConceptId ?? "")?.name ?? (chatLanguage === "zh" ? "這個觀念" : FOREIGN_TEXT[chatLanguage].thisConcept))
      : reflectionOpenerFor(chatLanguage);
    const [message] = await db.$transaction([
      db.chatMessage.create({
        data: { attemptId, role: "ASSISTANT", content: opener, stage: 5 },
        select: { id: true, createdAt: true },
      }),
      db.attempt.update({ where: { id: attemptId }, data: { stage: 5 } }),
    ]);
    return {
      ok: true,
      view,
      reflection: { id: message.id, role: "assistant", content: opener, createdAt: message.createdAt.toISOString() },
    };
  }
  return { ok: true, view };
}

export interface LatestRunViews {
  run: RunView | null;
  submit: RunView | null;
  terminal: RunView | null;
}

/** The latest run, submission and terminal run of an attempt, for restoring the result panel on page load. */
export async function latestRunViews(attemptId: string, languageId: string): Promise<LatestRunViews> {
  const db = getDb();
  const load = async (kind: RunKind) => {
    const record = await db.runRecord.findFirst({
      where: { attemptId, kind },
      orderBy: { createdAt: "desc" },
      select: { resultJson: true, createdAt: true, code: true },
    });
    return record ? toRunView(kind, record.resultJson as unknown as StoredCase[], languageId, record.createdAt, record.code) : null;
  };
  const [run, submit, terminal] = await Promise.all([load("run"), load("submit"), load("terminal")]);
  return { run, submit, terminal };
}
