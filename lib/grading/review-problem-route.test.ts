import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ check: vi.fn(), list: vi.fn() }));
vi.mock("@/lib/auth/teacher-api", () => ({ courseFromRequest: mocks.check }));
vi.mock("@/lib/grading/review", () => ({ listReviewQueue: mocks.list }));

import { GET } from "@/app/api/teacher/courses/[id]/review/route";

const context = { params: Promise.resolve({ id: "c1" }) };
const get = (query: string) => new Request(`http://localhost/api/teacher/courses/c1/review${query}`);

describe("GET /api/teacher/courses/[id]/review", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.check.mockResolvedValue({ ok: true, teacher: { id: "t1", role: "TA" }, course: { id: "c1" } });
  });

  it("returns one problem's attempts to staff who may review the course", async () => {
    mocks.list.mockResolvedValue([{ attemptId: "a1" }]);
    const response = await GET(get("?problemId=p1"), context);
    expect(await response.json()).toEqual({ items: [{ attemptId: "a1" }] });
    expect(mocks.check).toHaveBeenCalledWith("c1", "review");
    expect(mocks.list).toHaveBeenCalledWith({ id: "t1", role: "TA" }, "c1", { problemId: "p1" });
  });

  it("needs a problem and refuses people outside the course", async () => {
    expect((await GET(get(""), context)).status).toBe(400);
    mocks.check.mockResolvedValue({ ok: false, response: new Response(null, { status: 404 }) });
    expect((await GET(get("?problemId=p1"), context)).status).toBe(404);
    expect(mocks.list).not.toHaveBeenCalled();
  });
});
