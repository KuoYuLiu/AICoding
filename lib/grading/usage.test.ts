import { describe, expect, it } from "vitest";
import { DIMENSION_NAMES, toStoredGrade } from "./rubric";
import { aiLevelsOf, computeAgreement, estimateCostUsd, graderEntryCostUsd } from "./usage";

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
