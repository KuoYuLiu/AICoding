import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  cookie: vi.fn(),
  importAccounts: vi.fn(),
  changeRole: vi.fn(),
  getCourse: vi.fn(),
  addStaff: vi.fn(),
  removeStaff: vi.fn(),
}));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (name: string) => (name === "aicoding-view-as" && mocks.cookie() ? { value: mocks.cookie() } : undefined) }) }));
vi.mock("@/lib/accounts/repository", () => ({ importAccounts: mocks.importAccounts, changeRole: mocks.changeRole }));
vi.mock("@/lib/accounts/course-staff", () => ({ addCourseStaff: mocks.addStaff, removeCourseStaff: mocks.removeStaff }));
vi.mock("@/lib/courses/repository", () => ({ getStaffCourse: mocks.getCourse }));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));

import { POST as accounts } from "@/app/api/teacher/accounts/route";
import { POST as staff } from "@/app/api/teacher/courses/[id]/staff/route";

const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const ADMIN = { user: { id: "a1", email: "admin@gmail.com", role: "ADMIN" } };
const TEACHER = { user: { id: "t1", email: "t@gmail.com", role: "TEACHER" } };
const courseContext = { params: Promise.resolve({ id: "c1" }) };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.cookie.mockReturnValue(undefined);
  mocks.auth.mockResolvedValue(ADMIN);
});

describe("POST /api/teacher/accounts", () => {
  it("is for administrators, and not while they view the site as another role", async () => {
    mocks.auth.mockResolvedValueOnce(TEACHER);
    expect((await accounts(post({ action: "import", text: "x@gmail.com,X,教師" }))).status).toBe(403);
    mocks.cookie.mockReturnValue("TEACHER");
    const viewing = await accounts(post({ action: "import", text: "x@gmail.com,X,教師" }));
    expect(viewing.status).toBe(403);
    expect(await viewing.json()).toEqual({ error: "只有系統管理者可以使用這個功能" });
    expect(mocks.importAccounts).not.toHaveBeenCalled();
  });

  it("imports a valid list and reports bad lines", async () => {
    const bad = await accounts(post({ action: "import", text: "x@gmail.com,X,校長" }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).lines).toEqual([{ line: 1, message: "角色要填「系統管理者」「教師」或「助教」" }]);
    mocks.importAccounts.mockResolvedValueOnce({ created: 1, updated: 0, unchanged: 0, skipped: [] });
    const ok = await accounts(post({ action: "import", text: "Gmail,姓名,角色\nX@gmail.com,X,助教" }));
    expect(await ok.json()).toEqual({ created: 1, updated: 0, unchanged: 0, skipped: [] });
    expect(mocks.importAccounts).toHaveBeenCalledWith([{ email: "x@gmail.com", name: "X", role: "TA" }], expect.objectContaining({ id: "a1" }));
  });

  it("changes a role and maps refusals", async () => {
    expect((await accounts(post({ action: "role", userId: "u1", role: "OWNER" }))).status).toBe(400);
    mocks.changeRole.mockResolvedValueOnce("self");
    expect((await accounts(post({ action: "role", userId: "a1", role: "TEACHER" }))).status).toBe(409);
    mocks.changeRole.mockResolvedValueOnce("ok");
    expect((await accounts(post({ action: "role", userId: "u1", role: "TA" }))).status).toBe(200);
    expect(mocks.changeRole).toHaveBeenLastCalledWith("u1", "TA", expect.objectContaining({ email: "admin@gmail.com" }));
  });
});

describe("POST /api/teacher/courses/[id]/staff", () => {
  it("lets the course's teacher add and remove assistants", async () => {
    mocks.auth.mockResolvedValue(TEACHER);
    mocks.getCourse.mockResolvedValue({ id: "c1", access: "OWNER" });
    mocks.addStaff.mockResolvedValueOnce("no_account");
    expect((await staff(post({ action: "add", email: "nobody@gmail.com" }), courseContext)).status).toBe(404);
    mocks.addStaff.mockResolvedValueOnce("ok");
    expect((await staff(post({ action: "add", email: "ta@gmail.com" }), courseContext)).status).toBe(200);
    expect((await staff(post({ action: "add", email: "not an email" }), courseContext)).status).toBe(400);
    mocks.removeStaff.mockResolvedValueOnce(true);
    expect((await staff(post({ action: "remove", userId: "ta" }), courseContext)).status).toBe(200);
  });

  it("refuses assistants, including an administrator viewing as one", async () => {
    mocks.getCourse.mockImplementation(async (_id: string, viewer: { role: string }) => ({ id: "c1", access: viewer.role === "TA" ? "TA" : "OWNER" }));
    mocks.cookie.mockReturnValue("TA");
    expect((await staff(post({ action: "add", email: "ta@gmail.com" }), courseContext)).status).toBe(403);
    expect(mocks.addStaff).not.toHaveBeenCalled();
  });
});
