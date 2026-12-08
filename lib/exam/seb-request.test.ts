import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { configKeyHash, createSebToken } from "./seb";
import { checkSebRequest } from "./seb-request";

const KEY = "c".repeat(64);
const URL = "https://ai-learning.com.tw/api/attempts/a1/autosave";
const request = (headers: Record<string, string> = {}) => new Request(URL, { method: "POST", headers });

beforeEach(() => {
  vi.resetAllMocks();
  process.env.AUTH_SECRET = "test-secret";
  db.attempt.findUnique.mockResolvedValue({ courseId: "c1", problemId: "p1", status: "IN_PROGRESS", reviewOfId: null });
  db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM", sebOnly: true, sebConfigKey: KEY } });
});

describe("checkSebRequest", () => {
  it("lets requests through when the exam does not require SEB", async () => {
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "EXAM", sebOnly: false, sebConfigKey: null } });
    expect(await checkSebRequest(request(), "a1")).toBeNull();
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", sebOnly: true, sebConfigKey: null } });
    expect(await checkSebRequest(request(), "a1")).toBeNull();
  });

  it("refuses other browsers with 403", async () => {
    const response = await checkSebRequest(request({ "user-agent": "Mozilla/5.0 SEB/3.8" }), "a1");
    expect(response?.status).toBe(403);
    expect(await response?.json()).toEqual({ error: "這份考試只能用 Safe Exam Browser 作答", seb: true });
  });

  it("accepts SEB's header for this request's URL, or the cookie of a checked page", async () => {
    expect(await checkSebRequest(request({ "x-safeexambrowser-configkeyhash": configKeyHash(URL, KEY) }), "a1")).toBeNull();
    expect(await checkSebRequest(request({ cookie: `other=1; seb_a1=${encodeURIComponent(createSebToken("test-secret", "a1"))}` }), "a1")).toBeNull();
    expect((await checkSebRequest(request({ cookie: `seb_a1=${encodeURIComponent(createSebToken("test-secret", "a2"))}` }), "a1"))?.status).toBe(403);
  });

  it("checks only the browser name without a Config Key", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM", sebOnly: true, sebConfigKey: null } });
    expect(await checkSebRequest(request({ "user-agent": "Mozilla/5.0 SEB/3.8" }), "a1")).toBeNull();
    expect((await checkSebRequest(request({ "user-agent": "Mozilla/5.0 Chrome/131" }), "a1"))?.status).toBe(403);
  });

  it("leaves finished attempts to the route (it answers that they are closed)", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ courseId: "c1", problemId: "p1", status: "COMPLETED", reviewOfId: null });
    expect(await checkSebRequest(request(), "a1")).toBeNull();
  });
});
