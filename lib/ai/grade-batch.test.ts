import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  grade: { findUniqueOrThrow: vi.fn(), findMany: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
  attempt: { findUniqueOrThrow: vi.fn(), findUnique: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { DIMENSION_NAMES } from "@/lib/grading/rubric";
import { collectGradeBatches, customIdFor, parseCustomId, queueGrades, startGrading, type BatchResult, type GradeBatchClient } from "./grade-batch";

const goodValue = {
  dimensions: DIMENSION_NAMES.map((name) => ({ name, level: 3, evidence: ["第 1 輪"], comment: "" })),
  feedback_to_student: "很好",
  confidence: "中",
  flags: [],
};
const message = (value: unknown) => ({ content: [{ type: "text", text: JSON.stringify(value) }], usage: { input_tokens: 3000, output_tokens: 500 } });

function fakeClient(results: Record<string, { custom_id: string; result: BatchResult }[]>, ended = true): GradeBatchClient & { created: { custom_id: string; params: { model: string; messages: { content: string }[] } }[][] } {
  const created: { custom_id: string; params: { model: string; messages: { content: string }[] } }[][] = [];
  return {
    created,
    async create(requests) {
      created.push(requests);
      return { id: `batch_${created.length}` };
    },
    async ended() {
      return ended;
    },
    async *results(batchId) {
      for (const item of results[batchId] ?? []) yield item;
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("AI_PROVIDER", "claude");
  vi.stubEnv("AI_GRADER_BATCH", "");
  vi.stubEnv("ANTHROPIC_GRADER_MODEL", "");
  db.grade.findUniqueOrThrow.mockResolvedValue({ attemptId: "a1", status: "PENDING" });
  db.attempt.findUniqueOrThrow.mockResolvedValue({
    code: "print(1)",
    status: "SUBMITTED",
    startedAt: new Date("2026-12-02T08:00:00Z"),
    finishedAt: new Date("2026-12-02T08:20:00Z"),
    courseId: null,
    course: null,
    problem: { statement: "讀入 n", languageId: "python-3" },
    messages: [
      { role: "STUDENT", content: "輸入是一個整數 n" },
      { role: "STUDENT", content: "用迴圈從 1 加到 n" },
    ],
    editEvents: [],
    runs: [],
  });
  db.grade.updateMany.mockResolvedValue({ count: 1 });
  db.$transaction.mockImplementation(async (operations: Promise<unknown>[]) => Promise.all(operations));
});

afterEach(() => vi.unstubAllEnvs());

describe("custom ids", () => {
  it("round-trips the grade id and the try", () => {
    expect(customIdFor("cmabc123", 2)).toBe("cmabc123_2");
    expect(parseCustomId("cmabc123_2")).toEqual({ gradeId: "cmabc123", attempt: 2 });
    expect(parseCustomId("nope")).toBeNull();
  });
});

describe("queueGrades", () => {
  it("puts pending grades in one Opus batch without fallbacks and records the batch id", async () => {
    const client = fakeClient({});
    expect(await queueGrades(["g1", "g2"], client)).toBe("batch_1");
    expect(client.created[0].map((request) => request.custom_id)).toEqual(["g1_1", "g2_1"]);
    const params = client.created[0][0].params as Record<string, unknown>;
    expect(params.model).toBe("claude-opus-5-5");
    expect(params).not.toHaveProperty("fallbacks");
    expect(db.grade.updateMany).toHaveBeenCalledWith({ where: { id: { in: ["g1", "g2"] }, status: "PENDING" }, data: { aiBatchId: "batch_1" } });
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ gradeId: "g1", action: "ai_queued" }) });
  });

  it("skips grades that are no longer pending", async () => {
    db.grade.findUniqueOrThrow.mockResolvedValue({ attemptId: "a1", status: "AI_GRADED" });
    const client = fakeClient({});
    expect(await queueGrades(["g1"], client)).toBeNull();
    expect(client.created).toHaveLength(0);
  });
});

describe("startGrading", () => {
  it("grades right away with fake replies (tests and CI)", async () => {
    vi.stubEnv("AI_PROVIDER", "fake");
    await startGrading(["g1"]);
    expect(db.grade.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "g1" }, data: expect.objectContaining({ status: "AI_GRADED" }) }));
    expect(db.gradeAuditLog.create).not.toHaveBeenCalledWith({ data: expect.objectContaining({ action: "ai_queued" }) });
  });
});

describe("collectGradeBatches", () => {
  beforeEach(() => {
    db.grade.findMany.mockResolvedValue([{ aiBatchId: "batch_9" }]);
  });

  it("leaves running batches alone", async () => {
    const client = fakeClient({}, false);
    expect(await collectGradeBatches(client)).toEqual({ waiting: 1, graded: 0, retried: 0, failed: 0 });
    expect(db.grade.updateMany).not.toHaveBeenCalled();
  });

  it("stores a valid result at batch price after claiming the grade", async () => {
    const client = fakeClient({ batch_9: [{ custom_id: "g1_1", result: { type: "succeeded", message: message(goodValue) } }] });
    expect(await collectGradeBatches(client)).toMatchObject({ graded: 1 });
    expect(db.grade.updateMany).toHaveBeenCalledWith({ where: { id: "g1", status: "PENDING", aiBatchId: "batch_9" }, data: { aiBatchId: null } });
    expect(db.grade.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "g1" }, data: expect.objectContaining({ status: "AI_GRADED", total: 75 }) }));
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: "ai_graded", detailJson: expect.objectContaining({ batch: true, model: "claude-opus-5-5", inputTokens: 3000, outputTokens: 500 }) }),
    });
  });

  it("skips a grade another collector already claimed", async () => {
    db.grade.updateMany.mockResolvedValueOnce({ count: 0 });
    const client = fakeClient({ batch_9: [{ custom_id: "g1_1", result: { type: "succeeded", message: message(goodValue) } }] });
    expect(await collectGradeBatches(client)).toMatchObject({ graded: 0, failed: 0 });
    expect(db.grade.update).not.toHaveBeenCalled();
  });

  it("sends a bad first reply back once with the validation errors", async () => {
    const client = fakeClient({ batch_9: [{ custom_id: "g1_1", result: { type: "succeeded", message: message({}) } }] });
    expect(await collectGradeBatches(client)).toMatchObject({ retried: 1 });
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ action: "ai_retried" }) });
    expect(client.created[0][0].custom_id).toBe("g1_2");
    expect(client.created[0][0].params.messages[0].content).toContain("格式不符");
  });

  it("logs a failure for a bad second reply or an expired request, leaving the grade pending", async () => {
    const client = fakeClient({
      batch_9: [
        { custom_id: "g1_2", result: { type: "succeeded", message: message({}) } },
        { custom_id: "g2_1", result: { type: "expired" } },
      ],
    });
    expect(await collectGradeBatches(client)).toMatchObject({ failed: 2, retried: 0 });
    expect(db.grade.update).not.toHaveBeenCalled();
    expect(db.gradeAuditLog.create).toHaveBeenCalledTimes(2);
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ gradeId: "g2", action: "ai_failed" }) });
  });

  it("does nothing when batches are off", async () => {
    vi.stubEnv("AI_GRADER_BATCH", "off");
    expect(await collectGradeBatches(fakeClient({}))).toEqual({ waiting: 0, graded: 0, retried: 0, failed: 0 });
    expect(db.grade.findMany).not.toHaveBeenCalled();
  });
});
