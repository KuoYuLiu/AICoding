import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), apply: vi.fn(), owns: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/grading/review", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./review")>()),
  applyReviewAction: mocks.apply,
  gradeCourseOwner: mocks.owns,
}));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

import { POST } from "@/app/api/teacher/grades/[id]/route";

const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const context = { params: Promise.resolve({ id: "g1" }) };

describe("POST /api/teacher/grades/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ user: { id: "t1", email: "t@example.test", role: "TEACHER" } });
    mocks.owns.mockResolvedValue("t1");
  });

  it("hides grades from courses the user neither teaches nor assists on", async () => {
    mocks.owns.mockResolvedValueOnce(null);
    expect((await POST(post({ action: "confirm" }), context)).status).toBe(404);
    expect(mocks.owns).toHaveBeenCalledWith("g1", expect.objectContaining({ id: "t1", role: "TEACHER" }));
    expect(mocks.apply).not.toHaveBeenCalled();
  });

  it("lets an assistant review and confirm but not publish", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "ta1", email: "ta@example.test", role: "TA" } });
    const refused = await POST(post({ action: "publish" }), context);
    expect(refused.status).toBe(403);
    expect(await refused.json()).toEqual({ error: "助教不能公佈成績，請找開課老師" });
    mocks.apply.mockResolvedValueOnce({ ok: true, gradeId: "g1" });
    expect((await POST(post({ action: "confirm" }), context)).status).toBe(200);
    expect(mocks.apply).toHaveBeenCalledTimes(1);
    expect(mocks.apply).toHaveBeenLastCalledWith("g1", "ta@example.test", { action: "confirm" });
  });

  it("treats a teacher added to someone else's course as an assistant there", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "t2", email: "t2@example.test", role: "TEACHER" } });
    expect((await POST(post({ action: "publish" }), context)).status).toBe(403);
  });

  it("lets an administrator publish in another teacher's course", async () => {
    mocks.auth.mockResolvedValueOnce({ user: { id: "a1", email: "a@example.test", role: "ADMIN" } });
    mocks.apply.mockResolvedValueOnce({ ok: true, gradeId: "g1" });
    expect((await POST(post({ action: "publish" }), context)).status).toBe(200);
  });

  it("is for staff only", async () => {
    mocks.auth.mockResolvedValueOnce(null);
    expect((await POST(post({ action: "confirm" }), context)).status).toBe(401);
    mocks.auth.mockResolvedValueOnce({ user: { id: "s1", email: "s@example.test", role: "STUDENT" } });
    expect((await POST(post({ action: "publish" }), context)).status).toBe(403);
    expect(mocks.apply).not.toHaveBeenCalled();
  });

  it("validates the action and maps outcomes", async () => {
    expect((await POST(post({ action: "nope" }), context)).status).toBe(400);
    mocks.apply.mockResolvedValueOnce({ ok: false, reason: "invalid_state" });
    expect((await POST(post({ action: "publish" }), context)).status).toBe(409);
    mocks.apply.mockResolvedValueOnce({ ok: true, gradeId: "g1" });
    const ok = await POST(post({ action: "confirm" }), context);
    expect(ok.status).toBe(200);
    expect(mocks.apply).toHaveBeenLastCalledWith("g1", "t@example.test", { action: "confirm" });
  });
});
