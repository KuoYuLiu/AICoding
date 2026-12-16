import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
  problem: { findMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));
const authoring = vi.hoisted(() => ({ createProblem: vi.fn() }));
vi.mock("@/lib/problems/authoring", async (original) => ({ ...(await original<typeof import("@/lib/problems/authoring")>()), ...authoring }));
const writer = vi.hoisted(() => ({ writeVerifiedProblem: vi.fn() }));
vi.mock("./writer", async (original) => ({ ...(await original<typeof import("./writer")>()), ...writer }));

import { assignmentSelfStudy, closeOpenReviews, formatReviewStatus, startReview } from "./reviews";

function parent(overrides: Record<string, unknown> = {}) {
  return {
    userId: "u1",
    status: "IN_PROGRESS",
    courseId: "c1",
    reviewOfId: null,
    problemId: "p1",
    course: { ownerId: "t1" },
    problem: { title: "1 加到 n", languageId: "python-3", difficulty: 3 },
    reviews: [],
    ...overrides,
  };
}

const deps = { writer: { write: vi.fn() }, runner: { run: vi.fn() } };

beforeEach(() => {
  vi.clearAllMocks();
  db.attempt.findUnique.mockResolvedValue(parent());
  db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", selfStudy: true } });
  db.problem.findMany.mockResolvedValue([]);
  db.attempt.count.mockResolvedValue(0);
  db.attempt.create.mockResolvedValue({ id: "r1" });
  db.$transaction.mockImplementation(async (run: (tx: typeof db) => Promise<unknown>) => run(db));
});

describe("startReview", () => {
  it("picks a bank problem on the knowledge point, easier than the original, outside the course and new to the student", async () => {
    db.problem.findMany.mockResolvedValue([
      { id: "p-ai", title: "AI 題", concepts: ["for-range"], difficulty: 2, aiReviewPending: true },
      { id: "p-bank", title: "印出 1 到 n", concepts: ["for-range"], difficulty: 2, aiReviewPending: false },
    ]);
    const outcome = await startReview("a1", "for-range", deps);
    expect(db.problem.findMany.mock.calls[0][0].where).toEqual({
      languageId: "python-3",
      concepts: { has: "for-range" },
      difficulty: { lte: 2 },
      courses: { none: { courseId: "c1" } },
      attempts: { none: { userId: "u1", courseId: "c1" } },
    });
    expect(db.attempt.create).toHaveBeenCalledWith({ data: { userId: "u1", problemId: "p-bank", courseId: "c1", reviewOfId: "a1", reviewConceptId: "for-range" }, select: { id: true } });
    expect(outcome).toEqual({ ok: true, review: { attemptId: "r1", href: "/courses/c1/practice/r1", title: "印出 1 到 n", conceptName: expect.any(String), status: "IN_PROGRESS" } });
    expect(writer.writeVerifiedProblem).not.toHaveBeenCalled();
  });

  it("has AI write a verified problem when the bank has none, authored by the course's teacher and marked for checking", async () => {
    writer.writeVerifiedProblem.mockResolvedValueOnce({ title: "練習：for 迴圈" });
    authoring.createProblem.mockResolvedValueOnce({ id: "p-new", slug: "t-new" });
    const outcome = await startReview("a1", "for-range", deps);
    expect(writer.writeVerifiedProblem.mock.calls[0][2]).toMatchObject({ languageId: "python-3", difficulty: 2, avoidTitles: ["1 加到 n"], concept: { id: "for-range" } });
    expect(authoring.createProblem).toHaveBeenCalledWith({ title: "練習：for 迴圈" }, "t1", { aiGenerated: true });
    expect(outcome).toMatchObject({ ok: true, review: { title: "練習：for 迴圈" } });
  });

  it("reports when neither the bank nor AI has a problem", async () => {
    writer.writeVerifiedProblem.mockResolvedValueOnce(null);
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "no_problem" });
    expect(db.attempt.create).not.toHaveBeenCalled();
  });

  it("refuses outside self-study homework, on a review, with one open, past the limit or for an unknown point", async () => {
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", selfStudy: false } });
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "not_allowed" });
    db.attempt.findUnique.mockResolvedValueOnce(parent({ reviewOfId: "a0" }));
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "not_allowed" });
    db.attempt.findUnique.mockResolvedValueOnce(parent({ status: "COMPLETED" }));
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "not_allowed" });
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "EXAM", selfStudy: true } });
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "not_allowed" });
    db.attempt.findUnique.mockResolvedValueOnce(parent({ reviews: [{ status: "IN_PROGRESS" }] }));
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "busy" });
    db.attempt.findUnique.mockResolvedValueOnce(parent({ reviews: [{ status: "COMPLETED" }, { status: "INCOMPLETE" }] }));
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "limit" });
    expect(await startReview("a1", "no-such-point", deps)).toEqual({ ok: false, reason: "unknown_concept" });
    expect(db.attempt.create).not.toHaveBeenCalled();
  });

  it("does not open a second review when another request got there first", async () => {
    db.problem.findMany.mockResolvedValue([{ id: "p-bank", title: "印出 1 到 n", concepts: ["for-range"], difficulty: 1, aiReviewPending: false }]);
    db.attempt.count.mockResolvedValueOnce(1);
    expect(await startReview("a1", "for-range", deps)).toEqual({ ok: false, reason: "busy" });
  });
});

describe("formatReviewStatus and closeOpenReviews", () => {
  it("lists the reviews for the assistant with the limit", () => {
    expect(formatReviewStatus([])).toBe("複習題：（本題還沒有出過複習題）");
    expect(formatReviewStatus([{ attemptId: "r1", href: "", title: "印出 1 到 n", conceptName: "for 迴圈", status: "COMPLETED" }])).toBe(
      "複習題：「印出 1 到 n」（練習 for 迴圈，已完成）；本題已出 1 題，上限 2 題。",
    );
  });

  it("ends open reviews as not completed", async () => {
    const at = new Date("2026-12-05T08:00:00Z");
    await closeOpenReviews(db as never, "a1", at);
    expect(db.attempt.updateMany).toHaveBeenCalledWith({ where: { reviewOfId: "a1", status: "IN_PROGRESS" }, data: { status: "INCOMPLETE", finishedAt: at } });
  });
});

describe("assignmentSelfStudy", () => {
  it("follows the homework holding the problem, never an exam or a preview", async () => {
    expect(await assignmentSelfStudy(null, "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", selfStudy: true } });
    expect(await assignmentSelfStudy("c1", "p1")).toBe(true);
    expect(db.courseProblem.findUnique.mock.calls.at(-1)?.[0].where).toEqual({ courseId_problemId: { courseId: "c1", problemId: "p1" } });
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "HOMEWORK", selfStudy: false } });
    expect(await assignmentSelfStudy("c1", "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { mode: "EXAM", selfStudy: true } });
    expect(await assignmentSelfStudy("c1", "p1")).toBe(false);
    db.courseProblem.findUnique.mockResolvedValueOnce(null);
    expect(await assignmentSelfStudy("c1", "p1")).toBe(false);
  });
});
