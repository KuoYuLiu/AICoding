import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => {
  const tx = { grade: { findFirst: vi.fn(), create: vi.fn() }, gradeAuditLog: { create: vi.fn() } };
  return {
    tx,
    $transaction: vi.fn((run: (client: typeof tx) => unknown) => run(tx)),
    grade: { findUnique: vi.fn() },
    gradeAuditLog: { findFirst: vi.fn() },
  };
});
const gradeVersion = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ getDb: () => db }));
vi.mock("@/lib/ai/grader", () => ({ gradeVersion, createGraderModel: () => ({}) }));

import { latestPerAttempt, planRegrade, regradeWithCurrentRules, RULES_REGRADE_ACTION, type RegradeCandidate } from "./rules-regrade";

const base: RegradeCandidate = {
  gradeId: "g1",
  attemptId: "a1",
  version: 1,
  status: "AI_GRADED",
  hasResult: true,
  queued: false,
  attemptStatus: "COMPLETED",
  teacherEdited: false,
  teacherRequested: false,
};

describe("planRegrade", () => {
  it("regrades an AI grade nobody touched", () => {
    expect(planRegrade(base)).toEqual({ action: "regrade" });
  });
  it("never touches a published grade", () => {
    expect(planRegrade({ ...base, status: "PUBLISHED" }, { includeConfirmed: true, includeEdited: true })).toEqual({ action: "skip", reason: "published" });
  });
  it("retries a failed pending grade but leaves one waiting in a batch", () => {
    expect(planRegrade({ ...base, status: "PENDING", hasResult: false })).toEqual({ action: "retry" });
    expect(planRegrade({ ...base, status: "PENDING", hasResult: false, queued: true })).toEqual({ action: "skip", reason: "queued" });
  });
  it("skips locked exams and 0-point grades without an AI result", () => {
    expect(planRegrade({ ...base, attemptStatus: "LOCKED", status: "TEACHER_CONFIRMED", hasResult: false })).toEqual({ action: "skip", reason: "locked" });
    expect(planRegrade({ ...base, status: "TEACHER_CONFIRMED", hasResult: false }, { includeConfirmed: true })).toEqual({ action: "skip", reason: "no_result" });
  });
  it("leaves teacher work alone unless asked", () => {
    expect(planRegrade({ ...base, status: "TEACHER_CONFIRMED" })).toEqual({ action: "skip", reason: "confirmed" });
    expect(planRegrade({ ...base, status: "TEACHER_CONFIRMED" }, { includeConfirmed: true })).toEqual({ action: "regrade" });
    expect(planRegrade({ ...base, teacherEdited: true })).toEqual({ action: "skip", reason: "edited" });
    expect(planRegrade({ ...base, teacherRequested: true })).toEqual({ action: "skip", reason: "edited" });
    expect(planRegrade({ ...base, teacherEdited: true }, { includeEdited: true })).toEqual({ action: "regrade" });
  });
});

describe("latestPerAttempt", () => {
  it("keeps each attempt's newest version in any order", () => {
    const rows = [
      { attemptId: "a", version: 2, id: "a2" },
      { attemptId: "a", version: 1, id: "a1" },
      { attemptId: "b", version: 1, id: "b1" },
      { attemptId: "b", version: 3, id: "b3" },
      { attemptId: "b", version: 2, id: "b2" },
    ];
    expect(latestPerAttempt(rows).map((row) => row.id)).toEqual(["a2", "b3"]);
  });
});

describe("regradeWithCurrentRules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.tx.grade.findFirst.mockResolvedValue({ id: "g1", status: "AI_GRADED" });
    db.tx.grade.create.mockResolvedValue({ id: "g2" });
    gradeVersion.mockResolvedValue({ total: 80 });
    db.grade.findUnique.mockResolvedValue({ status: "PUBLISHED", total: 80 });
    db.gradeAuditLog.findFirst.mockResolvedValue({ action: "auto_published" });
  });

  it("adds a new version, records why, and grades it as an automatic grade", async () => {
    const result = await regradeWithCurrentRules(base, "regrade");
    expect(db.tx.grade.create).toHaveBeenCalledWith({ data: { attemptId: "a1", version: 2, status: "PENDING" }, select: { id: true } });
    expect(db.tx.gradeAuditLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ gradeId: "g1", action: RULES_REGRADE_ACTION }) });
    // No teacher note: a note would hold the grade back from auto-publish.
    expect(gradeVersion).toHaveBeenCalledWith("g2", expect.anything(), null, { automatic: true });
    expect(result).toEqual({ ok: true, gradeId: "g2", total: 80, status: "PUBLISHED", autoPublish: "published" });
  });

  it("does nothing when the grade changed since it was listed", async () => {
    db.tx.grade.findFirst.mockResolvedValue({ id: "g9", status: "AI_GRADED" });
    const result = await regradeWithCurrentRules(base, "regrade");
    expect(result.ok).toBe(false);
    expect(db.tx.grade.create).not.toHaveBeenCalled();
    expect(gradeVersion).not.toHaveBeenCalled();
  });

  it("retries the pending version itself and reports a held grade", async () => {
    db.grade.findUnique.mockResolvedValue({ status: "AI_GRADED", total: 95 });
    db.gradeAuditLog.findFirst.mockResolvedValue({ action: "auto_publish_held" });
    const result = await regradeWithCurrentRules(base, "retry");
    expect(db.$transaction).not.toHaveBeenCalled();
    expect(gradeVersion).toHaveBeenCalledWith("g1", expect.anything(), null, { automatic: true });
    expect(result.autoPublish).toBe("held");
  });

  it("reports off when the assignment does not apply AI grades directly", async () => {
    db.grade.findUnique.mockResolvedValue({ status: "AI_GRADED", total: 70 });
    db.gradeAuditLog.findFirst.mockResolvedValue(null);
    expect((await regradeWithCurrentRules(base, "regrade")).autoPublish).toBe("off");
  });
});
