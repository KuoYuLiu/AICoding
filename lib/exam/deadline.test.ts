import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  courseProblem: { findMany: vi.fn() },
  attempt: { findMany: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn() },
  examEvent: { create: vi.fn() },
  grade: { findFirst: vi.fn(), create: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
const finishAttempt = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ getDb: () => db }));
vi.mock("@/lib/attempts/finish", () => ({ finishAttempt }));

import { closeEndedAssignments } from "./deadline";

const NOW = new Date("2026-12-10T03:00:05Z");
const END = new Date("2026-12-10T03:00:00Z");

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
  db.courseProblem.findMany.mockResolvedValue([{ courseId: "c1", problemId: "p1", assignment: { endsAt: END } }]);
  db.attempt.updateMany.mockResolvedValue({ count: 1 });
  db.grade.create.mockResolvedValue({ id: "g0" });
});

describe("closeEndedAssignments", () => {
  it("does nothing when no assignment has ended", async () => {
    db.courseProblem.findMany.mockResolvedValueOnce([]);
    expect(await closeEndedAssignments({ courseIds: ["c1"] }, NOW)).toEqual({ closed: 0, pending: [] });
    expect(db.attempt.findMany).not.toHaveBeenCalled();
    expect(db.courseProblem.findMany.mock.calls[0][0].where).toEqual({ assignment: { endsAt: { lte: NOW } }, courseId: { in: ["c1"] } });
  });

  it("finishes answered attempts for AI grading, at the end time", async () => {
    db.attempt.findMany.mockResolvedValueOnce([{ id: "a1", courseId: "c1", problemId: "p1", code: "n = int(input())", _count: { runs: 0 } }]);
    finishAttempt.mockResolvedValueOnce({ ok: true, status: "INCOMPLETE", gradeId: "g1" });
    expect(await closeEndedAssignments({ userId: "u1" }, NOW)).toEqual({ closed: 1, pending: ["g1"] });
    expect(finishAttempt).toHaveBeenCalledWith("a1", null, END);
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "time_up", createdAt: END } });
    expect(db.attempt.findMany.mock.calls[0][0].where).toMatchObject({ status: "IN_PROGRESS", userId: "u1", OR: [{ courseId: "c1", problemId: "p1" }] });
  });

  it("gives an unanswered attempt a confirmed 0 without AI grading", async () => {
    db.attempt.findMany.mockResolvedValueOnce([{ id: "a2", courseId: "c1", problemId: "p1", code: "  \n", _count: { runs: 0 } }]);
    expect(await closeEndedAssignments({}, NOW)).toEqual({ closed: 1, pending: [] });
    expect(finishAttempt).not.toHaveBeenCalled();
    expect(db.attempt.updateMany).toHaveBeenCalledWith({ where: { id: "a2", status: "IN_PROGRESS" }, data: { status: "INCOMPLETE", finishedAt: END } });
    expect(db.grade.create).toHaveBeenCalledWith({ data: { attemptId: "a2", version: 1, status: "TEACHER_CONFIRMED", total: 0 }, select: { id: true } });
    expect(db.gradeAuditLog.create.mock.calls[0][0].data).toMatchObject({ gradeId: "g0", action: "exam_no_answer" });
  });

  it("gives 0 when the editor still holds only the problem's starter code", async () => {
    db.attempt.findMany.mockResolvedValueOnce([{ id: "a4", courseId: "c1", problemId: "p1", code: "x = 1\n", starterCode: "x = 1\n", _count: { runs: 0 } }]);
    expect(await closeEndedAssignments({}, NOW)).toEqual({ closed: 1, pending: [] });
    expect(finishAttempt).not.toHaveBeenCalled();
  });

  it("treats a submission as an answer even when the code was cleared", async () => {
    db.attempt.findMany.mockResolvedValueOnce([{ id: "a3", courseId: "c1", problemId: "p1", code: "", _count: { runs: 1 } }]);
    finishAttempt.mockResolvedValueOnce({ ok: true, status: "INCOMPLETE", gradeId: "g3" });
    expect(await closeEndedAssignments({}, NOW)).toEqual({ closed: 1, pending: ["g3"] });
  });

  it("closes the assigned problem when asked about one of its self-study review problems", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ reviewOfId: "a1" });
    db.attempt.findMany.mockResolvedValueOnce([]);
    await closeEndedAssignments({ attemptId: "r1" }, NOW);
    expect(db.attempt.findMany.mock.calls[0][0].where).toMatchObject({ id: "a1" });
  });
});
