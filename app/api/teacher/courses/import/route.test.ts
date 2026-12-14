import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), preview: vi.fn(), apply: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/courses/import", () => ({ previewCourseImport: mocks.preview, applyCourseImport: mocks.apply }));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));

import { POST } from "./route";

const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const TEXT = "課程名稱,學期,程式語言,授課教師Gmail\n程設,115-1,Python,t@gmail.com";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ user: { id: "a1", email: "admin@gmail.com", role: "ADMIN" } });
});

describe("POST /api/teacher/courses/import", () => {
  it("is for administrators only", async () => {
    mocks.auth.mockResolvedValueOnce({ user: { id: "t1", email: "t@gmail.com", role: "TEACHER" } });
    expect((await POST(post({ action: "preview", text: TEXT }))).status).toBe(403);
    expect(mocks.preview).not.toHaveBeenCalled();
  });

  it("previews and imports parsed rows", async () => {
    mocks.preview.mockResolvedValueOnce({ courses: 1 });
    expect(await (await POST(post({ action: "preview", text: TEXT }))).json()).toEqual({ courses: 1 });
    expect(mocks.preview).toHaveBeenCalledWith([expect.objectContaining({ name: "程設", teacherEmail: "t@gmail.com" })]);
    mocks.apply.mockResolvedValueOnce({ created: [] });
    await POST(post({ action: "import", text: TEXT }));
    expect(mocks.apply).toHaveBeenCalledWith([expect.objectContaining({ name: "程設" })], expect.objectContaining({ id: "a1" }));
  });

  it("refuses bad lines, empty lists and unknown actions", async () => {
    const bad = await POST(post({ action: "import", text: "程設,,Ruby,t@gmail.com" }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).lines).toHaveLength(1);
    expect((await POST(post({ action: "import", text: "課程名稱,學期" }))).status).toBe(400);
    expect((await POST(post({ action: "delete", text: TEXT }))).status).toBe(400);
    expect(mocks.apply).not.toHaveBeenCalled();
  });
});
