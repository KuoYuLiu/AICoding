import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { upsert: vi.fn(), update: vi.fn(), findUnique: vi.fn(), count: vi.fn() },
  accountLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { currentRole, recordSignIn } from "./session";

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (client: typeof db) => unknown) => fn(db));
});
afterEach(() => vi.unstubAllEnvs());

describe("recordSignIn", () => {
  it("creates the account as a student or finds the imported one, keeping the imported name", async () => {
    db.user.upsert.mockResolvedValueOnce({ id: "u1", name: "王老師" });
    expect(await recordSignIn({ email: "Wang@Gmail.com", name: "Ming Wang", image: null })).toBe("u1");
    expect(db.user.upsert.mock.calls[0][0]).toMatchObject({ where: { email: "wang@gmail.com" }, create: { email: "wang@gmail.com", name: "Ming Wang" } });
    expect(db.user.upsert.mock.calls[0][0].update).not.toHaveProperty("role");
    expect(db.user.update).not.toHaveBeenCalled();

    db.user.upsert.mockResolvedValueOnce({ id: "u2", name: null });
    await recordSignIn({ email: "new@gmail.com", name: "New", image: null });
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "u2" }, data: { name: "New" } });
  });
});

describe("currentRole", () => {
  it("reads the role from the database", async () => {
    db.user.findUnique.mockResolvedValueOnce({ email: "ta@gmail.com", role: "TA" });
    expect(await currentRole("u1")).toBe("TA");
    db.user.findUnique.mockResolvedValueOnce(null);
    expect(await currentRole("gone")).toBeNull();
    expect(db.user.update).not.toHaveBeenCalled();
  });

  it("makes the stage 0 teacher the first administrator and logs it", async () => {
    vi.stubEnv("TEACHER_EMAILS", "caspar@gmail.com");
    db.user.findUnique.mockResolvedValueOnce({ email: "caspar@gmail.com", role: "TEACHER" });
    db.user.count.mockResolvedValueOnce(0);
    expect(await currentRole("u1")).toBe("ADMIN");
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "u1" }, data: { role: "ADMIN" } });
    expect(db.accountLog.create.mock.calls[0][0].data).toMatchObject({ actorEmail: "environment", targetEmail: "caspar@gmail.com", action: "role_changed" });

    // Once an administrator exists, the list only lifts students to teachers.
    db.user.findUnique.mockResolvedValueOnce({ email: "caspar@gmail.com", role: "TEACHER" });
    db.user.count.mockResolvedValueOnce(1);
    expect(await currentRole("u1")).toBe("TEACHER");
  });
});
