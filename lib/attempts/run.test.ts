import { beforeEach, describe, expect, it, vi } from "vitest";
import { REFLECTION_OPENER_EN, REFLECTION_OPENER_VI } from "@/lib/ai/chat-language";
import type { CodeRunner } from "@/lib/runner";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), update: vi.fn() },
  runRecord: { findMany: vi.fn(), create: vi.fn() },
  testCase: { findMany: vi.fn() },
  chatMessage: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { RUNS_PER_MINUTE, runAttempt, TERMINAL_INPUT_CHARS, toRunView, verdictOf } from "./run";

const SECRET_INPUT = "SECRET_INPUT_99999";
const SECRET_OUTPUT = "SECRET_OUTPUT_4999950000";

const sampleCases = [
  { name: "sample-01", input: "5\n", expectedOutput: "15\n", hidden: false },
  { name: "sample-02", input: "10\n", expectedOutput: "55\n", hidden: false },
];
const hiddenCases = [
  { name: "secret-01", input: "0\n", expectedOutput: "0\n", hidden: true },
  { name: "secret-02", input: `${SECRET_INPUT}\n`, expectedOutput: `${SECRET_OUTPUT}\n`, hidden: true },
];

/** Echo-sum runner: computes 1..n correctly, but crashes on the secret input and leaks it in stderr. */
const runner: CodeRunner = {
  run: async ({ stdin }) => {
    const n = Number(stdin.trim());
    if (stdin.includes(SECRET_INPUT)) {
      return { status: "runtime_error", stdout: "", stderr: `ValueError: bad value ${SECRET_INPUT}`, timeSec: 0.01, memoryKb: null };
    }
    return { status: "ok", stdout: `${(n * (n + 1)) / 2}\n`, stderr: "", timeSec: 0.01, memoryKb: null };
  },
};

const now = new Date("2026-11-27T08:00:00Z");

beforeEach(() => {
  vi.clearAllMocks();
  db.attempt.findUnique.mockResolvedValue({ userId: "u1", status: "IN_PROGRESS", stage: 3, problem: { id: "p1", languageId: "python-3" } });
  db.chatMessage.create.mockResolvedValue({ id: "m1", createdAt: now });
  db.$transaction.mockImplementation(async (operations: Promise<unknown>[]) => Promise.all(operations));
  db.attempt.update.mockResolvedValue({});
  db.runRecord.findMany.mockResolvedValue([]);
  db.runRecord.create.mockResolvedValue({ createdAt: now });
  db.testCase.findMany.mockImplementation(async ({ where }: { where: { hidden: boolean } }) => (where.hidden ? hiddenCases : sampleCases));
});

describe("verdictOf", () => {
  it("distinguishes wrong answers from crashes", () => {
    const run = { status: "ok" as const, stdout: "", stderr: "", timeSec: null, memoryKb: null };
    expect(verdictOf({ passed: true, run })).toBe("accepted");
    expect(verdictOf({ passed: false, run })).toBe("wrong_answer");
    expect(verdictOf({ passed: false, run: { ...run, status: "time_limit" } })).toBe("time_limit");
  });
});

describe("runAttempt", () => {
  it("runs samples and returns full detail with explanations", async () => {
    const outcome = await runAttempt("a1", "u1", "run", "print(1)", runner, now);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok || outcome.view.kind !== "run") throw new Error("expected a run view");
    expect(outcome.view).toMatchObject({ passed: 2, total: 2 });
    expect(outcome.view.cases[0]).toMatchObject({ input: "5\n", expectedOutput: "15\n", stdout: "15\n", verdict: "accepted" });
    expect(db.testCase.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { problemId: "p1", hidden: false } }));
    expect(db.attempt.update).toHaveBeenCalledWith({ where: { id: "a1" }, data: { code: "print(1)" } });
  });

  it("submits against hidden cases and never returns their content", async () => {
    const outcome = await runAttempt("a1", "u1", "submit", "print(1)", runner, now);
    if (!outcome.ok) throw new Error("expected success");
    expect(outcome.view).toMatchObject({ kind: "submit", passed: 1, total: 2, code: "print(1)" });
    if (outcome.view.kind !== "submit") throw new Error("expected a submit view");
    expect(outcome.view.cases).toEqual([
      { index: 1, verdict: "accepted" },
      { index: 2, verdict: "runtime_error", error: { title: "數值錯誤", line: null } },
    ]);
    expect(JSON.stringify(outcome.view)).not.toMatch(/SECRET|secret-0/);

    // The teacher-facing record keeps everything.
    const stored = db.runRecord.create.mock.calls[0][0].data;
    expect(stored).toMatchObject({ kind: "submit", passedCount: 1, totalCount: 2 });
    expect(JSON.stringify(stored.resultJson)).toContain(SECRET_INPUT);
  });

  it("runs the terminal once with the student's own input, reading no test case", async () => {
    const outcome = await runAttempt("a1", "u1", "terminal", "print(1)", runner, now, "4\n");
    if (!outcome.ok || outcome.view.kind !== "terminal") throw new Error("expected a terminal view");
    expect(outcome.view.result).toMatchObject({ input: "4\n", status: "ok", stdout: "10\n", stderr: "", explanation: null });
    expect(outcome.view).toMatchObject({ passed: 1, total: 1, code: "print(1)" });
    expect(outcome.reflection).toBeUndefined();
    expect(db.testCase.findMany).not.toHaveBeenCalled();
    expect(db.runRecord.create.mock.calls[0][0].data).toMatchObject({ kind: "terminal", passedCount: 1, totalCount: 1 });

    // Errors come back with the beginner explanation, like a sample run.
    const crashed = await runAttempt("a1", "u1", "terminal", "x", runner, now, SECRET_INPUT);
    if (!crashed.ok || crashed.view.kind !== "terminal") throw new Error("expected a terminal view");
    expect(crashed.view.result).toMatchObject({ status: "runtime_error", explanation: { title: "數值錯誤" } });
    expect(crashed.view).toMatchObject({ passed: 0, total: 1 });
  });

  it("refuses terminal input over the limit before running anything", async () => {
    expect(await runAttempt("a1", "u1", "terminal", "x", runner, now, "1".repeat(TERMINAL_INPUT_CHARS + 1))).toEqual({ ok: false, reason: "input_too_long" });
    expect(db.runRecord.create).not.toHaveBeenCalled();
  });

  it("limits runs per minute and says when to retry", async () => {
    db.runRecord.findMany.mockResolvedValue(
      Array.from({ length: RUNS_PER_MINUTE }, (_, i) => ({ createdAt: new Date(now.getTime() - 45_000 + i * 1000) })),
    );
    expect(await runAttempt("a1", "u1", "run", "x", runner, now)).toEqual({ ok: false, reason: "rate_limited", retryAfterSec: 15 });
    // The terminal shares the same limit.
    expect(await runAttempt("a1", "u1", "terminal", "x", runner, now, "1")).toEqual({ ok: false, reason: "rate_limited", retryAfterSec: 15 });
    expect(db.runRecord.create).not.toHaveBeenCalled();
  });

  it("refuses other students' and finished attempts, and oversized code", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u2", status: "IN_PROGRESS", problem: { id: "p1", languageId: "python-3" } });
    expect(await runAttempt("a1", "u1", "run", "x", runner, now)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "COMPLETED", problem: { id: "p1", languageId: "python-3" } });
    expect(await runAttempt("a1", "u1", "run", "x", runner, now)).toEqual({ ok: false, reason: "closed" });
    expect(await runAttempt("a1", "u1", "run", "x".repeat(60_000), runner, now)).toEqual({ ok: false, reason: "too_long" });
  });
});

describe("toRunView", () => {
  it("drops hidden cases from a run view even if they were stored", () => {
    const stored = [...sampleCases, ...hiddenCases].map((testCase) => ({
      ...testCase,
      passed: true,
      run: { status: "ok" as const, stdout: testCase.expectedOutput, stderr: "", timeSec: null, memoryKb: null },
    }));
    const view = toRunView("run", stored, "python-3", now);
    expect(JSON.stringify(view)).not.toContain("SECRET");
  });
});

describe("hidden case reasons", () => {
  const stored = (stdout: string, expectedOutput: string) => [
    {
      name: "secret-01",
      hidden: true,
      passed: false,
      input: "SECRET_IN\n",
      expectedOutput,
      run: { status: "ok" as const, stdout, stderr: "", timeSec: null, memoryKb: null },
    },
  ];

  it("says the decimal places differ without returning either output", () => {
    const view = toRunView("submit", stored("97.88000000000001\n", "97.9\n"), "python-3", now);
    if (view.kind !== "submit") throw new Error("expected a submit view");
    expect(view.cases[0]).toEqual({ index: 1, verdict: "wrong_answer", mismatch: { kind: "decimal_places", firstDiffLine: null } });
    expect(JSON.stringify(view)).not.toMatch(/97\.|SECRET/);
  });

  it("works on records stored before reasons existed", () => {
    const view = toRunView("submit", stored("", "SECRET_OUT\n"), "python-3", now);
    if (view.kind !== "submit") throw new Error("expected a submit view");
    expect(view.cases[0]).toMatchObject({ mismatch: { kind: "no_output", firstDiffLine: null } });
    expect(JSON.stringify(view)).not.toContain("SECRET");
  });
});

describe("reflection stage", () => {
  const allPass = () => db.testCase.findMany.mockResolvedValueOnce([hiddenCases[0]]);

  it("opens stage 5 with the first reflection question when every hidden test passes", async () => {
    allPass();
    const outcome = await runAttempt("a1", "u1", "submit", "print(1)", runner, now);
    if (!outcome.ok) throw new Error("expected ok");
    expect(outcome.reflection?.content).toContain("第一個問題");
    expect(db.attempt.update).toHaveBeenLastCalledWith({ where: { id: "a1" }, data: { stage: 5 } });
    expect(db.chatMessage.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ role: "ASSISTANT", stage: 5 }) }));
  });

  it("asks one question about the knowledge point on a self-study review problem", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 2, reviewOfId: "a0", reviewConceptId: "for-range", problem: { id: "p1", languageId: "python-3" } });
    allPass();
    const outcome = await runAttempt("r1", "u1", "submit", "print(1)", runner, now);
    if (!outcome.ok) throw new Error("expected ok");
    expect(outcome.reflection?.content).toContain("「for 迴圈與 range」是做什麼用的");
    expect(outcome.reflection?.content).toContain("完成複習");
    expect(outcome.reflection?.content).not.toContain("第一個問題");
  });

  it("asks in English when the student chose English mode", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 2, problem: { id: "p1", languageId: "python-3" }, user: { chatLanguage: "EN" } });
    allPass();
    const outcome = await runAttempt("a1", "u1", "submit", "print(1)", runner, now);
    if (!outcome.ok) throw new Error("expected ok");
    expect(outcome.reflection?.content).toBe(REFLECTION_OPENER_EN);

    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 2, reviewOfId: "a0", reviewConceptId: "for-range", problem: { id: "p1", languageId: "python-3" }, user: { chatLanguage: "EN" } });
    allPass();
    const review = await runAttempt("r1", "u1", "submit", "print(1)", runner, now);
    if (!review.ok) throw new Error("expected ok");
    expect(review.reflection?.content).toContain('"for 迴圈與 range"');
    expect(review.reflection?.content).toContain("Finish review");
  });

  it("asks in Vietnamese when the student chose Vietnamese mode", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 2, problem: { id: "p1", languageId: "python-3" }, user: { chatLanguage: "VI" } });
    allPass();
    const outcome = await runAttempt("a1", "u1", "submit", "print(1)", runner, now);
    if (!outcome.ok) throw new Error("expected ok");
    expect(outcome.reflection?.content).toBe(REFLECTION_OPENER_VI);

    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 2, reviewOfId: "a0", reviewConceptId: "no-such-concept", problem: { id: "p1", languageId: "python-3" }, user: { chatLanguage: "VI" } });
    allPass();
    const review = await runAttempt("r1", "u1", "submit", "print(1)", runner, now);
    if (!review.ok) throw new Error("expected ok");
    expect(review.reflection?.content).toContain('"khái niệm này"');
    expect(review.reflection?.content).toContain("Hoàn thành ôn tập");
  });

  it("does not repeat it, and never opens it from samples or a partial pass", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ userId: "u1", status: "IN_PROGRESS", stage: 5, problem: { id: "p1", languageId: "python-3" } });
    allPass();
    expect(await runAttempt("a1", "u1", "submit", "print(1)", runner, now)).not.toHaveProperty("reflection");
    expect(await runAttempt("a1", "u1", "run", "print(1)", runner, now)).not.toHaveProperty("reflection");
    expect(await runAttempt("a1", "u1", "submit", "print(1)", runner, now)).not.toHaveProperty("reflection");
    expect(db.chatMessage.create).not.toHaveBeenCalled();
  });
});
