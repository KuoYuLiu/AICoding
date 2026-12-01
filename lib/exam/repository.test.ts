import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), findFirst: vi.fn(), findUniqueOrThrow: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
  courseProblem: { findUnique: vi.fn(), updateMany: vi.fn() },
  examEvent: { findFirst: vi.fn(), create: vi.fn() },
  grade: { findFirst: vi.fn(), create: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { parseAssignmentSettings, recordLeave, unlockAttempt } from "./repository";

const NOW = new Date("2026-12-10T02:00:00Z");
const open = { userId: "u1", status: "IN_PROGRESS", courseId: "c1", problemId: "p1", leaveCount: 0 };

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation(async (arg: unknown) => (typeof arg === "function" ? arg(db) : Promise.all(arg as Promise<unknown>[])));
  db.attempt.findUnique.mockResolvedValue(open);
  db.courseProblem.findUnique.mockResolvedValue({ mode: "EXAM", leaveLimit: 3 });
  db.examEvent.findFirst.mockResolvedValue(null);
  db.attempt.updateMany.mockResolvedValue({ count: 1 });
  db.grade.create.mockResolvedValue({ id: "g2" });
});

describe("parseAssignmentSettings", () => {
  it("accepts homework or exam with a limit of 1–20, a test weight of 0–100 and an optional end time", () => {
    expect(parseAssignmentSettings({ mode: "EXAM", leaveLimit: 2 })).toEqual({ mode: "EXAM", leaveLimit: 2, testWeight: 30, endsAt: null });
    expect(parseAssignmentSettings({ mode: "HOMEWORK" })).toEqual({ mode: "HOMEWORK", leaveLimit: 3, testWeight: 30, endsAt: null });
    expect(parseAssignmentSettings({ mode: "EXAM", testWeight: 40, endsAt: "2026-12-10T03:00:00.000Z" })).toEqual({
      mode: "EXAM",
      leaveLimit: 3,
      testWeight: 40,
      endsAt: new Date("2026-12-10T03:00:00.000Z"),
    });
    expect(parseAssignmentSettings({ mode: "EXAM", testWeight: 101 })).toBeNull();
    expect(parseAssignmentSettings({ mode: "EXAM", endsAt: "next week" })).toBeNull();
    expect(parseAssignmentSettings({ mode: "EXAM", leaveLimit: 0 })).toBeNull();
    expect(parseAssignmentSettings({ mode: "EXAM", leaveLimit: 2.5 })).toBeNull();
    expect(parseAssignmentSettings({ mode: "QUIZ" })).toBeNull();
  });
});

describe("recordLeave", () => {
  it("only counts the student's own open exam attempt", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, userId: "u2" });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, status: "LOCKED" });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "closed" });
    db.courseProblem.findUnique.mockResolvedValueOnce({ mode: "HOMEWORK", leaveLimit: 3 });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_exam" });
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, courseId: null });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_exam" });
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
  });

  it("counts a leave and records the event", async () => {
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({ leaveCount: 1 });
    expect(await recordLeave("a1", "u1", "blur", NOW)).toEqual({ ok: true, leaveCount: 1, leaveLimit: 3, locked: false, counted: true });
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "blur", createdAt: NOW } });
    expect(db.grade.create).not.toHaveBeenCalled();
  });

  it("counts events within two seconds as one leave", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, leaveCount: 1 });
    db.examEvent.findFirst.mockResolvedValueOnce({ createdAt: new Date(NOW.getTime() - 500) });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: true, leaveCount: 1, leaveLimit: 3, locked: false, counted: false });
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
  });

  it("locks the attempt with a confirmed 0-point grade at the limit", async () => {
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({ leaveCount: 3 });
    db.grade.findFirst.mockResolvedValueOnce({ version: 1 });
    expect(await recordLeave("a1", "u1", "fullscreen_exit", NOW)).toEqual({ ok: true, leaveCount: 3, leaveLimit: 3, locked: true, counted: true });
    expect(db.attempt.update).toHaveBeenCalledWith({ where: { id: "a1" }, data: { status: "LOCKED", finishedAt: NOW } });
    expect(db.grade.create).toHaveBeenCalledWith({ data: { attemptId: "a1", version: 2, status: "TEACHER_CONFIRMED", total: 0 }, select: { id: true } });
    expect(db.gradeAuditLog.create.mock.calls[0][0].data).toMatchObject({ gradeId: "g2", actorEmail: "system", action: "exam_locked" });
  });
});

describe("unlockAttempt", () => {
  it("reopens a locked attempt in the teacher's course", async () => {
    db.attempt.findFirst.mockResolvedValueOnce(null);
    expect(await unlockAttempt("a1", "t2", "t2@example.test")).toBe("not_found");
    db.attempt.findFirst.mockResolvedValueOnce({ status: "COMPLETED" });
    expect(await unlockAttempt("a1", "t1", "t@example.test")).toBe("not_locked");
    db.attempt.findFirst.mockResolvedValueOnce({ status: "LOCKED" });
    db.grade.findFirst.mockResolvedValueOnce({ id: "g1", status: "PUBLISHED" });
    expect(await unlockAttempt("a1", "t1", "t@example.test")).toBe("not_locked");

    db.attempt.findFirst.mockResolvedValueOnce({ status: "LOCKED" });
    db.grade.findFirst.mockResolvedValueOnce({ id: "g1", status: "TEACHER_CONFIRMED" });
    expect(await unlockAttempt("a1", "t1", "t@example.test")).toBe("ok");
    expect(db.attempt.update).toHaveBeenCalledWith({ where: { id: "a1" }, data: { status: "IN_PROGRESS", finishedAt: null, leaveCount: 0 } });
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "unlocked", actor: "t@example.test" } });
    expect(db.gradeAuditLog.create.mock.calls[0][0].data).toMatchObject({ gradeId: "g1", action: "exam_unlocked" });
  });
});
