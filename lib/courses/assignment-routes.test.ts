import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), getCourse: vi.fn(), save: vi.fn(), remove: vi.fn(), after: vi.fn() }));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/courses/repository", () => ({ getStaffCourse: mocks.getCourse }));
vi.mock("@/lib/courses/assignments", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/courses/assignments")>()),
  saveAssignment: mocks.save,
  deleteAssignment: mocks.remove,
}));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));

import { POST } from "@/app/api/teacher/courses/[id]/assignments/route";
import { DELETE, PUT } from "@/app/api/teacher/courses/[id]/assignments/[assignmentId]/route";

const TEACHER = { user: { id: "t1", email: "t@example.test", role: "TEACHER" } };
const body = { title: "第一週", mode: "HOMEWORK", problemIds: ["p1"] };
const request = (method: string, data: unknown = body) => new Request("http://localhost/x", { method, body: JSON.stringify(data) });
const courseContext = { params: Promise.resolve({ id: "c1" }) };
const assignmentContext = { params: Promise.resolve({ id: "c1", assignmentId: "a1" }) };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue(TEACHER);
  mocks.getCourse.mockResolvedValue({ id: "c1", languageId: "python-3", access: "OWNER" });
});

describe("assignment routes", () => {
  it("only lets the course's teacher create one, with valid input", async () => {
    mocks.auth.mockResolvedValueOnce({ user: { ...TEACHER.user, role: "STUDENT" } });
    expect((await POST(request("POST"), courseContext)).status).toBe(403);
    mocks.getCourse.mockResolvedValueOnce(null);
    expect((await POST(request("POST"), courseContext)).status).toBe(404);
    expect((await POST(request("POST", { ...body, title: "" }), courseContext)).status).toBe(400);
    mocks.save.mockResolvedValueOnce({ ok: true, id: "a1" });
    const created = await POST(request("POST"), courseContext);
    expect(created.status).toBe(201);
    // Translations for the class are prepared after the response, and only once something was saved.
    expect(mocks.after).toHaveBeenCalledTimes(1);
    expect(mocks.save).toHaveBeenCalledWith({ id: "c1", languageId: "python-3", access: "OWNER" }, expect.objectContaining({ title: "第一週", problemIds: ["p1"] }), "t@example.test");
  });

  it("reports a problem already used elsewhere, and a missing assignment", async () => {
    mocks.save.mockResolvedValueOnce({ ok: false, reason: "invalid", error: "已在別的作業" });
    const conflict = await PUT(request("PUT"), assignmentContext);
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ error: "已在別的作業" });
    mocks.save.mockResolvedValueOnce({ ok: false, reason: "not_found" });
    expect((await PUT(request("PUT"), assignmentContext)).status).toBe(404);
    expect(mocks.save).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), "t@example.test", "a1");
  });

  it("deletes", async () => {
    mocks.remove.mockResolvedValueOnce(true);
    expect((await DELETE(request("DELETE"), assignmentContext)).status).toBe(200);
    mocks.remove.mockResolvedValueOnce(false);
    expect((await DELETE(request("DELETE"), assignmentContext)).status).toBe(404);
  });
});
