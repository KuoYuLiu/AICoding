import { beforeEach, describe, expect, it, vi } from "vitest";

const tx = vi.hoisted(() => ({ grade: { create: vi.fn() }, gradeAuditLog: { create: vi.fn() } }));
const db = vi.hoisted(() => ({
  course: { findFirst: vi.fn() },
  attempt: { findMany: vi.fn() },
  problem: { findMany: vi.fn() },
  grade: { findUnique: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
const grader = vi.hoisted(() => ({ gradeVersion: vi.fn() }));
vi.mock("@/lib/db", () => ({ getDb: () => db }));
vi.mock("@/lib/ai/grader", () => ({ gradeVersion: grader.gradeVersion, createGraderModel: () => ({}) }));

import { applyReviewAction, countWaitingByCourse, groupQueueByAssignment, listReviewCounts, listReviewQueue, parseReviewAction, gradeCourseOwner, type QueueItem } from "./review";
import { DIMENSION_NAMES, toStoredGrade } from "./rubric";

const TEACHER = "teacher@example.test";
const stored = toStoredGrade({
  dimensions: DIMENSION_NAMES.map((name) => ({ name, level: 3, evidence: ["第 1 輪"], comment: "AI 評語" })),
  feedback_to_student: "AI 回饋",
  confidence: "中",
  flags: [],
});
const levels = (level: number) => Object.fromEntries(DIMENSION_NAMES.map((name) => [name, level]));
const comments = Object.fromEntries(DIMENSION_NAMES.map((name) => [name, "老師評語"]));

function gradeRow(status: string, version = 1) {
  return { id: "g1", attemptId: "a1", version, status, resultJson: stored };
}

beforeEach(() => {
  vi.clearAllMocks();
  db.grade.findUnique.mockResolvedValue(gradeRow("AI_GRADED"));
  db.grade.findFirst.mockResolvedValue({ id: "g1" });
  db.$transaction.mockImplementation(async (arg: unknown) =>
    typeof arg === "function" ? (arg as (client: typeof tx) => unknown)(tx) : Promise.all(arg as Promise<unknown>[]),
  );
  tx.grade.create.mockResolvedValue({ id: "g2" });
  grader.gradeVersion.mockResolvedValue(stored);
});

describe("parseReviewAction", () => {
  it("accepts well-formed actions only", () => {
    expect(parseReviewAction({ action: "confirm" })).toEqual({ action: "confirm" });
    expect(parseReviewAction({ action: "regrade", note: "  再看第 3 輪 " })).toEqual({ action: "regrade", note: "再看第 3 輪" });
    expect(parseReviewAction({ action: "regrade", note: " " })).toBeNull();
    expect(parseReviewAction({ action: "edit", levels: levels(4), comments, feedback: "好" })).toMatchObject({ action: "edit" });
    expect(parseReviewAction({ action: "edit", levels: { ...levels(4), 題目理解: 5 }, comments, feedback: "好" })).toBeNull();
    expect(parseReviewAction({ action: "delete" })).toBeNull();
    expect(parseReviewAction(null)).toBeNull();
  });
});

describe("applyReviewAction", () => {
  it("follows AI 已評 → 教師已確認 → 已公佈 and logs each step", async () => {
    expect(await applyReviewAction("g1", TEACHER, { action: "publish" })).toEqual({ ok: false, reason: "invalid_state" });
    expect(await applyReviewAction("g1", TEACHER, { action: "confirm" })).toEqual({ ok: true, gradeId: "g1" });
    expect(db.grade.update).toHaveBeenLastCalledWith({ where: { id: "g1" }, data: { status: "TEACHER_CONFIRMED" } });

    db.grade.findUnique.mockResolvedValue(gradeRow("TEACHER_CONFIRMED"));
    expect(await applyReviewAction("g1", TEACHER, { action: "publish" })).toEqual({ ok: true, gradeId: "g1" });
    expect(db.grade.update).toHaveBeenLastCalledWith({ where: { id: "g1" }, data: { status: "PUBLISHED" } });
    expect(db.gradeAuditLog.create.mock.calls.map((call) => call[0].data.action)).toEqual(["confirmed", "published"]);
    expect(db.gradeAuditLog.create.mock.calls.every((call) => call[0].data.actorEmail === TEACHER)).toBe(true);
  });

  it("edits levels, recomputes the total and logs before and after", async () => {
    const outcome = await applyReviewAction("g1", TEACHER, { action: "edit", levels: levels(4), comments, feedback: "老師回饋" });
    expect(outcome.ok).toBe(true);
    const update = db.grade.update.mock.calls[0][0];
    expect(update.data.total).toBe(100);
    expect(update.data.resultJson.feedback_to_student).toBe("老師回饋");
    // Evidence from the AI stays.
    expect(update.data.resultJson.dimensions[0].evidence).toEqual(["第 1 輪"]);
    const audit = db.gradeAuditLog.create.mock.calls[0][0].data;
    expect(audit.action).toBe("edited");
    expect(audit.detailJson.before.total).toBe(75);
    expect(audit.detailJson.after.total).toBe(100);
  });

  it("regrades into a new version and keeps the old one", async () => {
    db.grade.findUnique.mockResolvedValue(gradeRow("TEACHER_CONFIRMED", 1));
    const outcome = await applyReviewAction("g1", TEACHER, { action: "regrade", note: "第 3 輪有考慮邊界" });
    expect(outcome).toEqual({ ok: true, gradeId: "g2" });
    expect(tx.grade.create).toHaveBeenCalledWith({ data: { attemptId: "a1", version: 2, status: "PENDING" }, select: { id: true } });
    expect(tx.gradeAuditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ gradeId: "g1", action: "regrade_requested", detailJson: { note: "第 3 輪有考慮邊界", newVersion: 2 } }),
    });
    expect(grader.gradeVersion).toHaveBeenCalledWith("g2", expect.anything(), "第 3 輪有考慮邊界");
    expect(db.grade.update).not.toHaveBeenCalled();
  });

  it("never changes a published grade or an older version", async () => {
    db.grade.findUnique.mockResolvedValue(gradeRow("PUBLISHED"));
    for (const action of [{ action: "confirm" }, { action: "regrade", note: "x" }, { action: "edit", levels: levels(1), comments, feedback: "" }] as const) {
      expect(await applyReviewAction("g1", TEACHER, action)).toEqual({ ok: false, reason: "invalid_state" });
    }
    db.grade.findUnique.mockResolvedValue(gradeRow("AI_GRADED"));
    db.grade.findFirst.mockResolvedValue({ id: "g2" });
    expect(await applyReviewAction("g1", TEACHER, { action: "confirm" })).toEqual({ ok: false, reason: "not_latest" });
    expect(db.grade.update).not.toHaveBeenCalled();
  });

  it("retries a pending grade", async () => {
    db.grade.findUnique.mockResolvedValue({ ...gradeRow("PENDING"), resultJson: null });
    expect(await applyReviewAction("g1", TEACHER, { action: "retry" })).toEqual({ ok: true, gradeId: "g1" });
    grader.gradeVersion.mockResolvedValueOnce(null);
    expect(await applyReviewAction("g1", TEACHER, { action: "retry" })).toEqual({ ok: false, reason: "grading_failed" });
    expect(await applyReviewAction("g1", TEACHER, { action: "edit", levels: levels(2), comments, feedback: "" })).toEqual({ ok: false, reason: "invalid_state" });
  });
});

describe("gradeCourseOwner", () => {
  it("only matches grades in courses the user teaches or assists on", async () => {
    db.grade.findFirst.mockResolvedValueOnce(null);
    expect(await gradeCourseOwner("g1", { id: "t2", role: "TEACHER" })).toBeNull();
    expect(db.grade.findFirst.mock.lastCall?.[0].where).toEqual({ id: "g1", attempt: { course: { OR: [{ ownerId: "t2" }, { staff: { some: { userId: "t2" } } }] } } });
    db.grade.findFirst.mockResolvedValueOnce({ attempt: { course: { ownerId: "t1" } } });
    expect(await gradeCourseOwner("g1", { id: "ta", role: "TA" })).toBe("t1");
  });
});

function queueItem(id: string, assignment: QueueItem["assignment"], gradeStatus: QueueItem["gradeStatus"]): QueueItem {
  return {
    attemptId: id,
    courseId: "c1",
    studentName: id,
    studentEmail: `${id}@example.test`,
    studentNumber: null,
    problemId: "p1",
    problemTitle: "題目",
    problemOrder: 0,
    assignment,
    attemptStatus: "COMPLETED",
    finishedAt: null,
    gradeStatus,
    gradeVersion: 1,
    total: null,
    flaggedEdits: 0,
    integrityFlags: 0,
  };
}

describe("listReviewQueue", () => {
  it("returns null for a course outside the viewer's courses without reading attempts", async () => {
    db.course.findFirst.mockResolvedValue(null);
    expect(await listReviewQueue({ id: "u1", role: "TA" }, "c9")).toBeNull();
    expect(db.course.findFirst.mock.calls[0][0].where).toMatchObject({ id: "c9", OR: [{ ownerId: "u1" }, { staff: { some: { userId: "u1" } } }] });
    expect(db.attempt.findMany).not.toHaveBeenCalled();
  });

  it("lists only that course's finished attempts with their assignment", async () => {
    db.course.findFirst.mockResolvedValue({ id: "c1" });
    db.attempt.findMany.mockResolvedValue([
      {
        id: "a1",
        status: "COMPLETED",
        finishedAt: new Date("2026-12-01T00:00:00Z"),
        user: { name: "Google 名", email: "s@example.test", roster: [{ courseId: "c2", studentNumber: "X", name: "別課" }, { courseId: "c1", studentNumber: "B1", name: "王小明" }] },
        problem: { id: "p1", title: "加總", courses: [{ order: 2, assignment: { id: "as1", title: "第一週", mode: "EXAM", endsAt: new Date("2026-12-02T00:00:00Z") } }] },
        grades: [{ status: "AI_GRADED", version: 1, total: 15 }],
        _count: { editEvents: 0, examEvents: 0 },
      },
    ]);
    const items = await listReviewQueue({ id: "u1", role: "TEACHER" }, "c1");
    expect(db.attempt.findMany.mock.calls[0][0].where).toEqual({ courseId: "c1", status: { not: "IN_PROGRESS" }, reviewOfId: null });
    expect(items).toEqual([
      expect.objectContaining({ studentName: "王小明", studentNumber: "B1", problemId: "p1", problemOrder: 2, assignment: { id: "as1", title: "第一週", mode: "EXAM", endsAt: "2026-12-02T00:00:00.000Z" } }),
    ]);
  });
});

describe("groupQueueByAssignment", () => {
  const week1 = { id: "as1", title: "第一週", mode: "HOMEWORK" as const, endsAt: "2026-12-01T00:00:00.000Z" };
  const exam = { id: "as2", title: "期中考", mode: "EXAM" as const, endsAt: "2026-12-05T00:00:00.000Z" };
  const week2 = { id: "as3", title: "第二週", mode: "HOMEWORK" as const, endsAt: "2026-12-08T00:00:00.000Z" };

  it("groups by assignment, waiting work first, then the latest deadline, removed problems last", () => {
    const groups = groupQueueByAssignment([
      queueItem("a1", week1, "AI_GRADED"),
      queueItem("a2", null, "AI_GRADED"),
      queueItem("a3", exam, "PUBLISHED"),
      queueItem("a4", week1, "PUBLISHED"),
      queueItem("a5", week2, "TEACHER_CONFIRMED"),
    ]);
    expect(groups.map((group) => [group.title, group.waiting, group.items.map((item) => item.attemptId)])).toEqual([
      ["第一週", 1, ["a1", "a4"]],
      ["第二週", 0, ["a5"]],
      ["期中考", 0, ["a3"]],
      ["已移出課程的題目", 1, ["a2"]],
    ]);
    expect(groups[2].mode).toBe("EXAM");
  });

  it("returns no groups for an empty queue", () => {
    expect(groupQueueByAssignment([])).toEqual([]);
  });

  it("adds up summary rows by the attempts they stand for", () => {
    const row = (problemId: string, gradeStatus: "AI_GRADED" | "PUBLISHED", count: number) => ({ problemId, problemTitle: problemId, problemOrder: 0, assignment: week1, gradeStatus, count });
    const [group] = groupQueueByAssignment([row("p1", "AI_GRADED", 3), row("p1", "PUBLISHED", 5), row("p2", "AI_GRADED", 2)]);
    expect([group.waiting, group.total, group.items.length]).toEqual([5, 10, 3]);
  });
});

describe("listReviewCounts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("counts finished attempts by problem and latest grade status without reading the attempts' details", async () => {
    const assignment = { id: "as1", title: "第一週", mode: "HOMEWORK", endsAt: new Date("2026-12-01T00:00:00Z") };
    db.course.findFirst.mockResolvedValue({ id: "c1", problems: [{ problemId: "p1", order: 2, assignment }] });
    db.attempt.findMany.mockResolvedValue([
      { problemId: "p1", grades: [{ status: "AI_GRADED" }] },
      { problemId: "p1", grades: [{ status: "AI_GRADED" }] },
      { problemId: "p1", grades: [{ status: "PUBLISHED" }] },
      { problemId: "p9", grades: [] },
    ]);
    db.problem.findMany.mockResolvedValue([
      { id: "p1", title: "加總" },
      { id: "p9", title: "移出的題目" },
    ]);
    const counts = await listReviewCounts({ id: "t1", role: "TEACHER" }, "c1");
    expect(counts).toEqual([
      { problemId: "p1", problemTitle: "加總", problemOrder: 2, assignment: { id: "as1", title: "第一週", mode: "HOMEWORK", endsAt: "2026-12-01T00:00:00.000Z" }, gradeStatus: "AI_GRADED", count: 2 },
      { problemId: "p1", problemTitle: "加總", problemOrder: 2, assignment: { id: "as1", title: "第一週", mode: "HOMEWORK", endsAt: "2026-12-01T00:00:00.000Z" }, gradeStatus: "PUBLISHED", count: 1 },
      { problemId: "p9", problemTitle: "移出的題目", problemOrder: 0, assignment: null, gradeStatus: null, count: 1 },
    ]);
    expect(db.attempt.findMany.mock.calls[0][0].where).toEqual({ courseId: "c1", status: { not: "IN_PROGRESS" }, reviewOfId: null });
  });

  it("returns null for a course outside the viewer's scope", async () => {
    db.course.findFirst.mockResolvedValue(null);
    expect(await listReviewCounts({ id: "t1", role: "TEACHER" }, "c1")).toBeNull();
    expect(db.attempt.findMany).not.toHaveBeenCalled();
  });
});

describe("countWaitingByCourse", () => {
  it("counts by each attempt's latest grade", async () => {
    db.attempt.findMany.mockResolvedValue([
      { courseId: "c1", grades: [{ status: "AI_GRADED" }] },
      { courseId: "c1", grades: [{ status: "PENDING" }] },
      { courseId: "c1", grades: [{ status: "PUBLISHED" }] },
      { courseId: "c2", grades: [] },
    ]);
    const counts = await countWaitingByCourse(["c1", "c2"]);
    expect(counts.get("c1")).toBe(2);
    expect(counts.get("c2")).toBeUndefined();
  });

  it("does not query without courses", async () => {
    expect((await countWaitingByCourse([])).size).toBe(0);
    expect(db.attempt.findMany).not.toHaveBeenCalled();
  });
});
