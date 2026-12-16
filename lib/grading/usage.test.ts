import { describe, expect, it } from "vitest";
import { DIMENSION_NAMES, toStoredGrade } from "./rubric";
import { aiLevelsOf, buildUsageReport, teacherReviewed, computeAgreement, estimateCostUsd, graderEntryCostUsd, type AttemptUsage } from "./usage";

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

describe("buildUsageReport", () => {
  const attempt = (over: Partial<AttemptUsage> = {}): AttemptUsage => ({
    finished: true,
    reviews: 0,
    studentTurns: 4,
    assistantInput: 1000,
    assistantOutput: 100,
    assistantCostUsd: 0.01,
    graderInput: 2000,
    graderOutput: 200,
    graderCostUsd: 0.02,
    safeFallbacks: 0,
    published: [],
    unreviewed: 0,
    ...over,
  });
  const day = (n: number) => new Date(Date.UTC(2026, 11, n));

  it("totals each problem, assignment and course, newest assignment first", () => {
    const report = buildUsageReport([
      {
        id: "c1",
        name: "程式設計",
        term: "115-1",
        assignments: [
          { id: "a1", title: "第一週", mode: "HOMEWORK", startsAt: day(1), createdAt: day(1), problems: [{ problemId: "p1", title: "加總" }, { problemId: "p2", title: "平均" }] },
          { id: "a2", title: "期中考", mode: "EXAM", startsAt: day(10), createdAt: day(2), problems: [{ problemId: "p3", title: "最大值" }] },
          { id: "a3", title: "沒人做", mode: "HOMEWORK", startsAt: null, createdAt: day(12), problems: [{ problemId: "p4", title: "空" }] },
        ],
        attempts: [
          { problemId: "p1", problemTitle: "加總", usage: attempt({ published: [{ result: grade(3), audit: [] }] }) },
          { problemId: "p1", problemTitle: "加總", usage: attempt({ finished: false, reviews: 1, safeFallbacks: 1 }) },
          { problemId: "p3", problemTitle: "最大值", usage: attempt({ studentTurns: 2, unreviewed: 2 }) },
          { problemId: "gone", problemTitle: "移除的題目", usage: attempt() },
        ],
      },
    ]);
    expect(report.started).toBe(4);
    expect(report.costUsd).toBeCloseTo(0.12);
    expect(report.agreement.graded).toBe(1);
    expect(report.unreviewedPublished).toBe(2);
    const [course] = report.courses;
    expect(course.started).toBe(4);
    expect(course.reviews).toBe(1);
    expect(course.assignments.map((item) => item.title)).toEqual(["期中考", "第一週", "已移出課程的題目"]);
    const week = course.assignments[1];
    expect(week).toMatchObject({ id: "a1", started: 2, finished: 1, problemCount: 2, safeFallbacks: 1, avgTurns: 4 });
    expect(week.problems.map((row) => row.title)).toEqual(["加總"]);
    expect(week.costPerAttemptUsd).toBeCloseTo(0.03);
    expect(week.agreement.exactRate).toBe(1);
    expect(course.assignments[0].agreement.exactRate).toBeNull();
    expect(course.assignments[2]).toMatchObject({ id: null, mode: null, started: 1 });
  });

  it("is empty without courses", () => {
    const report = buildUsageReport([]);
    expect(report).toMatchObject({ started: 0, costUsd: 0, costPerAttemptUsd: 0, courses: [] });
  });
});

describe("teacherReviewed", () => {
  it("counts a teacher's edit or publish, not an automatic publish", () => {
    expect(teacherReviewed([{ action: "ai_graded", detailJson: {}, actorEmail: "ai-grader" }, { action: "published", detailJson: {}, actorEmail: "t@example.test" }])).toBe(true);
    expect(teacherReviewed([{ action: "edited", detailJson: {}, actorEmail: "t@example.test" }, { action: "auto_published", detailJson: {}, actorEmail: "ai-grader" }])).toBe(true);
    expect(teacherReviewed([{ action: "ai_graded", detailJson: {}, actorEmail: "ai-grader" }, { action: "auto_published", detailJson: {}, actorEmail: "ai-grader" }])).toBe(false);
    expect(teacherReviewed([{ action: "published", detailJson: {}, actorEmail: "platform-rules" }])).toBe(false);
    expect(teacherReviewed([])).toBe(false);
  });
});
