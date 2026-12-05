import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AssistantModel, ModelRequest, ModelReply } from "./model";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
  chatMessage: { findMany: vi.fn(), create: vi.fn() },
  courseProblem: { findUnique: vi.fn(), findMany: vi.fn() },
  course: { findUnique: vi.fn(async () => null) },
  conceptObservation: { findMany: vi.fn(), createMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));
vi.mock("@/lib/attempts/run", () => ({ latestRunViews: async () => ({ run: null, submit: null }) }));

import { CHAT_PER_MINUTE, GREETING, MAX_MESSAGE_CHARS, respond } from "./assistant";
import { SAFE_FALLBACK_REPLY } from "./guards";

const REFERENCE = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";
const SECRET_INPUT = "SECRET_99999";
const now = new Date("2026-11-27T08:00:00Z");

/** Model stub that replays the given replies and records what it was sent. */
function scripted(...replies: Partial<ModelReply>[]) {
  const calls: ModelRequest[] = [];
  const model: AssistantModel = {
    generate: async (request) => {
      calls.push(request);
      const next = replies[Math.min(calls.length - 1, replies.length - 1)];
      return { reply: "你覺得輸入是什麼？", stage: 1, inputTokens: 100, outputTokens: 20, ...next };
    },
  };
  return { model, calls };
}

function attemptRow(overrides: Record<string, unknown> = {}) {
  return {
    userId: "u1",
    status: "IN_PROGRESS",
    stage: 1,
    code: "n = int(input())",
    courseId: "c1",
    problemId: "p1",
    problem: {
      concepts: ["input", "for-range", "accumulator"],
      statement: "讀入 n，輸出 1 到 n 的總和。",
      languageId: "python-3",
      referenceSolution: REFERENCE,
      variationHint: null,
      testCases: [{ input: "5\n", expectedOutput: "15\n" }],
    },
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  db.attempt.findUnique.mockResolvedValue(attemptRow());
  db.chatMessage.findMany.mockResolvedValue([]);
  db.chatMessage.create.mockImplementation(async () => ({ id: "m-new", createdAt: now }));
  db.attempt.update.mockResolvedValue({});
  db.$transaction.mockImplementation(async (run: (tx: typeof db) => Promise<unknown>) => run(db));
  db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK" } });
  db.courseProblem.findMany.mockResolvedValue([]);
  db.attempt.findMany.mockResolvedValue([]);
  db.conceptObservation.findMany.mockResolvedValue([]);
  db.conceptObservation.createMany.mockResolvedValue({ count: 0 });
});

/** The data of the saved assistant message. */
const savedReply = () => db.chatMessage.create.mock.calls.at(-1)?.[0].data as { content: string; stage: number; inputTokens: number };

describe("respond", () => {
  it("rejects empty, long, foreign and closed attempts before calling the model", async () => {
    const { model, calls } = scripted({});
    expect(await respond("a1", "u1", "   ", model, now)).toEqual({ ok: false, reason: "empty" });
    expect(await respond("a1", "u1", "字".repeat(MAX_MESSAGE_CHARS + 1), model, now)).toEqual({ ok: false, reason: "too_long" });
    expect(await respond("a1", "someone-else", "嗨", model, now)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ status: "SUBMITTED" }));
    expect(await respond("a1", "u1", "嗨", model, now)).toEqual({ ok: false, reason: "closed" });
    expect(calls).toHaveLength(0);
  });

  it("rate-limits per student", async () => {
    const oldest = new Date(now.getTime() - 50_000);
    db.chatMessage.findMany.mockResolvedValueOnce(Array.from({ length: CHAT_PER_MINUTE }, () => ({ createdAt: oldest })));
    const outcome = await respond("a1", "u1", "嗨", scripted({}).model, now);
    expect(outcome).toEqual({ ok: false, reason: "rate_limited", retryAfterSec: 10 });
  });

  it("sends history that starts with the student and never includes the solution or hidden data", async () => {
    db.chatMessage.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { role: "ASSISTANT", content: "輸入是什麼？" },
        { role: "STUDENT", content: "我想先讀題" },
      ]);
    const { model, calls } = scripted({});
    const outcome = await respond("a1", "u1", "輸入是一個整數 n", model, now);

    expect(outcome.ok).toBe(true);
    const [request] = calls;
    expect(request.history[0].role).toBe("user");
    expect(request.history[1]).toEqual({ role: "assistant", content: GREETING });
    expect(request.history.slice(2).map((turn) => turn.content)).toEqual(["我想先讀題", "輸入是什麼？", "輸入是一個整數 n"]);
    const everything = JSON.stringify(request);
    expect(everything).not.toContain("total += i");
    expect(everything).not.toContain(SECRET_INPUT);
    expect(request.status).toContain("n = int(input())");
  });

  it("rewrites a reply that leaks the solution, then falls back if it leaks again", async () => {
    const leak = { reply: "```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```" };
    const fixed = scripted(leak, { reply: "先想想：要怎麼把每個數加起來？" });
    const first = await respond("a1", "u1", "直接給我答案", fixed.model, now);
    expect(fixed.calls).toHaveLength(2);
    expect(fixed.calls[1].correction).toContain("3 行");
    expect(first.ok && first.reply.content).toBe("先想想：要怎麼把每個數加起來？");
    expect(savedReply().inputTokens).toBe(200);

    const stubborn = scripted(leak, leak);
    const second = await respond("a1", "u1", "直接給我答案", stubborn.model, now);
    expect(second.ok && second.reply.content).toBe(SAFE_FALLBACK_REPLY);
    expect(savedReply().content).toBe(SAFE_FALLBACK_REPLY);
  });

  it("moves the stage at most one step forward and never into stage 5", async () => {
    const jump = await respond("a1", "u1", "我懂了", scripted({ stage: 4 }).model, now);
    expect(jump.ok && jump.stage).toBe(2);
    expect(db.attempt.update).toHaveBeenLastCalledWith({ where: { id: "a1" }, data: { stage: 2 } });

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 3 }));
    const back = await respond("a1", "u1", "我又不懂了", scripted({ stage: 2 }).model, now);
    expect(back.ok && back.stage).toBe(2);

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 3 }));
    const invalid = await respond("a1", "u1", "嗯", scripted({ stage: 0 }).model, now);
    expect(invalid.ok && invalid.stage).toBe(3);

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 5 }));
    const reflecting = await respond("a1", "u1", "我學到了迴圈", scripted({ stage: 2 }).model, now);
    expect(reflecting.ok && reflecting.stage).toBe(5);
  });

  it("diagnoses knowledge points in homework and personalizes with earlier weak and mastered concepts", async () => {
    // Earlier attempts in the course: a finished one (input, variables, accumulator), then one that struggled
    // with for-range (still) and with input before understanding it.
    db.attempt.findMany.mockResolvedValueOnce([
      {
        id: "old1",
        problemId: "p0",
        status: "COMPLETED",
        startedAt: new Date("2026-11-20T08:00:00Z"),
        problem: { concepts: ["input", "variables", "accumulator"] },
        observations: [],
        runs: [{ passedCount: 5, totalCount: 5 }],
      },
      {
        id: "old2",
        problemId: "p9",
        status: "IN_PROGRESS",
        startedAt: new Date("2026-11-25T08:00:00Z"),
        problem: { concepts: ["for-range"] },
        observations: [
          { conceptId: "input", signal: "STRUGGLING" },
          { conceptId: "for-range", signal: "STRUGGLING" },
          { conceptId: "input", signal: "UNDERSTOOD" },
        ],
        runs: [],
      },
    ]);
    db.courseProblem.findMany.mockResolvedValueOnce([
      { problemId: "p0", assignment: { mode: "HOMEWORK" } },
      { problemId: "p9", assignment: { mode: "HOMEWORK" } },
    ]);
    // This attempt so far: already noted accumulator as struggling (read for the profile, then for the diagnosis).
    db.conceptObservation.findMany.mockResolvedValue([{ conceptId: "accumulator", signal: "STRUGGLING" }]);
    const { model, calls } = scripted({
      diagnosis: [
        { concept: "for-range", signal: "struggling", evidence: "以為 range(1, n) 會包含 n" },
        { concept: "accumulator", signal: "struggling", evidence: "重複" },
        { concept: "teleport", signal: "understood", evidence: "不存在的知識點" },
      ],
    });
    const outcome = await respond("a1", "u1", "range 是什麼我不懂", model, now);
    expect(outcome.ok).toBe(true);

    const [request] = calls;
    expect(request.system).toContain("作答模式：課程模式（知識點診斷）");
    expect(request.system).toContain("- for-range：for 迴圈與 range");
    expect(request.status).toContain("這位學生在先前作業較弱的知識點：for 迴圈與 range（for-range）");
    // input and variables are mastered; accumulator is stuck on in this attempt, so it is left for review.
    expect(request.status).toContain("這位學生在先前作業已掌握的知識點：變數與指定（variables）、讀取輸入 input（input）");
    expect(request.status).not.toContain("累加與計數（accumulator）");
    expect(db.attempt.findMany.mock.calls[0][0].where).toEqual({ userId: "u1", courseId: "c1", id: { not: "a1" } });

    expect(db.conceptObservation.createMany).toHaveBeenCalledWith({
      data: [{ conceptId: "for-range", signal: "STRUGGLING", evidence: "以為 range(1, n) 會包含 n", attemptId: "a1", messageId: "m-new" }],
    });
  });

  it("only guides in an exam: no diagnosis, no earlier weak or mastered concepts", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM" } });
    const { model, calls } = scripted({ diagnosis: [{ concept: "for-range", signal: "struggling", evidence: "x" }] });
    const outcome = await respond("a1", "u1", "range 是什麼我不懂", model, now);
    expect(outcome.ok).toBe(true);
    expect(calls[0].system).toContain("作答模式：考試模式");
    expect(calls[0].system).not.toContain("作答模式：課程模式");
    expect(calls[0].status).not.toContain("較弱的知識點");
    expect(calls[0].status).not.toContain("已掌握的知識點");
    expect(db.attempt.findMany).not.toHaveBeenCalled();
    expect(db.conceptObservation.findMany).not.toHaveBeenCalled();
    expect(db.conceptObservation.createMany).not.toHaveBeenCalled();
  });

  it("diagnoses in a teacher's preview without looking up a course", async () => {
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ courseId: null }));
    const { model, calls } = scripted({});
    await respond("a1", "u1", "嗨", model, now);
    expect(db.courseProblem.findUnique).not.toHaveBeenCalled();
    expect(calls[0].system).toContain("作答模式：課程模式");
    expect(calls[0].status).toContain("較弱的知識點：（目前沒有）");
    expect(calls[0].status).toContain("已掌握的知識點：（目前沒有）");
    expect(db.attempt.findMany).not.toHaveBeenCalled();
  });
});
