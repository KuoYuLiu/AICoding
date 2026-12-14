import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  assignment: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), deleteMany: vi.fn() },
  problem: { findMany: vi.fn() },
  courseProblem: { findMany: vi.fn(), deleteMany: vi.fn(), upsert: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { assignmentState, deleteAssignment, listAssignments, listBankChoices, parseAssignmentInput, saveAssignment, type AssignmentInput } from "./assignments";

const COURSE = { id: "c1", languageId: "python-3" };
const START = "2026-12-03T01:00:00.000Z";
const END = "2026-12-10T15:59:00.000Z";
const input: AssignmentInput = { title: "第一週", mode: "HOMEWORK", startsAt: new Date(START), endsAt: new Date(END), leaveGuard: false, leaveLimit: 3, testWeight: 30, codeHints: true, assistantModel: null, sebOnly: false, sebConfigKey: null, problemIds: ["p1", "p2"], referenceConcepts: null };

beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
  db.problem.findMany.mockResolvedValue([
    { id: "p1", concepts: ["accumulator", "for-range"] },
    { id: "p2", concepts: ["input", "retired-id"] },
  ]);
  db.courseProblem.findMany.mockResolvedValue([]);
  db.assignment.create.mockResolvedValue({ id: "a1" });
  db.assignment.update.mockResolvedValue({ id: "a1" });
  db.assignment.findFirst.mockResolvedValue({ id: "a1" });
});

describe("parseAssignmentInput", () => {
  const body = { title: " 第一週 ", mode: "HOMEWORK", startsAt: START, endsAt: END, problemIds: ["p1", "p2", "p1"] };

  it("trims the name, drops repeated problems and fills exam defaults", () => {
    expect(parseAssignmentInput(body)).toEqual({ ok: true, value: input });
    expect(parseAssignmentInput({ ...body, startsAt: "", endsAt: null })).toMatchObject({ ok: true, value: { startsAt: null, endsAt: null } });
  });

  it("turns editor suggestions on for homework and off for exams unless the teacher says otherwise", () => {
    expect(parseAssignmentInput({ ...body, mode: "EXAM" })).toMatchObject({ ok: true, value: { codeHints: false } });
    expect(parseAssignmentInput({ ...body, mode: "EXAM", codeHints: true })).toMatchObject({ ok: true, value: { codeHints: true } });
    expect(parseAssignmentInput({ ...body, codeHints: false })).toMatchObject({ ok: true, value: { codeHints: false } });
    expect(parseAssignmentInput({ ...body, codeHints: "yes" })).toEqual({ ok: false, error: "資料格式錯誤" });
    expect(parseAssignmentInput(body)).toMatchObject({ ok: true, value: { assistantModel: null } });
    expect(parseAssignmentInput({ ...body, assistantModel: "sonnet" })).toMatchObject({ ok: true, value: { assistantModel: "sonnet" } });
    expect(parseAssignmentInput({ ...body, assistantModel: "gpt" })).toEqual({ ok: false, error: "請選擇 AI 助理模型" });
  });

  it("limits leaving the screen in every exam, and in homework only when asked", () => {
    expect(parseAssignmentInput(body)).toMatchObject({ ok: true, value: { leaveGuard: false } });
    expect(parseAssignmentInput({ ...body, leaveGuard: true, leaveLimit: 1 })).toMatchObject({ ok: true, value: { leaveGuard: true, leaveLimit: 1 } });
    expect(parseAssignmentInput({ ...body, mode: "EXAM", leaveGuard: false })).toMatchObject({ ok: true, value: { leaveGuard: true } });
    expect(parseAssignmentInput({ ...body, leaveGuard: "yes" })).toEqual({ ok: false, error: "資料格式錯誤" });
  });

  it("explains what is wrong", () => {
    expect(parseAssignmentInput({ ...body, title: "  " })).toEqual({ ok: false, error: "請輸入作業名稱" });
    expect(parseAssignmentInput({ ...body, mode: "QUIZ" })).toEqual({ ok: false, error: "請選擇作業或考試" });
    expect(parseAssignmentInput({ ...body, endsAt: "next week" })).toEqual({ ok: false, error: "時間格式錯誤" });
    expect(parseAssignmentInput({ ...body, endsAt: START })).toEqual({ ok: false, error: "截止時間要晚於開始時間" });
    expect(parseAssignmentInput({ ...body, problemIds: [] })).toEqual({ ok: false, error: "請至少選一題" });
    expect(parseAssignmentInput({ ...body, problemIds: [1] })).toEqual({ ok: false, error: "資料格式錯誤" });
    expect(parseAssignmentInput({ ...body, mode: "EXAM", leaveLimit: 0 }).ok).toBe(false);
    expect(parseAssignmentInput({ ...body, mode: "EXAM", testWeight: 101 }).ok).toBe(false);
  });
});

describe("parseAssignmentInput: reference materials", () => {
  const body = { title: "第一週", mode: "HOMEWORK", problemIds: ["p1"] };
  it("leaves references to the default when missing, and keeps a list without duplicates", () => {
    expect(parseAssignmentInput(body)).toMatchObject({ ok: true, value: { referenceConcepts: null } });
    expect(parseAssignmentInput({ ...body, referenceConcepts: ["lists", "lists", "dicts"] })).toMatchObject({ ok: true, value: { referenceConcepts: ["lists", "dicts"] } });
    expect(parseAssignmentInput({ ...body, referenceConcepts: [] })).toMatchObject({ ok: true, value: { referenceConcepts: [] } });
    expect(parseAssignmentInput({ ...body, referenceConcepts: "lists" })).toEqual({ ok: false, error: "資料格式錯誤" });
    expect(parseAssignmentInput({ ...body, referenceConcepts: Array.from({ length: 41 }, (_, i) => `c${i}`) }).ok).toBe(false);
  });
});

describe("assignmentState", () => {
  const window = { startsAt: new Date(START), endsAt: new Date(END) };
  it("is upcoming before the start, open until the end, then closed", () => {
    expect(assignmentState(window, new Date("2026-12-03T00:59:59Z"))).toBe("upcoming");
    expect(assignmentState(window, new Date(START))).toBe("open");
    expect(assignmentState(window, new Date(END))).toBe("closed");
    expect(assignmentState({ startsAt: null, endsAt: null }, new Date(END))).toBe("open");
  });
});

describe("saveAssignment", () => {
  it("creates the assignment with its problems in the chosen order", async () => {
    expect(await saveAssignment(COURSE, input, "t@example.test")).toEqual({ ok: true, id: "a1" });
    expect(db.problem.findMany.mock.calls[0][0].where).toEqual({ id: { in: ["p1", "p2"] }, languageId: "python-3" });
    expect(db.assignment.create.mock.calls[0][0].data).toMatchObject({ courseId: "c1", title: "第一週", mode: "HOMEWORK", startsAt: new Date(START) });
    expect(db.courseProblem.upsert.mock.calls.map((call) => call[0].create)).toEqual([
      { courseId: "c1", problemId: "p1", assignmentId: "a1", order: 0 },
      { courseId: "c1", problemId: "p2", assignmentId: "a1", order: 1 },
    ]);
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "assignment_created", courseId: "c1" });
  });

  it("lists the problems' knowledge points as references by default, none for an exam, or the teacher's choice", async () => {
    await saveAssignment(COURSE, input, "t@example.test");
    // Catalog order; ids without a material are dropped.
    expect(db.assignment.create.mock.calls[0][0].data.referenceConcepts).toEqual(["input", "for-range", "accumulator"]);
    await saveAssignment(COURSE, { ...input, mode: "EXAM" }, "t@example.test");
    expect(db.assignment.create.mock.calls[1][0].data.referenceConcepts).toEqual([]);
    await saveAssignment(COURSE, { ...input, referenceConcepts: ["dicts", "no-such-material", "print"] }, "t@example.test");
    expect(db.assignment.create.mock.calls[2][0].data.referenceConcepts).toEqual(["print", "dicts"]);
    await saveAssignment({ id: "c2", languageId: "java" }, input, "t@example.test");
    expect(db.assignment.create.mock.calls[3][0].data.referenceConcepts).toEqual([]);
  });

  it("refuses a problem from another language or already in another assignment", async () => {
    db.problem.findMany.mockResolvedValueOnce([{ id: "p1", concepts: [] }]);
    expect(await saveAssignment(COURSE, input, "t@example.test")).toMatchObject({ ok: false, reason: "invalid" });
    db.courseProblem.findMany.mockResolvedValueOnce([{ problem: { title: "加總" }, assignment: { title: "期中考" } }]);
    expect(await saveAssignment(COURSE, input, "t@example.test")).toEqual({ ok: false, reason: "invalid", error: "「加總」已在「期中考」，同一題在一門課只能放在一份作業" });
    expect(db.assignment.create).not.toHaveBeenCalled();
  });

  it("updates in place, removing problems taken out and ignoring its own problems as taken", async () => {
    expect(await saveAssignment(COURSE, input, "t@example.test", "a1")).toEqual({ ok: true, id: "a1" });
    expect(db.courseProblem.findMany.mock.calls[0][0].where).toMatchObject({ assignmentId: { not: "a1" } });
    expect(db.courseProblem.deleteMany).toHaveBeenCalledWith({ where: { assignmentId: "a1", problemId: { notIn: ["p1", "p2"] } } });
    db.assignment.findFirst.mockResolvedValueOnce(null);
    expect(await saveAssignment(COURSE, input, "t@example.test", "other")).toEqual({ ok: false, reason: "not_found" });
  });
});

describe("deleteAssignment, listAssignments and listBankChoices", () => {
  it("deletes only an assignment of the course", async () => {
    db.assignment.deleteMany.mockResolvedValueOnce({ count: 0 });
    expect(await deleteAssignment("c1", "a9", "t@example.test")).toBe(false);
    db.assignment.deleteMany.mockResolvedValueOnce({ count: 1 });
    expect(await deleteAssignment("c1", "a1", "t@example.test")).toBe(true);
    expect(db.assignment.deleteMany).toHaveBeenLastCalledWith({ where: { id: "a1", courseId: "c1" } });
  });

  it("lists assignments with their state and marks bank problems already used", async () => {
    db.assignment.findMany.mockResolvedValueOnce([
      { id: "a1", title: "第一週", mode: "HOMEWORK", startsAt: new Date(START), endsAt: new Date(END), leaveLimit: 3, testWeight: 30, referenceConcepts: ["lists", "retired-id", "print"], course: { languageId: "python-3" }, problems: [{ problem: { id: "p1", slug: "s1", title: "加總" } }] },
    ]);
    db.problem.findMany.mockResolvedValueOnce([
      { id: "p1", slug: "s1", title: "加總", concepts: ["accumulator", "for-range", "retired-id"], difficulty: 2, courses: [{ assignmentId: "a1" }] },
      { id: "p2", slug: "s2", title: "乘積", concepts: [], difficulty: null, courses: [] },
    ]);
    const result = { assignments: await listAssignments("c1", new Date("2026-12-05T00:00:00Z")), bank: await listBankChoices("c1", "python-3") };
    expect(result.assignments[0]).toMatchObject({ id: "a1", state: "open", startsAt: START, problems: [{ id: "p1", slug: "s1", title: "加總" }], referenceConcepts: ["print", "lists"] });
    expect(result.assignments[0]).not.toHaveProperty("course");
    expect(result.bank.map((problem) => problem.assignmentId)).toEqual(["a1", null]);
    // Knowledge points come with their names in catalog order; ids no longer in the catalog are dropped.
    expect(result.bank[0].concepts.map((concept) => concept.id)).toEqual(["for-range", "accumulator"]);
    expect(result.bank[0].concepts[0].name).toBeTruthy();
  });
});
