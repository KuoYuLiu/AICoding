import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  rosterEntry: { findUnique: vi.fn(), findMany: vi.fn(), updateMany: vi.fn(), update: vi.fn(), delete: vi.fn(), createMany: vi.fn() },
  rosterLog: { create: vi.fn(), count: vi.fn() },
  courseSetting: { findUnique: vi.fn(), upsert: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { bindStudent, changeRosterEntry, generateJoinCode, importRoster, joinCodesMatch, needsBinding, BIND_FAILURE_LIMIT } from "./repository";

const STUDENT = { id: "u1", email: "s@example.test" };
const input = { joinCode: "abc234", studentNumber: "b11200001", name: "王 小明" };
const entry = { id: "r1", name: "王小明", userId: null };

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (arg: unknown) => (typeof arg === "function" ? (arg as (client: typeof db) => unknown)(db) : Promise.all(arg as Promise<unknown>[])));
  db.courseSetting.findUnique.mockResolvedValue({ value: "ABC234" });
  db.rosterLog.count.mockResolvedValue(0);
  db.rosterEntry.findUnique.mockImplementation(async ({ where }: { where: { userId?: string; studentNumber?: string } }) =>
    where.userId ? null : where.studentNumber === "B11200001" ? entry : null,
  );
  db.rosterEntry.updateMany.mockResolvedValue({ count: 1 });
});

const loggedActions = () => db.rosterLog.create.mock.calls.map((call) => call[0].data.action);

describe("bindStudent", () => {
  it("binds when join code, student number and name match an unbound entry", async () => {
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: true, studentNumber: "B11200001", name: "王小明" });
    expect(db.rosterEntry.updateMany).toHaveBeenCalledWith({ where: { id: "r1", userId: null }, data: { userId: "u1", boundAt: expect.any(Date) } });
    expect(loggedActions()).toEqual(["bound"]);
  });

  it("gives the same answer for every mismatch and logs why", async () => {
    const cases = [
      { ...input, joinCode: "WRONG1" },
      { ...input, studentNumber: "B99999999" },
      { ...input, name: "王小名" },
    ];
    for (const attempt of cases) expect(await bindStudent(STUDENT, attempt)).toEqual({ ok: false, reason: "mismatch" });
    db.rosterEntry.findUnique.mockImplementation(async ({ where }: { where: { userId?: string } }) => (where.userId ? null : { ...entry, userId: "someone-else" }));
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "mismatch" });
    expect(db.rosterLog.create.mock.calls.map((call) => call[0].data.detailJson.why)).toEqual(["join_code", "not_on_roster", "name", "already_bound"]);
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });

  it("loses a race to another account without binding twice", async () => {
    db.rosterEntry.updateMany.mockResolvedValue({ count: 0 });
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "mismatch" });
    expect(loggedActions()).toEqual(["bind_failed"]);
  });

  it("is closed without a join code and rate-limited after repeated failures", async () => {
    db.courseSetting.findUnique.mockResolvedValueOnce(null);
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "closed" });
    db.rosterLog.count.mockResolvedValueOnce(BIND_FAILURE_LIMIT);
    expect(await bindStudent(STUDENT, input)).toEqual({ ok: false, reason: "rate_limited" });
    expect(await bindStudent(STUDENT, { ...input, studentNumber: "學號" })).toEqual({ ok: false, reason: "invalid_input" });
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });

  it("returns the existing binding instead of binding again", async () => {
    db.rosterEntry.findUnique.mockResolvedValueOnce({ studentNumber: "B11200001", name: "王小明" });
    expect(await bindStudent(STUDENT, { ...input, studentNumber: "B2" })).toEqual({ ok: true, studentNumber: "B11200001", name: "王小明" });
    expect(db.rosterEntry.updateMany).not.toHaveBeenCalled();
  });
});

describe("needsBinding", () => {
  it("applies to students only", async () => {
    expect(await needsBinding({ id: "t1", role: "TEACHER" })).toBe(false);
    expect(await needsBinding({ id: "u1", role: "STUDENT" })).toBe(true);
    db.rosterEntry.findUnique.mockResolvedValueOnce({ studentNumber: "B1", name: "王小明" });
    expect(await needsBinding({ id: "u1", role: "STUDENT" })).toBe(false);
  });
});

describe("join codes", () => {
  it("uses 6 characters without look-alikes and matches loosely", () => {
    expect(generateJoinCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(generateJoinCode(() => 0)).toBe("AAAAAA");
    expect(joinCodesMatch(" abc 234", "ABC234")).toBe(true);
    expect(joinCodesMatch("", "ABC234")).toBe(false);
  });
});

describe("teacher actions", () => {
  it("imports new students, updates names and keeps the rest", async () => {
    db.rosterEntry.findMany.mockResolvedValue([
      { studentNumber: "B1", name: "舊名" },
      { studentNumber: "B2", name: "陳小華" },
    ]);
    const summary = await importRoster(
      [
        { studentNumber: "B1", name: "王小明" },
        { studentNumber: "B2", name: "陳小華" },
        { studentNumber: "B3", name: "林小美" },
      ],
      "t@example.test",
    );
    expect(summary).toEqual({ created: 1, updated: 1, unchanged: 1 });
    expect(db.rosterEntry.createMany).toHaveBeenCalledWith({ data: [{ studentNumber: "B3", name: "林小美" }], skipDuplicates: true });
    expect(db.rosterEntry.update).toHaveBeenCalledWith({ where: { studentNumber: "B1" }, data: { name: "王小明" } });
    expect(loggedActions()).toEqual(["imported"]);
  });

  it("unbinds and logs the previous account", async () => {
    db.rosterEntry.findUnique.mockResolvedValueOnce({ studentNumber: "B1", user: { email: "s@example.test" } });
    expect(await changeRosterEntry("r1", "unbind", "t@example.test")).toBe(true);
    expect(db.rosterEntry.update).toHaveBeenCalledWith({ where: { id: "r1" }, data: { userId: null, boundAt: null } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "unbound", studentNumber: "B1", detailJson: { previousEmail: "s@example.test" } });
    db.rosterEntry.findUnique.mockResolvedValueOnce(null);
    expect(await changeRosterEntry("missing", "remove", "t@example.test")).toBe(false);
  });
});
