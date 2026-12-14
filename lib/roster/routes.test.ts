import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  bind: vi.fn(),
  joinWithCode: vi.fn(),
  importRoster: vi.fn(),
  change: vi.fn(),
  getCourse: vi.fn(),
  createCourse: vi.fn(),
  setJoinCode: vi.fn(),
}));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/roster/repository", () => ({ bindStudent: mocks.bind, joinWithCode: mocks.joinWithCode, importRoster: mocks.importRoster, changeRosterEntry: mocks.change }));
vi.mock("@/lib/courses/repository", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/courses/repository")>()),
  getStaffCourse: mocks.getCourse,
  createCourse: mocks.createCourse,
  setJoinCode: mocks.setJoinCode,
  updateCourse: vi.fn(async () => true),
}));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));

import { POST as bind } from "@/app/api/roster/bind/route";
import { POST as createCourse } from "@/app/api/teacher/courses/route";
import { POST as course } from "@/app/api/teacher/courses/[id]/route";
import { POST as entry } from "@/app/api/teacher/courses/[id]/roster/[entryId]/route";

const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const STUDENT = { user: { id: "s1", email: "s@example.test", role: "STUDENT" } };
const TEACHER = { user: { id: "t1", email: "t@example.test", role: "TEACHER" } };
const courseContext = { params: Promise.resolve({ id: "c1" }) };
const entryContext = { params: Promise.resolve({ id: "c1", entryId: "r1" }) };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getCourse.mockResolvedValue({ id: "c1", languageId: "python-3", access: "OWNER" });
});

describe("POST /api/roster/bind", () => {
  it("is for signed-in students and maps outcomes", async () => {
    mocks.auth.mockResolvedValueOnce(null);
    expect((await bind(post({}))).status).toBe(401);
    mocks.auth.mockResolvedValueOnce(TEACHER);
    expect((await bind(post({}))).status).toBe(403);
    mocks.auth.mockResolvedValueOnce({ user: { id: "a1", email: "a@example.test", role: "ADMIN" } });
    expect(await (await bind(post({}))).json()).toEqual({ error: "系統管理者以學生視角預覽時不會真的加入課程" });

    mocks.auth.mockResolvedValue(STUDENT);
    mocks.bind.mockResolvedValueOnce({ ok: false, reason: "rate_limited" });
    expect((await bind(post({ studentNumber: "B1", name: "王", joinCode: "X" }))).status).toBe(429);
    mocks.bind.mockResolvedValueOnce({ ok: true, membership: { courseId: "c1" } });
    const ok = await bind(post({ studentNumber: "B1", name: "王小明", joinCode: "ABC234", extra: 1 }));
    expect(await ok.json()).toEqual({ courseId: "c1" });
    expect(mocks.bind).toHaveBeenLastCalledWith({ id: "s1", email: "s@example.test" }, { studentNumber: "B1", name: "王小明", joinCode: "ABC234" });
  });

  it("joins with the code alone when no student number and name are sent", async () => {
    mocks.auth.mockResolvedValue(STUDENT);
    mocks.joinWithCode.mockResolvedValueOnce({ ok: true, membership: { courseId: "c2" } });
    expect(await (await bind(post({ joinCode: "ABC234", studentNumber: " ", name: "" }))).json()).toEqual({ courseId: "c2" });
    expect(mocks.joinWithCode).toHaveBeenLastCalledWith({ id: "s1", email: "s@example.test" }, "ABC234");
    expect(mocks.bind).not.toHaveBeenCalled();

    mocks.joinWithCode.mockResolvedValueOnce({ ok: false, reason: "not_on_roster", studentNumber: "B11200001" });
    const missing = await bind(post({ joinCode: "ABC234" }));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toMatchObject({ reason: "not_on_roster", error: expect.stringContaining("名單上沒有你的學號 B11200001") });
    mocks.joinWithCode.mockResolvedValueOnce({ ok: false, reason: "rate_limited" });
    expect((await bind(post({ joinCode: "ABC234" }))).status).toBe(429);
    mocks.joinWithCode.mockResolvedValueOnce({ ok: false, reason: "needs_identity" });
    expect(await (await bind(post({ joinCode: "ABC234" }))).json()).toMatchObject({ reason: "needs_identity" });
  });
});

describe("teacher course routes", () => {
  it("are for teachers only", async () => {
    mocks.auth.mockResolvedValue(STUDENT);
    expect((await createCourse(post({ name: "x", languageId: "python-3" }))).status).toBe(403);
    expect((await course(post({ action: "import", text: "B1,王" }), courseContext)).status).toBe(403);
    expect((await entry(post({ action: "unbind" }), entryContext)).status).toBe(403);
    expect(mocks.createCourse).not.toHaveBeenCalled();
    expect(mocks.importRoster).not.toHaveBeenCalled();
    expect(mocks.change).not.toHaveBeenCalled();
  });

  it("creates a course from a valid form", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    expect((await createCourse(post({ name: "", languageId: "python-3" }))).status).toBe(400);
    mocks.createCourse.mockResolvedValueOnce("c9");
    const created = await createCourse(post({ name: "程式設計", term: "115-1", languageId: "python-3" }));
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: "c9" });
    expect(mocks.createCourse).toHaveBeenCalledWith(expect.objectContaining({ id: "t1", email: "t@example.test" }), { name: "程式設計", term: "115-1", languageId: "python-3", assistantPrompt: null, graderPrompt: null, selfStudy: false });
  });

  it("lets assistants see the course but not change it, and keeps them from opening courses", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "ta1", email: "ta@example.test", role: "TA" } });
    mocks.getCourse.mockResolvedValue({ id: "c1", languageId: "python-3", access: "TA" });
    const refused = await course(post({ action: "import", text: "B1,王小明" }), courseContext);
    expect(refused.status).toBe(403);
    expect(await refused.json()).toEqual({ error: "助教不能修改課程，請找開課老師" });
    expect((await entry(post({ action: "unbind" }), entryContext)).status).toBe(403);
    expect((await createCourse(post({ name: "程式設計", languageId: "python-3" }))).status).toBe(403);
    expect(mocks.importRoster).not.toHaveBeenCalled();
    expect(mocks.change).not.toHaveBeenCalled();
    expect(mocks.createCourse).not.toHaveBeenCalled();
  });

  it("hides other teachers' courses", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    mocks.getCourse.mockResolvedValue(null);
    expect((await course(post({ action: "import", text: "B1,王小明" }), courseContext)).status).toBe(404);
    expect((await entry(post({ action: "unbind" }), entryContext)).status).toBe(404);
    expect(mocks.importRoster).not.toHaveBeenCalled();
    expect(mocks.change).not.toHaveBeenCalled();
  });

  it("imports a valid list into the course and rejects one with errors", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    const bad = await course(post({ action: "import", text: "B1,王小明\nB2" }), courseContext);
    expect(bad.status).toBe(400);
    expect((await bad.json()).lines).toEqual([{ line: 2, message: "缺少姓名" }]);
    mocks.importRoster.mockResolvedValueOnce({ created: 1, updated: 0, unchanged: 0 });
    const ok = await course(post({ action: "import", text: "學號,姓名\nB1,王小明" }), courseContext);
    expect(await ok.json()).toEqual({ created: 1, updated: 0, unchanged: 0 });
    expect(mocks.importRoster).toHaveBeenCalledWith("c1", [{ studentNumber: "B1", name: "王小明" }], "t@example.test");
  });

  it("sets the join code and unbinds", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    mocks.setJoinCode.mockResolvedValueOnce({ ok: true, joinCode: "ABC234" });
    expect(await (await course(post({ action: "join_code", mode: "generate" }), courseContext)).json()).toEqual({ joinCode: "ABC234" });
    expect(mocks.setJoinCode).toHaveBeenCalledWith("c1", expect.objectContaining({ id: "t1", email: "t@example.test" }), "generate");
    expect((await course(post({ action: "join_code", mode: "x" }), courseContext)).status).toBe(400);
    mocks.change.mockResolvedValueOnce(true);
    expect((await entry(post({ action: "unbind" }), entryContext)).status).toBe(200);
    expect(mocks.change).toHaveBeenCalledWith("c1", "r1", "unbind", "t@example.test");
    expect((await entry(post({ action: "nope" }), entryContext)).status).toBe(400);
  });
});
