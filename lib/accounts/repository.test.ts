import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  courseStaff: { deleteMany: vi.fn() },
  accountLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { changeRole, importAccounts, listAccounts } from "./repository";

const ADMIN = { id: "a1", email: "admin@gmail.com" };

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (client: typeof db) => unknown) => fn(db));
  vi.stubEnv("ADMIN_EMAILS", "root@gmail.com");
});
afterEach(() => vi.unstubAllEnvs());

describe("importAccounts", () => {
  it("creates new accounts, updates others, and never changes the administrator's own role", async () => {
    db.user.findMany.mockResolvedValueOnce([
      { id: "t1", email: "t1@gmail.com", name: "舊名", role: "STUDENT" },
      { id: "t2", email: "t2@gmail.com", name: "林老師", role: "TEACHER" },
      { id: "a1", email: "admin@gmail.com", name: "管理者", role: "ADMIN" },
      { id: "r1", email: "root@gmail.com", name: null, role: "ADMIN" },
    ]);
    const result = await importAccounts(
      [
        { email: "new@gmail.com", name: "新助教", role: "TA" },
        { email: "t1@gmail.com", name: "王老師", role: "TEACHER" },
        { email: "t2@gmail.com", name: null, role: "TEACHER" },
        { email: "admin@gmail.com", name: null, role: "TA" },
        { email: "root@gmail.com", name: null, role: "TEACHER" },
      ],
      ADMIN,
    );
    expect(result).toEqual({
      created: 1,
      updated: 1,
      unchanged: 3,
      skipped: [
        { email: "admin@gmail.com", reason: "不能變更自己的角色" },
        { email: "root@gmail.com", reason: "由 ADMIN_EMAILS 指定為系統管理者" },
      ],
    });
    expect(db.user.create).toHaveBeenCalledWith({ data: { email: "new@gmail.com", name: "新助教", role: "TA" } });
    expect(db.user.update).toHaveBeenCalledTimes(1);
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "t1" }, data: { role: "TEACHER", name: "王老師" } });
    expect(db.accountLog.create).toHaveBeenCalledTimes(2);
    expect(db.accountLog.create.mock.calls[1][0].data).toMatchObject({ actorEmail: "admin@gmail.com", targetEmail: "t1@gmail.com", action: "role_changed", detailJson: { from: "STUDENT", to: "TEACHER" } });
  });
});

describe("changeRole", () => {
  it("refuses the administrator's own account and ADMIN_EMAILS accounts", async () => {
    expect(await changeRole("a1", "TEACHER", ADMIN)).toBe("self");
    db.user.findUnique.mockResolvedValueOnce({ email: "root@gmail.com", role: "ADMIN" });
    expect(await changeRole("r1", "TEACHER", ADMIN)).toBe("fixed_by_env");
    db.user.findUnique.mockResolvedValueOnce(null);
    expect(await changeRole("x", "TEACHER", ADMIN)).toBe("not_found");
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it("changes a role, and removing staff rights also removes assistant assignments", async () => {
    db.user.findUnique.mockResolvedValueOnce({ email: "ta@gmail.com", role: "TA" });
    expect(await changeRole("ta", "STUDENT", ADMIN)).toBe("ok");
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "ta" }, data: { role: "STUDENT" } });
    expect(db.courseStaff.deleteMany).toHaveBeenCalledWith({ where: { userId: "ta" } });
    expect(db.accountLog.create.mock.calls[0][0].data).toMatchObject({ action: "role_changed", detailJson: { from: "TA", to: "STUDENT" } });

    db.user.findUnique.mockResolvedValueOnce({ email: "t@gmail.com", role: "TEACHER" });
    expect(await changeRole("t", "ADMIN", ADMIN)).toBe("ok");
    expect(db.courseStaff.deleteMany).toHaveBeenCalledTimes(1);
  });
});

describe("listAccounts", () => {
  it("lists staff with course counts and marks ADMIN_EMAILS accounts", async () => {
    db.user.findMany.mockResolvedValueOnce([
      { id: "r1", email: "root@gmail.com", name: null, role: "ADMIN", lastSignInAt: null, _count: { ownedCourses: 0, staffOf: 0 } },
      { id: "t1", email: "t1@gmail.com", name: "王老師", role: "TEACHER", lastSignInAt: new Date("2026-12-01T01:00:00Z"), _count: { ownedCourses: 2, staffOf: 1 } },
    ]);
    expect(await listAccounts()).toEqual([
      { id: "r1", email: "root@gmail.com", name: null, role: "ADMIN", lastSignInAt: null, ownedCourses: 0, assistingCourses: 0, fixedByEnv: true },
      { id: "t1", email: "t1@gmail.com", name: "王老師", role: "TEACHER", lastSignInAt: "2026-12-01T01:00:00.000Z", ownedCourses: 2, assistingCourses: 1, fixedByEnv: false },
    ]);
    expect(db.user.findMany.mock.calls[0][0].where).toEqual({ role: { not: "STUDENT" } });
  });
});
