import { strToU8, zipSync } from "fflate";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => vi.fn());
vi.mock("@/auth", () => ({ auth }));
vi.mock("@/lib/db", () => ({ getDb: () => ({}) }));

import { POST } from "@/app/api/teacher/problems/import/route";

const upload = (bytes: Uint8Array | string, name = "p.zip") => {
  const form = new FormData();
  form.append("file", new File([typeof bytes === "string" ? bytes : new Uint8Array(bytes)], name));
  return new Request("http://localhost/x", { method: "POST", body: form });
};

beforeEach(() => auth.mockResolvedValue({ user: { id: "t1", email: "t@example.test", role: "TEACHER" } }));

describe("POST /api/teacher/problems/import", () => {
  it("is for teachers only", async () => {
    auth.mockResolvedValueOnce({ user: { id: "s1", email: "s@example.test", role: "STUDENT" } });
    expect((await POST(upload("x"))).status).toBe(403);
  });

  it("returns a draft without saving anything, or says why not", async () => {
    const zip = zipSync({ "data/sample/1.in": strToU8("1"), "data/sample/1.ans": strToU8("1"), "data/secret/1.in": strToU8("2"), "data/secret/1.ans": strToU8("2") });
    const response = await POST(upload(zip, "加總.zip"));
    expect(response.status).toBe(200);
    expect((await response.json()).draft).toMatchObject({ title: "加總", samples: [{ input: "1", output: "1" }] });
    const bad = await POST(upload("hello"));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ error: "這不是 zip 檔" });
    expect((await POST(new Request("http://localhost/x", { method: "POST", body: new FormData() }))).status).toBe(400);
  });
});
