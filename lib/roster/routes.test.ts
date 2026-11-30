import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), bind: vi.fn(), importRoster: vi.fn(), setJoinCode: vi.fn(), change: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/roster/repository", () => ({
  bindStudent: mocks.bind,
  importRoster: mocks.importRoster,
  setJoinCode: mocks.setJoinCode,
  changeRosterEntry: mocks.change,
  generateJoinCode: () => "ABC234",
}));

import { POST as bind } from "@/app/api/roster/bind/route";
import { POST as roster } from "@/app/api/teacher/roster/route";
import { POST as entry } from "@/app/api/teacher/roster/[id]/route";

const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const STUDENT = { user: { id: "s1", email: "s@example.test", role: "STUDENT" } };
const TEACHER = { user: { id: "t1", email: "t@example.test", role: "TEACHER" } };

beforeEach(() => vi.clearAllMocks());

describe("POST /api/roster/bind", () => {
  it("is for signed-in students and maps outcomes", async () => {
    mocks.auth.mockResolvedValueOnce(null);
    expect((await bind(post({}))).status).toBe(401);
    mocks.auth.mockResolvedValueOnce(TEACHER);
    expect((await bind(post({}))).status).toBe(403);

    mocks.auth.mockResolvedValue(STUDENT);
    mocks.bind.mockResolvedValueOnce({ ok: false, reason: "rate_limited" });
    expect((await bind(post({ studentNumber: "B1", name: "王", joinCode: "X" }))).status).toBe(429);
    mocks.bind.mockResolvedValueOnce({ ok: true, studentNumber: "B1", name: "王小明" });
    const ok = await bind(post({ studentNumber: "B1", name: "王小明", joinCode: "ABC234", extra: 1 }));
    expect(ok.status).toBe(200);
    expect(mocks.bind).toHaveBeenLastCalledWith({ id: "s1", email: "s@example.test" }, { studentNumber: "B1", name: "王小明", joinCode: "ABC234" });
  });
});

describe("teacher roster routes", () => {
  it("are for teachers only", async () => {
    mocks.auth.mockResolvedValue(STUDENT);
    expect((await roster(post({ action: "import", text: "B1,王" }))).status).toBe(403);
    expect((await entry(post({ action: "unbind" }), { params: Promise.resolve({ id: "r1" }) })).status).toBe(403);
    expect(mocks.importRoster).not.toHaveBeenCalled();
    expect(mocks.change).not.toHaveBeenCalled();
  });

  it("imports a valid list and rejects one with errors", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    const bad = await roster(post({ action: "import", text: "B1,王小明\nB2" }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).lines).toEqual([{ line: 2, message: "缺少姓名" }]);
    expect(mocks.importRoster).not.toHaveBeenCalled();

    mocks.importRoster.mockResolvedValueOnce({ created: 1, updated: 0, unchanged: 0 });
    const ok = await roster(post({ action: "import", text: "學號,姓名\nB1,王小明" }));
    expect(await ok.json()).toEqual({ created: 1, updated: 0, unchanged: 0 });
    expect(mocks.importRoster).toHaveBeenCalledWith([{ studentNumber: "B1", name: "王小明" }], "t@example.test");
  });

  it("sets and clears the join code, and unbinds", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    expect(await (await roster(post({ action: "join_code", mode: "generate" }))).json()).toEqual({ joinCode: "ABC234" });
    expect(await (await roster(post({ action: "join_code", mode: "clear" }))).json()).toEqual({ joinCode: null });
    expect(mocks.setJoinCode.mock.calls).toEqual([
      ["ABC234", "t@example.test"],
      [null, "t@example.test"],
    ]);
    mocks.change.mockResolvedValueOnce(true);
    expect((await entry(post({ action: "unbind" }), { params: Promise.resolve({ id: "r1" }) })).status).toBe(200);
    expect((await entry(post({ action: "nope" }), { params: Promise.resolve({ id: "r1" }) })).status).toBe(400);
  });
});
