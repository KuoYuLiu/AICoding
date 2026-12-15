import { describe, expect, it } from "vitest";
import { applyIncompleteRule, applyLowEngagementRule, computeExamScore, computeTotal, DIMENSION_NAMES, DIMENSIONS, isLowEngagement, toStoredGrade, validateGradeResult, type GradeResult } from "./rubric";

const valid = (level = 3) => ({
  dimensions: DIMENSION_NAMES.map((name) => ({ name, level, evidence: ["第 1 輪：「輸入是 n」"], comment: "不錯" })),
  feedback_to_student: "做得好。",
  confidence: "高",
  flags: [],
});

describe("computeTotal", () => {
  it("weights add up to 100", () => {
    expect(DIMENSIONS.reduce((sum, item) => sum + item.weight, 0)).toBe(100);
  });

  it("scores level ÷ 4 × weight", () => {
    expect(computeTotal(DIMENSION_NAMES.map((name) => ({ name, level: 3 })))).toBe(75);
    expect(computeTotal(DIMENSION_NAMES.map((name) => ({ name, level: 4 })))).toBe(100);
    expect(computeTotal(DIMENSION_NAMES.map((name) => ({ name, level: 1 })))).toBe(25);
    // 20×1 + 20×0.75 + 25×0.5 + 20×1 + 15×0.25 = 71.25 → 71.3
    expect(
      computeTotal([
        { name: "題目理解", level: 4 },
        { name: "找尋解答語法", level: 3 },
        { name: "組合解題邏輯", level: 2 },
        { name: "語法理解", level: 4 },
        { name: "學習反饋", level: 1 },
      ]),
    ).toBe(71.3);
  });
});

describe("validateGradeResult", () => {
  it("accepts a complete result and orders it like the rubric", () => {
    const shuffled = valid();
    shuffled.dimensions.reverse();
    const checked = validateGradeResult(shuffled);
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(checked.result.dimensions.map((item) => item.name)).toEqual(DIMENSION_NAMES);
  });

  it("rejects missing evidence, bad levels, duplicates and missing fields", () => {
    const noEvidence = valid();
    noEvidence.dimensions[0].evidence = ["  "];
    expect(validateGradeResult(noEvidence)).toMatchObject({ ok: false, errors: ["題目理解: needs evidence"] });

    const badLevel = valid();
    badLevel.dimensions[1].level = 5;
    expect(validateGradeResult(badLevel).ok).toBe(false);

    const duplicate = valid();
    duplicate.dimensions[4] = { ...duplicate.dimensions[0] };
    expect(validateGradeResult(duplicate).ok).toBe(false);

    expect(validateGradeResult({ ...valid(), confidence: "很高" }).ok).toBe(false);
    expect(validateGradeResult({ ...valid(), feedback_to_student: "" }).ok).toBe(false);
    expect(validateGradeResult(null).ok).toBe(false);
  });
});

describe("incomplete attempts", () => {
  it("score 1 on reflection and keep the rest", () => {
    const checked = validateGradeResult(valid(4));
    if (!checked.ok) throw new Error("expected valid");
    const stored = toStoredGrade(applyIncompleteRule(checked.result));
    expect(stored.dimensions.find((item) => item.name === "學習反饋")?.level).toBe(1);
    expect(stored.dimensions.find((item) => item.name === "題目理解")?.level).toBe(4);
    expect(stored.total).toBe(88.8);
  });
});

describe("exam scores", () => {
  it("weights the share of hidden tests against the rubric", () => {
    expect(computeExamScore(75, { testWeight: 30, passed: 6, totalTests: 6 })).toMatchObject({ testScore: 30, thinkingScore: 52.5, total: 82.5 });
    expect(computeExamScore(75, { testWeight: 30, passed: 3, totalTests: 6 })).toMatchObject({ testScore: 15, thinkingScore: 52.5, total: 67.5 });
    expect(computeExamScore(100, { testWeight: 30, passed: 0, totalTests: 0 })).toMatchObject({ testScore: 0, thinkingScore: 70, total: 70 });
    expect(computeExamScore(50, { testWeight: 0, passed: 6, totalTests: 6 })).toMatchObject({ testScore: 0, thinkingScore: 50, total: 50 });
  });

  it("stores the breakdown with the grade", () => {
    const result = {
      dimensions: DIMENSION_NAMES.map((name) => ({ name, level: 3, evidence: ["x"], comment: "" })),
      feedback_to_student: "好",
      confidence: "高" as const,
      flags: [],
    };
    expect(toStoredGrade(result).exam).toBeUndefined();
    const stored = toStoredGrade(result, { testWeight: 30, passed: 6, totalTests: 6 });
    expect(stored.total).toBe(82.5);
    expect(stored.exam).toEqual({ testWeight: 30, passed: 6, totalTests: 6, testScore: 30, thinkingScore: 52.5, rubricTotal: 75 });
  });
});

describe("low engagement", () => {
  const student = (content: string) => ({ role: "STUDENT", content });
  const levels3: GradeResult = {
    dimensions: DIMENSION_NAMES.map((name) => ({ name, level: 3, evidence: ["x"], comment: "好" })),
    feedback_to_student: "好",
    confidence: "中",
    flags: [],
  };

  it("counts at most one student message, or under 20 characters in all, as almost no conversation", () => {
    expect(isLowEngagement([])).toBe(true);
    expect(isLowEngagement([{ role: "ASSISTANT", content: "很長的助理訊息".repeat(10) }, student("輸入是一個正整數 n，要輸出 1 到 n 的總和")])).toBe(true);
    expect(isLowEngagement([student("不懂"), student("還是不懂")])).toBe(true);
    expect(isLowEngagement([student("輸入是一個整數 n"), student("用迴圈從 1 加到 n")])).toBe(false);
  });

  it("does not count answers to the learning-reflection questions", () => {
    const reflection = (content: string) => ({ role: "STUDENT", content, stage: 5 });
    const onlyReflection = [reflection("先讀入 n，再用迴圈從 1 加到 n，最後印出總和"), reflection("卡在 range 的結尾"), reflection("學到 range 不含結尾")];
    expect(isLowEngagement(onlyReflection)).toBe(true);
    expect(isLowEngagement([{ ...student("輸入是一個整數 n"), stage: 1 }, ...onlyReflection])).toBe(true);
    expect(isLowEngagement([{ ...student("輸入是一個整數 n"), stage: 1 }, { ...student("用迴圈從 1 加到 n"), stage: 3 }, ...onlyReflection])).toBe(false);
  });

  it("gives all but 學習反饋 the base level 1", () => {
    const capped = applyLowEngagementRule(levels3);
    expect(capped.dimensions.map((dimension) => dimension.level)).toEqual([1, 1, 1, 1, 3]);
    expect(capped.dimensions[0].comment).toContain("基本分");
    expect(capped.dimensions[4].comment).not.toContain("基本分");
    // 85 × 0.25 + 15 × 0.75 = 32.5
    expect(computeTotal(capped.dimensions)).toBe(32.5);
  });
});
