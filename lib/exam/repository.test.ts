import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), findUniqueOrThrow: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
  course: { findFirst: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
  examEvent: { findFirst: vi.fn(), create: vi.fn() },
  grade: { findFirst: vi.fn(), create: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { listLockedAttempts, recordIntegrity, recordLeave, unlockAttempt } from "./repository";

const NOW = new Date("2026-12-10T02:00:00Z");
const open = { userId: "u1", status: "IN_PROGRESS", courseId: "c1", problemId: "p1", leaveCount: 0 };

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation(async (arg: unknown) => (typeof arg === "function" ? arg(db) : Promise.all(arg as Promise<unknown>[])));
  db.attempt.findUnique.mockResolvedValue(open);
  db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM", leaveLimit: 3, testWeight: 30, endsAt: null } });
  db.examEvent.findFirst.mockResolvedValue(null);
  db.attempt.updateMany.mockResolvedValue({ count: 1 });
  db.grade.create.mockResolvedValue({ id: "g2" });
});

describe("recordLeave", () => {
  it("only counts the student's own open exam attempt", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, userId: "u2" });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, status: "LOCKED" });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "closed" });
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", leaveLimit: 3, testWeight: 30, endsAt: null } });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_exam" });
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, courseId: null });
    expect(await recordLeave("a1", "u1", "hidden", NOW)).toEqual({ ok: false, reason: "not_exam" });
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
  });

  it("counts in homework too when the teacher limited leaving", async () => {
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", leaveGuard: true, leaveLimit: 1, endsAt: null } });
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({ leaveCount: 1 });
    expect(await recordLeave("a1", "u1", "paste", NOW)).toMatchObject({ ok: true, leaveCount: 1, leaveLimit: 1, locked: true });
  });

  it("counts a leave and records the event", async () => {
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({ leaveCount: 1 });
    expect(await recordLeave("a1", "u1", "blur", NOW)).toEqual({ ok: true, leaveCount: 1, leaveLimit: 3, locked: false, counted: true });
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "blur", detail: null, createdAt: NOW } });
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

describe("recordIntegrity", () => {
  it("counts a finding as a violation where leaving is limited, with its detail", async () => {
    db.attempt.findUnique.mockResolvedValueOnce(open).mockResolvedValueOnce(open);
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({ leaveCount: 1 });
    expect(await recordIntegrity("a1", "u1", "tamper", "程式編輯器的禁止貼上失效", NOW)).toEqual({ ok: true, counted: true, leaveCount: 1, leaveLimit: 3, locked: false });
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "tamper", detail: "程式編輯器的禁止貼上失效", createdAt: NOW } });
  });

  it("only keeps the finding for the teacher in homework without a limit", async () => {
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", leaveGuard: false, leaveLimit: 3, endsAt: null } });
    expect(await recordIntegrity("a1", "u1", "automation", "navigator.webdriver 為 true", NOW)).toEqual({ ok: true, counted: false });
    expect(db.attempt.updateMany).not.toHaveBeenCalled();
    expect(db.examEvent.create).toHaveBeenCalledWith({ data: { attemptId: "a1", kind: "automation", detail: "navigator.webdriver 為 true", createdAt: NOW } });
  });

  it("does not record the same finding twice (a reload finds it again)", async () => {
    db.examEvent.findFirst.mockResolvedValueOnce({ id: "e1" });
    expect(await recordIntegrity("a1", "u1", "tamper", "作答畫面的禁止複製失效", NOW)).toEqual({ ok: true, counted: false });
    expect(db.examEvent.create).not.toHaveBeenCalled();
  });

  it("refuses someone else's or a finished attempt", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, userId: "u2" });
    expect(await recordIntegrity("a1", "u1", "tamper", "x", NOW)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce({ ...open, status: "COMPLETED" });
    expect(await recordIntegrity("a1", "u1", "tamper", "x", NOW)).toEqual({ ok: false, reason: "closed" });
  });

  it("does not let a leave just before hide a paste or a finding (different kinds count apart)", async () => {
    db.attempt.findUniqueOrThrow.mockResolvedValue({ leaveCount: 1 });
    await recordLeave("a1", "u1", "paste", NOW);
    expect(db.examEvent.findFirst.mock.lastCall?.[0].where).toEqual({ attemptId: "a1", kind: { in: ["paste"] } });
    await recordLeave("a1", "u1", "blur", NOW);
    expect(db.examEvent.findFirst.mock.lastCall?.[0].where).toEqual({ attemptId: "a1", kind: { in: ["hidden", "blur", "fullscreen_exit"] } });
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
    expect(db.attempt.findFirst.mock.calls[0][0].where).toEqual({ id: "a1", course: { ownerId: "t2" } });
  });

  it("lets an administrator unlock in any course, never a preview", async () => {
    db.attempt.findFirst.mockResolvedValueOnce(null);
    expect(await unlockAttempt("a1", null, "a@example.test")).toBe("not_found");
    expect(db.attempt.findFirst.mock.calls[0][0].where).toEqual({ id: "a1", courseId: { not: null } });
  });
});

describe("listLockedAttempts", () => {
  const row = (overrides: Record<string, unknown> = {}) => ({
    id: "a1",
    finishedAt: NOW,
    leaveCount: 3,
    user: { name: "Google 名", email: "s@example.test", roster: [{ studentNumber: "B001", name: "王小明" }] },
    problem: { title: "加總", courses: [{ order: 2, assignment: { id: "as1", title: "期中考", mode: "EXAM", leaveLimit: 3 } }] },
    examEvents: [{ kind: "blur" }, { kind: "locked" }, { kind: "unlocked" }, { kind: "hidden" }, { kind: "paste" }, { kind: "paste" }, { kind: "time_up" }, { kind: "locked" }],
    grades: [{ status: "TEACHER_CONFIRMED" }],
    ...overrides,
  });

  it("lists the course's locked attempts with what was counted since the last unlock", async () => {
    db.course.findFirst.mockResolvedValueOnce({ id: "c1" });
    db.attempt.findMany.mockResolvedValueOnce([row()]);
    expect(await listLockedAttempts({ id: "t1", role: "TEACHER" }, "c1")).toEqual([
      {
        attemptId: "a1",
        studentName: "王小明",
        studentNumber: "B001",
        problemTitle: "加總",
        problemOrder: 2,
        assignment: { id: "as1", title: "期中考", mode: "EXAM" },
        lockedAt: NOW.toISOString(),
        leaveCount: 3,
        leaveLimit: 3,
        violations: [
          { kind: "hidden", count: 1 },
          { kind: "paste", count: 2 },
        ],
        published: false,
      },
    ]);
    const query = db.attempt.findMany.mock.calls[0][0];
    expect(query.where).toEqual({ courseId: "c1", status: "LOCKED", reviewOfId: null });
    expect(db.course.findFirst.mock.calls[0][0].where).toEqual({ id: "c1", OR: [{ ownerId: "t1" }, { staff: { some: { userId: "t1" } } }] });
  });

  it("marks published zeros, which cannot be unlocked, and refuses other courses", async () => {
    db.course.findFirst.mockResolvedValueOnce({ id: "c1" });
    db.attempt.findMany.mockResolvedValueOnce([row({ grades: [{ status: "PUBLISHED" }], user: { name: null, email: "s@example.test", roster: [] }, problem: { title: "x", courses: [] } })]);
    const [item] = (await listLockedAttempts({ id: "t1", role: "TEACHER" }, "c1")) ?? [];
    expect(item).toMatchObject({ published: true, studentName: "s@example.test", studentNumber: null, assignment: null, leaveLimit: null });
    db.course.findFirst.mockResolvedValueOnce(null);
    expect(await listLockedAttempts({ id: "t9", role: "TEACHER" }, "c1")).toBeNull();
  });
});
