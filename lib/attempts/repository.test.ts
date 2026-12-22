import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
  problem: { findUnique: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { getAttemptView, getOrCreateAttempt } from "./repository";

const fresh = { id: "a1", problemId: "p1", status: "IN_PROGRESS", code: "", starterCode: null, stage: 1, updatedAt: new Date(0), leaveCount: 0, keyPoints: null };
const STARTER = "def add(a, b):\n    return a - b\n";

beforeEach(() => {
  vi.resetAllMocks();
  db.problem.findUnique.mockResolvedValue({ starterCode: STARTER, statement: "", languageId: "python-3" });
  db.attempt.updateMany.mockResolvedValue({ count: 1 });
});

describe("starter code", () => {
  it("fills a new attempt", async () => {
    db.attempt.findFirst.mockResolvedValue(null);
    db.attempt.create.mockResolvedValue(fresh);
    expect((await getOrCreateAttempt("u1", "p1", "c1")).code).toBe(STARTER);
    // The database checks again that nothing was typed or run in the meantime.
    expect(db.attempt.updateMany).toHaveBeenCalledWith({
      where: { id: "a1", status: "IN_PROGRESS", code: "", editEvents: { none: { source: "editor" } }, runs: { none: {} } },
      data: { code: STARTER, starterCode: STARTER },
    });
  });

  it("fills an untouched attempt opened earlier, review problems included, and follows the author's changes", async () => {
    db.attempt.findUnique.mockResolvedValue({ ...fresh, code: "old\n", starterCode: "old\n" });
    expect((await getAttemptView("a1"))?.code).toBe(STARTER);
  });

  it("keeps the student's code", async () => {
    db.attempt.findFirst.mockResolvedValue({ ...fresh, code: "n = 1", starterCode: STARTER });
    expect((await getOrCreateAttempt("u1", "p1", "c1")).code).toBe("n = 1");
    // Cleared on purpose: differs from the starter code it began with.
    db.attempt.findFirst.mockResolvedValue({ ...fresh, code: "", starterCode: STARTER });
    expect((await getOrCreateAttempt("u1", "p1", "c1")).code).toBe("");
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
    // Edited before, now empty: the guarded update matches nothing.
    db.attempt.findFirst.mockResolvedValue(fresh);
    db.attempt.updateMany.mockResolvedValue({ count: 0 });
    expect((await getOrCreateAttempt("u1", "p1", "c1")).code).toBe("");
  });

  it("leaves finished attempts and problems without starter code alone", async () => {
    db.attempt.findFirst.mockResolvedValue({ ...fresh, status: "INCOMPLETE" });
    await getOrCreateAttempt("u1", "p1", "c1");
    db.attempt.findFirst.mockResolvedValue(fresh);
    db.problem.findUnique.mockResolvedValue({ starterCode: null, statement: "讀入 n。", languageId: "python-3" });
    await getOrCreateAttempt("u1", "p1", "c1");
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
  });
});
