import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CodeRunner, RunResult } from "@/lib/runner";

const db = vi.hoisted(() => ({
  problem: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn(), findFirst: vi.fn(), delete: vi.fn() },
  testCase: { createMany: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { createProblem, deleteProblem, filterBank, newProblemSlug, parseBankFilter, parseProblemInput, toTestCases, updateProblem, verifyProblem, type ProblemInput } from "./authoring";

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

  it("keeps the starter code: null follows the statement, blank means an empty editor", () => {
    const starter = (starterCode?: unknown) => {
      const parsed = parseProblemInput({ ...valid, starterCode });
      return parsed.ok ? parsed.value.starterCode : parsed.error;
    };
    expect(starter()).toBeNull();
    expect(starter(null)).toBeNull();
    expect(starter("  \n")).toBe("");
    expect(starter("  n = 0\r\n\r\n")).toBe("  n = 0\n");
    expect(starter("print(int(input()) * 2)")).toBe("預設程式碼和參考解答相同，學生一打開就會看到答案");
    expect(starter("x".repeat(5_001))).toBe("預設程式碼最多 5,000 字");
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
    [{ difficulty: 0 }, "難易度要是 1 到 5 顆星"],
    [{ difficulty: 6 }, "難易度要是 1 到 5 顆星"],
    [{ difficulty: 2.5 }, "難易度要是 1 到 5 顆星"],
    [{ difficulty: "很難" }, "難易度要是 1 到 5 顆星"],
    [{ concepts: "lists" }, "知識點格式錯誤"],
    [{ concepts: ["lists", 3] }, "知識點格式錯誤"],
    // Pointers are in the C catalog, not Python's.
    [{ concepts: ["lists", "pointers"] }, "有知識點不屬於所選的程式語言，請重新勾選"],
  ])("rejects %j", (patch, error) => {
    expect(parseProblemInput({ ...valid, ...patch })).toEqual({ ok: false, error });
  });

  it("keeps the chosen knowledge points in catalog order, without duplicates", () => {
    const parsed = parseProblemInput({ ...valid, concepts: ["lists", "print", "lists"] });
    expect(parsed.ok && parsed.value.concepts).toEqual(["print", "lists"]);
    // Missing: tagged later from the reference solution.
    const missing = parseProblemInput(valid);
    expect(missing.ok && missing.value.concepts).toEqual([]);
    const stars = parseProblemInput({ ...valid, difficulty: 4 });
    expect(stars.ok && stars.value.difficulty).toBe(4);
    expect(missing.ok && missing.value.difficulty).toBeNull();
    const c = parseProblemInput({ ...valid, languageId: "c-gcc", concepts: ["pointers"] });
    expect(c.ok && c.value.concepts).toEqual(["pointers"]);
  });
});

describe("bank filter", () => {
  const problems = [
    { id: "a", languageId: "python-3", concepts: [{ id: "for-range" }, { id: "lists" }], difficulty: 2 },
    { id: "b", languageId: "python-3", concepts: [{ id: "for-range" }], difficulty: null },
    { id: "c", languageId: "c-gcc", concepts: [{ id: "for-loop" }, { id: "pointers" }], difficulty: 2 },
  ];

  it("reads the language and knowledge points from the address", () => {
    expect(parseBankFilter({})).toEqual({ languageId: null, unitId: null, conceptIds: [], difficulty: null });
    expect(parseBankFilter({ language: "cobol", concept: "lists" })).toEqual({ languageId: null, unitId: null, conceptIds: [], difficulty: null });
    // Knowledge points need a language; unknown ones are ignored and the rest are put in catalog order.
    expect(parseBankFilter({ concept: "lists" })).toEqual({ languageId: null, unitId: null, conceptIds: [], difficulty: null });
    expect(parseBankFilter({ language: "python-3", concept: ["lists", "pointers", "for-range"] })).toEqual({ languageId: "python-3", unitId: null, conceptIds: ["for-range", "lists"], difficulty: null });
    expect(parseBankFilter({ language: "c-gcc", concept: "pointers" })).toEqual({ languageId: "c-gcc", unitId: null, conceptIds: ["pointers"], difficulty: null });
    expect(parseBankFilter({ difficulty: "3" }).difficulty).toBe(3);
    expect(parseBankFilter({ difficulty: "unset" }).difficulty).toBe("unset");
    expect(parseBankFilter({ difficulty: "9" }).difficulty).toBeNull();
  });

  it("keeps problems of the language that have every chosen knowledge point", () => {
    const ids = (filter: Parameters<typeof filterBank>[1]) => filterBank(problems, filter).map((problem) => problem.id);
    expect(ids({ unitId: null, languageId: null, conceptIds: [], difficulty: null })).toEqual(["a", "b", "c"]);
    expect(ids({ unitId: null, languageId: "python-3", conceptIds: [], difficulty: null })).toEqual(["a", "b"]);
    expect(ids({ unitId: null, languageId: "python-3", conceptIds: ["for-range"], difficulty: null })).toEqual(["a", "b"]);
    expect(ids({ unitId: null, languageId: "python-3", conceptIds: ["for-range", "lists"], difficulty: null })).toEqual(["a"]);
    expect(ids({ unitId: null, languageId: "c-gcc", conceptIds: ["lists"], difficulty: null })).toEqual([]);
    expect(ids({ unitId: null, languageId: null, conceptIds: [], difficulty: 2 })).toEqual(["a", "c"]);
    expect(ids({ unitId: null, languageId: "python-3", conceptIds: [], difficulty: 2 })).toEqual(["a"]);
    expect(ids({ unitId: null, languageId: null, conceptIds: [], difficulty: "unset" })).toEqual(["b"]);
  });

  it("narrows to a unit by each problem's main knowledge point", () => {
    expect(parseBankFilter({ language: "python-3", unit: "data", concept: ["lists", "for-range"] })).toEqual({ languageId: "python-3", unitId: "data", conceptIds: ["lists"], difficulty: null });
    expect(parseBankFilter({ language: "c-gcc", unit: "oop" }).unitId).toBeNull();
    expect(parseBankFilter({ unit: "data" }).unitId).toBeNull();
    const mixed = [
      { id: "loop", languageId: "python-3", concepts: [{ id: "for-range" }, { id: "lists" }], difficulty: 1, primaryConceptId: "for-range" },
      { id: "list", languageId: "python-3", concepts: [{ id: "lists" }, { id: "for-range" }], difficulty: 1, primaryConceptId: "lists" },
      { id: "none", languageId: "python-3", concepts: [], difficulty: 1, primaryConceptId: null },
    ];
    expect(filterBank(mixed, { languageId: "python-3", unitId: "data", conceptIds: [], difficulty: null }).map((problem) => problem.id)).toEqual(["list"]);
    expect(filterBank(mixed, { languageId: "python-3", unitId: "control", conceptIds: ["lists"], difficulty: null }).map((problem) => problem.id)).toEqual(["loop"]);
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

  it("saves the author's knowledge points instead of the detected ones", async () => {
    db.problem.create.mockResolvedValue({ id: "p1", slug: "t-abc" });
    await createProblem({ ...input, concepts: ["debugging"], difficulty: 3 }, "teacher-1");
    expect(db.problem.create.mock.calls[0][0].data.concepts).toEqual(["debugging"]);
    expect(db.problem.create.mock.calls[0][0].data.difficulty).toBe(3);
    db.problem.findUnique.mockResolvedValueOnce({ authorId: "teacher-1", slug: "t-abc", concepts: [] });
    await updateProblem("p1", { ...input, concepts: ["lists", "functions"] }, { id: "teacher-1", role: "TEACHER" });
    expect(db.problem.update.mock.calls[0][0].data.concepts).toEqual(["lists", "functions"]);
  });

  it("updates only the author's own problem", async () => {
    db.problem.findUnique.mockResolvedValue({ authorId: "teacher-1", slug: "t-abc", concepts: [] });
    expect(await updateProblem("p1", input, { id: "someone-else", role: "TEACHER" })).toEqual({ ok: false, reason: "not_found" });
    expect(db.testCase.deleteMany).not.toHaveBeenCalled();

    expect(await updateProblem("p1", input, { id: "teacher-1", role: "TEACHER" })).toEqual({ ok: true });
    expect(db.problem.update.mock.calls[0][0].data).not.toHaveProperty("editedAt");
    expect(db.testCase.deleteMany).toHaveBeenCalledWith({ where: { problemId: "p1" } });
  });

  it("lets an administrator edit a built-in problem, keeping its main knowledge point and marking it edited", async () => {
    const builtIn = { authorId: null, slug: "py-dicts-15", concepts: ["dicts", "loops"] };
    db.problem.findUnique.mockResolvedValue(builtIn);
    expect(await updateProblem("p1", input, { id: "teacher-1", role: "TEACHER" })).toEqual({ ok: false, reason: "not_found" });
    expect(db.problem.update).not.toHaveBeenCalled();
    expect(await updateProblem("p1", { ...input, concepts: ["loops", "dicts"] }, { id: "admin-1", role: "ADMIN" })).toEqual({ ok: true });
    const { data } = db.problem.update.mock.calls[0][0];
    expect(data.concepts).toEqual(["dicts", "loops"]);
    expect(data.editedAt).toBeInstanceOf(Date);
    expect(data).not.toHaveProperty("authorId");
  });

  it("does not take a problem whose author's account is gone for a built-in one", async () => {
    db.problem.findUnique.mockResolvedValue({ authorId: null, slug: "t-abc", concepts: [] });
    expect(await updateProblem("p1", input, { id: "admin-1", role: "ADMIN" })).toEqual({ ok: true });
    expect(db.problem.update.mock.calls[0][0].data).not.toHaveProperty("editedAt");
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
