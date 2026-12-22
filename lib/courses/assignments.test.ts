import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  assignment: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), deleteMany: vi.fn() },
  course: { findMany: vi.fn() },
  problem: { findMany: vi.fn() },
  courseProblem: { findMany: vi.fn(), findUnique: vi.fn(), deleteMany: vi.fn(), upsert: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { assignmentState, COPY_LOCKED, deleteAssignment, listAssignments, listBankChoices, parseAssignmentInput, saveAssignment, selfStudyFor, type AssignmentInput } from "./assignments";

const COURSE = { id: "c1", languageId: "python-3" };
const START = "2026-12-03T01:00:00.000Z";
const END = "2026-12-10T15:59:00.000Z";
const input: AssignmentInput = { title: "第一週", mode: "HOMEWORK", startsAt: new Date(START), endsAt: new Date(END), leaveGuard: false, leaveLimit: 3, testWeight: 30, codeHints: true, selfStudy: false, assistantModel: null, autoPublish: false, autoPublishHigh: 90, autoPublishLow: 50, sebOnly: false, sebConfigKey: null, problemIds: ["p1", "p2"], referenceConcepts: null, applyTo: null };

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
  db.assignment.findFirst.mockResolvedValue({ id: "a1", sourceId: null, copies: [] });
  db.assignment.findMany.mockResolvedValue([]);
  db.assignment.findUnique.mockResolvedValue(null);
  db.course.findMany.mockResolvedValue([]);
});

describe("parseAssignmentInput", () => {
  const body = { title: " 第一週 ", mode: "HOMEWORK", startsAt: START, endsAt: END, problemIds: ["p1", "p2", "p1"] };

  it("trims the name, drops repeated problems and fills exam defaults", () => {
    expect(parseAssignmentInput(body)).toEqual({ ok: true, value: input });
    expect(parseAssignmentInput({ ...body, startsAt: "", endsAt: null })).toMatchObject({ ok: true, value: { startsAt: null, endsAt: null } });
  });

  it("keeps self-study off unless the teacher turns it on, and always off for an exam", () => {
    expect(parseAssignmentInput(body)).toMatchObject({ ok: true, value: { selfStudy: false } });
    expect(parseAssignmentInput({ ...body, selfStudy: true })).toMatchObject({ ok: true, value: { selfStudy: true } });
    expect(parseAssignmentInput({ ...body, mode: "EXAM", selfStudy: true })).toMatchObject({ ok: true, value: { selfStudy: false } });
    expect(parseAssignmentInput({ ...body, selfStudy: "on" })).toEqual({ ok: false, error: "資料格式錯誤" });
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

describe("parseAssignmentInput: apply AI grades directly", () => {
  const body = { title: "第一週", mode: "HOMEWORK", problemIds: ["p1"] };
  it("is off by default with 90 and 50 as the review thresholds", () => {
    expect(parseAssignmentInput(body)).toMatchObject({ ok: true, value: { autoPublish: false, autoPublishHigh: 90, autoPublishLow: 50 } });
    expect(parseAssignmentInput({ ...body, autoPublish: true, autoPublishHigh: 85, autoPublishLow: 60 })).toMatchObject({ ok: true, value: { autoPublish: true, autoPublishHigh: 85, autoPublishLow: 60 } });
  });
  it("rejects thresholds out of range or in the wrong order", () => {
    expect(parseAssignmentInput({ ...body, autoPublish: "yes" })).toEqual({ ok: false, error: "資料格式錯誤" });
    expect(parseAssignmentInput({ ...body, autoPublishHigh: 101 })).toMatchObject({ ok: false });
    expect(parseAssignmentInput({ ...body, autoPublishLow: 1.5 })).toMatchObject({ ok: false });
    expect(parseAssignmentInput({ ...body, autoPublishHigh: 60, autoPublishLow: 60 })).toEqual({ ok: false, error: "直接套用 AI 評分：低分門檻要小於高分門檻" });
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

describe("applying an assignment to other classes", () => {
  const otherClass = { id: "c2", name: "程式設計 B 班", languageId: "python-3" };

  it("creates a synced copy in each class with the same settings and problems", async () => {
    db.course.findMany.mockResolvedValueOnce([otherClass]);
    db.assignment.create.mockResolvedValueOnce({ id: "a1" }).mockResolvedValueOnce({ id: "copy-1" });
    expect(await saveAssignment(COURSE, { ...input, applyTo: ["c2", "c1"] }, "t@example.test")).toEqual({ ok: true, id: "a1" });
    // The course itself is never a target.
    expect(db.course.findMany.mock.calls[0][0].where).toEqual({ id: { in: ["c2"] } });
    expect(db.assignment.create.mock.calls[1][0].data).toMatchObject({ courseId: "c2", sourceId: "a1", title: "第一週", startsAt: new Date(START), endsAt: new Date(END) });
    expect(db.courseProblem.upsert.mock.calls.slice(2).map((call) => call[0].create)).toEqual([
      { courseId: "c2", problemId: "p1", assignmentId: "copy-1", order: 0 },
      { courseId: "c2", problemId: "p2", assignmentId: "copy-1", order: 1 },
    ]);
    expect(db.rosterLog.create.mock.calls.map((call) => call[0].data)).toEqual([
      expect.objectContaining({ action: "assignment_created", courseId: "c1" }),
      expect.objectContaining({ action: "assignment_applied", courseId: "c2" }),
    ]);
  });

  it("updates existing copies and takes the assignment out of classes no longer ticked", async () => {
    db.assignment.findFirst.mockResolvedValueOnce({ id: "a1", sourceId: null, copies: [{ courseId: "c2" }, { courseId: "c3" }] });
    db.course.findMany.mockResolvedValueOnce([otherClass]);
    db.assignment.findMany.mockResolvedValueOnce([{ id: "copy-3", courseId: "c3" }]);
    db.assignment.findUnique.mockResolvedValueOnce({ id: "copy-2" });
    db.assignment.update.mockResolvedValueOnce({ id: "a1" }).mockResolvedValueOnce({ id: "copy-2" });
    expect(await saveAssignment(COURSE, { ...input, applyTo: ["c2"] }, "t@example.test", "a1")).toEqual({ ok: true, id: "a1" });
    expect(db.assignment.delete).toHaveBeenCalledWith({ where: { id: "copy-3" } });
    expect(db.assignment.update.mock.calls[1][0]).toMatchObject({ where: { id: "copy-2" }, data: { title: "第一週" } });
    // Without a list (an older form), the classes it is applied to now stay.
    db.assignment.findFirst.mockResolvedValueOnce({ id: "a1", sourceId: null, copies: [{ courseId: "c2" }] });
    db.course.findMany.mockResolvedValueOnce([otherClass]);
    await saveAssignment(COURSE, input, "t@example.test", "a1");
    expect(db.course.findMany.mock.calls.at(-1)?.[0].where).toEqual({ id: { in: ["c2"] } });
  });

  it("refuses another language, and a class that already has one of the problems, saving nothing", async () => {
    db.course.findMany.mockResolvedValueOnce([{ ...otherClass, languageId: "java" }]);
    expect(await saveAssignment(COURSE, { ...input, applyTo: ["c2"] }, "t@example.test")).toEqual({ ok: false, reason: "invalid", error: "只能套用到相同程式語言的其他班級" });
    db.course.findMany.mockResolvedValueOnce([otherClass]);
    db.courseProblem.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([{ problem: { title: "加總" }, assignment: { title: "B 班小考" } }]);
    expect(await saveAssignment(COURSE, { ...input, applyTo: ["c2"] }, "t@example.test")).toEqual({
      ok: false,
      reason: "invalid",
      error: "「程式設計 B 班」「加總」已在「B 班小考」，同一題在一門課只能放在一份作業，沒有套用",
    });
  });

  it("does not let a class edit an assignment applied from another class", async () => {
    db.assignment.findFirst.mockResolvedValueOnce({ id: "copy-2", sourceId: "a1", copies: [] });
    expect(await saveAssignment({ id: "c2", languageId: "python-3" }, input, "t2@example.test", "copy-2")).toEqual({ ok: false, reason: "invalid", error: COPY_LOCKED });
    expect(db.assignment.update).not.toHaveBeenCalled();
  });

  it("removing a copy only takes it out of that class", async () => {
    db.assignment.findFirst.mockResolvedValueOnce({ sourceId: "a1", copies: [] });
    db.assignment.deleteMany.mockResolvedValueOnce({ count: 1 });
    expect(await deleteAssignment("c2", "copy-2", "t2@example.test")).toBe(true);
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "assignment_copy_removed", courseId: "c2" });
  });
});

describe("deleteAssignment, listAssignments and listBankChoices", () => {
  it("deletes only an assignment of the course", async () => {
    db.assignment.findFirst.mockResolvedValueOnce(null);
    expect(await deleteAssignment("c1", "a9", "t@example.test")).toBe(false);
    db.assignment.deleteMany.mockResolvedValueOnce({ count: 1 });
    expect(await deleteAssignment("c1", "a1", "t@example.test")).toBe(true);
    expect(db.assignment.deleteMany).toHaveBeenLastCalledWith({ where: { id: "a1", courseId: "c1" } });
  });

  it("lists assignments with their state and marks bank problems already used", async () => {
    db.assignment.findMany.mockResolvedValueOnce([
      { id: "a1", title: "第一週", mode: "HOMEWORK", startsAt: new Date(START), endsAt: new Date(END), leaveLimit: 3, testWeight: 30, referenceConcepts: ["lists", "retired-id", "print"], course: { languageId: "python-3" }, problems: [{ problem: { id: "p1", slug: "s1", title: "加總" } }], source: null, copies: [{ course: { id: "c2", name: "程式設計 B 班" } }] },
    ]);
    db.problem.findMany.mockResolvedValueOnce([
      { id: "p1", slug: "s1", title: "加總", concepts: ["accumulator", "for-range", "retired-id"], difficulty: 2, courses: [{ assignmentId: "a1" }] },
      { id: "p2", slug: "s2", title: "乘積", concepts: [], difficulty: null, courses: [] },
    ]);
    const result = { assignments: await listAssignments("c1", new Date("2026-12-05T00:00:00Z")), bank: await listBankChoices("c1", "python-3") };
    expect(result.assignments[0]).toMatchObject({ id: "a1", state: "open", startsAt: START, problems: [{ id: "p1", slug: "s1", title: "加總" }], referenceConcepts: ["print", "lists"] });
    expect(result.assignments[0]).not.toHaveProperty("course");
    expect(result.assignments[0]).toMatchObject({ source: null, appliedTo: [{ courseId: "c2", courseName: "程式設計 B 班" }] });
    expect(result.bank.map((problem) => problem.assignmentId)).toEqual(["a1", null]);
    // Knowledge points come with their names in catalog order; ids no longer in the catalog are dropped.
    expect(result.bank[0].concepts.map((concept) => concept.id)).toEqual(["for-range", "accumulator"]);
    expect(result.bank[0].concepts[0].name).toBeTruthy();
  });

  it("lists the newest assignment first, by start time or, without one, by when it was created", async () => {
    const row = (id: string, startsAt: string | null, createdAt: string) => ({ id, title: id, mode: "HOMEWORK", startsAt: startsAt ? new Date(startsAt) : null, endsAt: null, createdAt: new Date(createdAt), referenceConcepts: [], course: { languageId: "python-3" }, problems: [], source: null, copies: [] });
    db.assignment.findMany.mockResolvedValueOnce([
      row("week1", "2026-12-01T00:00:00Z", "2026-11-20T00:00:00Z"),
      row("no-start", null, "2026-12-03T00:00:00Z"),
      row("exam", "2026-12-20T00:00:00Z", "2026-11-20T00:00:00Z"),
    ]);
    const list = await listAssignments("c1", new Date("2026-12-05T00:00:00Z"));
    expect(list.map((assignment) => assignment.id)).toEqual(["exam", "no-start", "week1"]);
  });
});

describe("selfStudyFor", () => {
  it("follows the homework assignment holding the problem, never an exam or a problem outside the course", async () => {
    expect(await selfStudyFor(null, "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", selfStudy: true } });
    expect(await selfStudyFor("c1", "p1")).toBe(true);
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", selfStudy: false } });
    expect(await selfStudyFor("c1", "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "EXAM", selfStudy: true } });
    expect(await selfStudyFor("c1", "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce(null);
    expect(await selfStudyFor("c1", "p1")).toBe(false);
  });
});
