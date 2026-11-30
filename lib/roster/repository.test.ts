import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  rosterEntry: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), count: vi.fn(), updateMany: vi.fn(), update: vi.fn(), delete: vi.fn(), createMany: vi.fn() },
  rosterLog: { create: vi.fn(), count: vi.fn() },
  course: { findUnique: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { BIND_FAILURE_LIMIT, bindStudent, changeRosterEntry, generateJoinCode, importRoster, needsBinding, normalizeJoinCode } from "./repository";

const STUDENT = { id: "u1", email: "s@example.test" };
const input = { joinCode: "abc 234", studentNumber: "b11200001", name: "王 小明" };
const COURSE = { id: "c1", name: "程式設計", term: "115-1" };
const entry = { id: "r1", name: "王小明", userId: null as string | null };

type Where = { courseId_userId?: unknown; courseId_studentNumber?: { courseId: string; studentNumber: string } };

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (arg: unknown) => (typeof arg === "function" ? (arg as (client: typeof db) => unknown)(db) : Promise.all(arg as Promise<unknown>[])));
  db.rosterLog.count.mockResolvedValue(0);
  db.course.findUnique.mockImplementation(async ({ where }: { where: { joinCode: string } }) => (where.joinCode === "ABC234" ? COURSE : null));
  db.rosterEntry.findUnique.mockImplementation(async ({ where }: { where: Where }) =>
    where.courseId_studentNumber?.studentNumber === "B11200001" && where.courseId_studentNumber.courseId === "c1" ? entry : null,
  );
  db.rosterEntry.updateMany.mockResolvedValue({ count: 1 });
});

const loggedActions = () => db.rosterLog.create.mock.calls.map((call) => call[0].data.action);

describe("bindStudent", () => {
  it("joins the course the code belongs to when student number and name match a free entry", async () => {
    expect(await bindStudent(STUDENT, input)).toEqual({
      ok: true,
      membership: { courseId: "c1", courseName: "程式設計", term: "115-1", studentNumber: "B11200001", name: "王小明" },
    });
    expect(db.course.findUnique).toHaveBeenCalledWith({ where: { joinCode: "ABC234" }, select: expect.anything() });
    expect(db.rosterEntry.updateMany).toHaveBeenCalledWith({ where: { id: "r1", userId: null }, data: { userId: "u1", boundAt: expect.any(Date) } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "bound", courseId: "c1", studentNumber: "B11200001" });
  });

  it("gives the same answer for every mismatch and logs why", async () => {
    for (const attempt of [{ ...input, joinCode: "WRONG1" }, { ...input, studentNumber: "B99999999" }, { ...input, name: "王小名" }]) {
      expect(await bindStudent(STUDENT, attempt)).toEqual({ ok: false, reason: "mismatch" });
    }
    db.rosterEntry.findUnique.mockImplementation(async ({ where }: { where: Where }) => (where.courseId_studentNumber ? { ...entry, userId: "someone-else" } : null));
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "mismatch" });
    expect(db.rosterLog.create.mock.calls.map((call) => call[0].data.detailJson.why)).toEqual(["join_code", "not_on_roster", "name", "already_bound"]);
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });

  it("loses a race to another account without binding twice", async () => {
    db.rosterEntry.updateMany.mockResolvedValue({ count: 0 });
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "mismatch" });
    expect(loggedActions()).toEqual(["bind_failed"]);
  });

  it("is rate-limited after repeated failures and rejects empty input", async () => {
    db.rosterLog.count.mockResolvedValueOnce(BIND_FAILURE_LIMIT);
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "rate_limited" });
    expect(await bindStudent(STUDENT, { ...input, studentNumber: "學號" })).toEqual({ ok: false, reason: "invalid_input" });
    expect(await bindStudent(STUDENT, { ...input, joinCode: " " })).toEqual({ ok: false, reason: "invalid_input" });
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });

  it("returns the existing membership when the student already joined that course", async () => {
    db.rosterEntry.findUnique.mockImplementation(async ({ where }: { where: Where }) => (where.courseId_userId ? { studentNumber: "B11200001", name: "王小明" } : null));
    expect(await bindStudent(STUDENT, { ...input, studentNumber: "B2" })).toMatchObject({ ok: true, membership: { courseId: "c1", studentNumber: "B11200001" } });
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });
});

describe("needsBinding", () => {
  it("applies to students without any course", async () => {
    expect(await needsBinding({ id: "t1", role: "TEACHER" })).toBe(false);
    db.rosterEntry.count.mockResolvedValueOnce(0);
    expect(await needsBinding({ id: "u1", role: "STUDENT" })).toBe(true);
    db.rosterEntry.count.mockResolvedValueOnce(2);
    expect(await needsBinding({ id: "u1", role: "STUDENT" })).toBe(false);
  });
});

describe("join codes", () => {
  it("uses 6 characters without look-alikes and normalises what students type", () => {
    expect(generateJoinCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(generateJoinCode(() => 0)).toBe("AAAAAA");
    expect(normalizeJoinCode(" ａｂｃ 234")).toBe("ABC234");
  });
});

describe("teacher roster actions", () => {
  it("imports new students into the course, updates names and keeps the rest", async () => {
    db.rosterEntry.findMany.mockResolvedValue([
      { studentNumber: "B1", name: "舊名" },
      { studentNumber: "B2", name: "陳小華" },
    ]);
    const rows = [
      { studentNumber: "B1", name: "王小明" },
      { studentNumber: "B2", name: "陳小華" },
      { studentNumber: "B3", name: "林小美" },
    ];
    expect(await importRoster("c1", rows, "t@example.test")).toEqual({ created: 1, updated: 1, unchanged: 1 });
    expect(db.rosterEntry.findMany.mock.calls[0][0].where.courseId).toBe("c1");
    expect(db.rosterEntry.createMany).toHaveBeenCalledWith({ data: [{ studentNumber: "B3", name: "林小美", courseId: "c1" }], skipDuplicates: true });
    expect(db.rosterEntry.update).toHaveBeenCalledWith({ where: { courseId_studentNumber: { courseId: "c1", studentNumber: "B1" } }, data: { name: "王小明" } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "imported", courseId: "c1" });
  });

  it("only changes entries of the given course", async () => {
    db.rosterEntry.findFirst.mockResolvedValueOnce({ studentNumber: "B1", user: { email: "s@example.test" } });
    expect(await changeRosterEntry("c1", "r1", "unbind", "t@example.test")).toBe(true);
    expect(db.rosterEntry.findFirst.mock.calls[0][0].where).toEqual({ id: "r1", courseId: "c1" });
    expect(db.rosterEntry.update).toHaveBeenCalledWith({ where: { id: "r1" }, data: { userId: null, boundAt: null } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "unbound", courseId: "c1", detailJson: { previousEmail: "s@example.test" } });
    db.rosterEntry.findFirst.mockResolvedValueOnce(null);
    expect(await changeRosterEntry("other", "r1", "remove", "t@example.test")).toBe(false);
    expect(db.rosterEntry.delete).not.toHaveBeenCalled();
  });
});
