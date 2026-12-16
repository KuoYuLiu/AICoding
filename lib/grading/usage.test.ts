import { describe, expect, it } from "vitest";
import { DIMENSION_NAMES, toStoredGrade } from "./rubric";
import { aiLevelsOf, buildUsageTree, computeAgreement, estimateCostUsd, graderEntryCostUsd, teacherReviewed, type CourseInput } from "./usage";

const grade = (level: number) =>
  toStoredGrade({
    dimensions: DIMENSION_NAMES.map((name) => ({ name, level, evidence: ["e"], comment: "" })),
    feedback_to_student: "f",
    confidence: "中",
    flags: [],
  });
const levels = (level: number) => Object.fromEntries(DIMENSION_NAMES.map((name) => [name, level]));

describe("estimateCostUsd", () => {
  it("uses each model's list price, halved for batches", () => {
    expect(estimateCostUsd(1_000_000, 0, "claude-opus-5-5")).toBe(4);
    expect(estimateCostUsd(0, 1_000_000, "claude-opus-5-5")).toBe(20);
    expect(estimateCostUsd(50_000, 2_000, "claude-opus-5-5")).toBeCloseTo(0.24);
    expect(estimateCostUsd(1_000_000, 1_000_000, "claude-sonnet-5-5")).toBe(12);
    expect(estimateCostUsd(1_000_000, 1_000_000, "claude-opus-5-5", true)).toBe(12);
    // An unknown model is priced as Opus, so the estimate stays an upper bound.
    expect(estimateCostUsd(1_000_000, 0, "some-other-model")).toBe(4);
  });

  it("prices a grader audit entry by its model and batch flag; old entries as direct Opus calls", () => {
    expect(graderEntryCostUsd({ inputTokens: 1_000_000, outputTokens: 0 })).toBe(4);
    expect(graderEntryCostUsd({ inputTokens: 1_000_000, outputTokens: 0, model: "claude-opus-5-5", batch: true })).toBe(2);
    expect(graderEntryCostUsd({ inputTokens: 0, outputTokens: 1_000_000, model: "claude-sonnet-5-5" })).toBe(10);
    expect(graderEntryCostUsd(null)).toBe(0);
  });
});

describe("agreement", () => {
  it("takes the AI's levels from before the teacher's first edit", () => {
    const final = grade(4);
    const audit = [
      { action: "ai_graded", detailJson: {} },
      { action: "edited", detailJson: { before: { levels: levels(3), total: 75 }, after: { levels: levels(4), total: 100 } } },
      { action: "edited", detailJson: { before: { levels: levels(4), total: 100 }, after: { levels: levels(4), total: 100 } } },
    ];
    expect(aiLevelsOf(final, audit)).toEqual({ levels: levels(3), total: 75 });
    expect(aiLevelsOf(final, [{ action: "ai_graded", detailJson: {} }]).total).toBe(100);
  });

  it("reports exact, within-one and total differences", () => {
    const untouched = { result: grade(3), audit: [] };
    const edited = {
      result: toStoredGrade({ ...grade(3), dimensions: grade(3).dimensions.map((item, index) => (index === 0 ? { ...item, level: 1 } : item)) }),
      audit: [{ action: "edited", detailJson: { before: { levels: levels(3), total: 75 } } }],
    };
    const agreement = computeAgreement([untouched, edited]);
    expect(agreement.graded).toBe(2);
    expect(agreement.exactRate).toBe(9 / 10);
    expect(agreement.withinOneRate).toBe(9 / 10);
    expect(agreement.meanTotalDiff).toBe(5);
    expect(agreement.perDimension[0]).toEqual({ name: "題目理解", exactRate: 0.5 });
    expect(computeAgreement([]).exactRate).toBeNull();
  });
});

describe("teacherReviewed", () => {
  it("counts a teacher's edit or publish, not an automatic or bulk publish", () => {
    expect(teacherReviewed([{ action: "published", detailJson: {}, actorEmail: "teacher@example.test" }])).toBe(true);
    expect(teacherReviewed([{ action: "auto_published", detailJson: {}, actorEmail: "ai-grader" }])).toBe(false);
    expect(teacherReviewed([{ action: "published", detailJson: {}, actorEmail: "platform-rules" }])).toBe(false);
    expect(teacherReviewed([{ action: "auto_published", detailJson: {}, actorEmail: "ai-grader" }, { action: "edited", detailJson: {}, actorEmail: "t@example.test" }])).toBe(true);
  });
});

describe("buildUsageTree", () => {
  const OPUS_1M = { inputTokens: 1_000_000, outputTokens: 0, model: "claude-opus-5-5" };
  const published = (actorEmail: string, level = 3) => ({
    resultJson: grade(level),
    auditLogs: [
      { action: "ai_graded", detailJson: OPUS_1M, actorEmail: "ai-grader" },
      { action: "published", detailJson: {}, actorEmail },
    ],
  });
  const attempt = (problemId: string, extra: Partial<CourseInput["attempts"][number]> = {}): CourseInput["attempts"][number] => ({
    status: "COMPLETED",
    review: false,
    problemId,
    problemTitle: problemId,
    messages: [{ role: "STUDENT", model: null, count: 1, inputTokens: 0, outputTokens: 0 }],
    safeFallbacks: 0,
    graderEntries: [OPUS_1M],
    published: [published("teacher@example.test")],
    ...extra,
  });
  const course: CourseInput = {
    id: "c1",
    name: "程式設計",
    assignments: [
      { id: "a1", title: "第一週", mode: "HOMEWORK", problems: [{ id: "p1", title: "加總" }, { id: "p2", title: "連乘" }] },
      { id: "a2", title: "期中考", mode: "EXAM", problems: [{ id: "p3", title: "考題" }] },
    ],
    attempts: [
      attempt("p1"),
      attempt("p1", { published: [published("platform-rules")], safeFallbacks: 1 }),
      // A review problem: its cost goes to p1, but it is not an attempt of its own.
      attempt("p1", { review: true, published: [] }),
      attempt("p2", { status: "IN_PROGRESS", graderEntries: [], published: [] }),
      attempt("p9", { problemTitle: "舊題" }),
    ],
  };

  it("rolls attempts up into course, assignment and problem rows, in order", () => {
    const report = buildUsageTree([course]);
    const [c] = report.courses;
    expect(c.label).toBe("程式設計");
    expect(c.children.map((item) => item.label)).toEqual(["第一週", "期中考", "不在作業中的題目（已移出或刪除作業）"]);
    const [week, exam, loose] = c.children;
    expect(week.mode).toBe("HOMEWORK");
    expect(week.children.map((item) => [item.label, item.usage.started, item.usage.finished])).toEqual([
      ["加總", 2, 2],
      ["連乘", 1, 0],
    ]);
    expect(exam.usage.started).toBe(0);
    expect(loose.children.map((item) => item.label)).toEqual(["舊題"]);
    expect(c.usage.started).toBe(4);
    expect(report.totals.started).toBe(4);
  });

  it("adds a review problem's cost to its original problem, and leaves unreviewed grades out of agreement", () => {
    const report = buildUsageTree([course]);
    const sum = report.courses[0].children[0].children[0];
    // Two grades of p1 plus the review's grading, each 1M input tokens at US$4.
    expect(sum.usage.costUsd).toBeCloseTo(12);
    expect(sum.usage.studentTurns).toBe(2);
    expect(sum.usage.safeFallbacks).toBe(1);
    expect(sum.agreement.graded).toBe(1);
    expect(report.agreement.graded).toBe(2);
    expect(report.unreviewedPublished).toBe(1);
  });
});
