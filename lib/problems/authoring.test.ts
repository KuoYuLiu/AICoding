import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CodeRunner, RunResult } from "@/lib/runner";

const db = vi.hoisted(() => ({
  problem: { create: vi.fn(), updateMany: vi.fn(), findFirst: vi.fn(), delete: vi.fn() },
  testCase: { createMany: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { createProblem, deleteProblem, newProblemSlug, parseProblemInput, toTestCases, updateProblem, verifyProblem, type ProblemInput } from "./authoring";

const valid = {
  title: " 平均分數 ",
  languageId: "python-3",
  statement: "讀入 n 個分數，輸出平均。",
  variationHint: "",
  referenceSolution: "print(int(input()) * 2)\r\n",
  samples: [{ input: "1\r\n", output: "2\n" }],
  hidden: [{ input: "3", output: "6" }, { input: "5", output: "10" }],
};

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
});

describe("parseProblemInput", () => {
  it("accepts a complete problem, trimming the title and normalising line endings", () => {
    const parsed = parseProblemInput(valid);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.title).toBe("平均分數");
    expect(parsed.value.variationHint).toBeNull();
    expect(parsed.value.referenceSolution).toBe("print(int(input()) * 2)\n");
    expect(parsed.value.samples).toEqual([{ input: "1\n", output: "2\n" }]);
  });

  it.each([
    [{ title: "" }, "請輸入題目名稱"],
    [{ languageId: "cobol" }, "請選擇程式語言"],
    [{ statement: "  " }, "請輸入題目說明"],
    [{ referenceSolution: "" }, "請輸入參考解答"],
    [{ samples: [] }, "至少要有 1 筆範例測資"],
    [{ hidden: [] }, "至少要有 1 筆隱藏測資"],
    [{ hidden: [{ input: "1", output: " " }] }, "隱藏測資第 1 筆沒有預期輸出"],
    [{ samples: Array.from({ length: 11 }, () => ({ input: "1", output: "2" })) }, "範例測資最多 10 筆"],
    [{ samples: [{ input: 1, output: "2" }] }, "範例測資第 1 筆格式錯誤"],
  ])("rejects %j", (patch, error) => {
    expect(parseProblemInput({ ...valid, ...patch })).toEqual({ ok: false, error });
  });
});

describe("toTestCases", () => {
  it("names samples and hidden cases like the seeded problems", () => {
    const parsed = parseProblemInput(valid);
    if (!parsed.ok) throw new Error("invalid");
    expect(toTestCases(parsed.value).map((item) => [item.name, item.hidden])).toEqual([
      ["sample-01", false],
      ["secret-01", true],
      ["secret-02", true],
    ]);
  });
});

describe("newProblemSlug", () => {
  it("starts with t- and is URL safe", () => {
    const slug = newProblemSlug();
    expect(slug).toMatch(/^t-[a-z2-9]{8}$/);
    expect(newProblemSlug()).not.toBe(slug);
  });
});

describe("verifyProblem", () => {
  it("reports each case, with the reference solution's output for the author", async () => {
    const ok = (stdout: string): RunResult => ({ status: "ok", stdout, stderr: "", timeSec: 0.01, memoryKb: 1 });
    const runner: CodeRunner = { run: vi.fn(async ({ stdin }) => ok(stdin.trim() === "5" ? "11\n" : `${Number(stdin) * 2}\n`)) };
    const parsed = parseProblemInput(valid);
    if (!parsed.ok) throw new Error("invalid");
    const results = await verifyProblem(runner, parsed.value);
    expect(results.map((item) => [item.name, item.passed])).toEqual([
      ["sample-01", true],
      ["secret-01", true],
      ["secret-02", false],
    ]);
    expect(results[2].stdout).toBe("11\n");
  });
});

describe("saving", () => {
  const input = (parseProblemInput(valid) as { ok: true; value: ProblemInput }).value;

  it("creates the problem with its author and every case", async () => {
    db.problem.create.mockResolvedValue({ id: "p1", slug: "t-abc" });
    expect(await createProblem(input, "teacher-1")).toEqual({ id: "p1", slug: "t-abc" });
    expect(db.problem.create.mock.calls[0][0].data).toMatchObject({ authorId: "teacher-1", title: "平均分數" });
    // Knowledge points are tagged from the reference solution.
    expect(db.problem.create.mock.calls[0][0].data.concepts).toEqual(expect.arrayContaining(["input", "print"]));
    expect(db.testCase.createMany.mock.calls[0][0].data).toHaveLength(3);
  });

  it("updates only the author's own problem", async () => {
    db.problem.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await updateProblem("p1", input, "someone-else")).toEqual({ ok: false, reason: "not_found" });
    expect(db.problem.updateMany.mock.calls[0][0].where).toEqual({ id: "p1", authorId: "someone-else" });
    expect(db.testCase.deleteMany).not.toHaveBeenCalled();

    db.problem.updateMany.mockResolvedValueOnce({ count: 1 });
    expect(await updateProblem("p1", input, "teacher-1")).toEqual({ ok: true });
    expect(db.testCase.deleteMany).toHaveBeenCalledWith({ where: { problemId: "p1" } });
  });

  it("deletes only an unused problem of the author", async () => {
    db.problem.findFirst.mockResolvedValueOnce(null);
    expect(await deleteProblem("p1", "teacher-2")).toEqual({ ok: false, reason: "not_found" });
    db.problem.findFirst.mockResolvedValueOnce({ _count: { courses: 1, attempts: 0 } });
    expect(await deleteProblem("p1", "teacher-1")).toEqual({ ok: false, reason: "in_use" });
    db.problem.findFirst.mockResolvedValueOnce({ _count: { courses: 0, attempts: 0 } });
    expect(await deleteProblem("p1", "teacher-1")).toEqual({ ok: true });
    expect(db.problem.delete).toHaveBeenCalledTimes(1);
  });
});
