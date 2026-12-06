import { describe, expect, it } from "vitest";
import { attemptConceptScore, computeMastery, levelOf, suggestReview, traceOf, type AttemptEvidence } from "./mastery";

let clock = 0;
function attempt(overrides: Partial<AttemptEvidence> = {}): AttemptEvidence {
  clock += 1;
  return {
    attemptId: `a${clock}`,
    startedAt: new Date(2026, 10, clock),
    mode: "HOMEWORK",
    status: "COMPLETED",
    concepts: ["for-range"],
    observations: [],
    submitShare: null,
    ...overrides,
  };
}
const S = "STRUGGLING" as const;
const U = "UNDERSTOOD" as const;

describe("traceOf", () => {
  it("tells struggled, reinforced and understood apart", () => {
    expect(traceOf([])).toBe("none");
    expect(traceOf([{ signal: U }])).toBe("understood");
    expect(traceOf([{ signal: S }, { signal: U }])).toBe("reinforced");
    expect(traceOf([{ signal: U }, { signal: S }])).toBe("struggled");
  });
});

describe("attemptConceptScore", () => {
  it("scores homework by outcome and the assistant's notes", () => {
    expect(attemptConceptScore(attempt(), "for-range")).toBe(1);
    expect(attemptConceptScore(attempt({ observations: [{ conceptId: "for-range", signal: S }] }), "for-range")).toBe(0.5);
    expect(attemptConceptScore(attempt({ observations: [{ conceptId: "for-range", signal: S }, { conceptId: "for-range", signal: U }] }), "for-range")).toBe(0.75);
    expect(attemptConceptScore(attempt({ status: "INCOMPLETE", observations: [{ conceptId: "for-range", signal: S }] }), "for-range")).toBe(0);
    expect(attemptConceptScore(attempt({ status: "IN_PROGRESS" }), "for-range")).toBeNull();
    expect(attemptConceptScore(attempt({ status: "INCOMPLETE" }), "for-range")).toBe(0.25);
    expect(attemptConceptScore(attempt({ status: "INCOMPLETE", submitShare: 0.5 }), "for-range")).toBe(0.5);
    expect(attemptConceptScore(attempt({ status: "IN_PROGRESS", observations: [{ conceptId: "for-range", signal: S }] }), "for-range")).toBe(0.25);
  });

  it("counts an attempt in progress only for a struggle, not for understanding before any test", () => {
    expect(attemptConceptScore(attempt({ status: "IN_PROGRESS", observations: [{ conceptId: "for-range", signal: U }] }), "for-range")).toBeNull();
    expect(attemptConceptScore(attempt({ status: "IN_PROGRESS", observations: [{ conceptId: "for-range", signal: S }, { conceptId: "for-range", signal: U }] }), "for-range")).toBeNull();
    expect(attemptConceptScore(attempt({ status: "IN_PROGRESS", observations: [{ conceptId: "for-range", signal: U }, { conceptId: "for-range", signal: S }] }), "for-range")).toBe(0.25);
  });

  it("counts a noted concept the problem was not tagged with, and ignores unrelated ones", () => {
    expect(attemptConceptScore(attempt({ observations: [{ conceptId: "print", signal: U }] }), "print")).toBe(1);
    expect(attemptConceptScore(attempt(), "print")).toBeNull();
  });

  it("scores exams by tests only and skips locked attempts", () => {
    expect(attemptConceptScore(attempt({ mode: "EXAM" }), "for-range")).toBe(1);
    expect(attemptConceptScore(attempt({ mode: "EXAM", status: "INCOMPLETE", submitShare: 0.5 }), "for-range")).toBe(0.5);
    expect(attemptConceptScore(attempt({ mode: "EXAM", status: "INCOMPLETE" }), "for-range")).toBe(0);
    expect(attemptConceptScore(attempt({ mode: "EXAM", status: "LOCKED" }), "for-range")).toBeNull();
    expect(attemptConceptScore(attempt({ mode: "EXAM", observations: [{ conceptId: "print", signal: S }] }), "print")).toBeNull();
  });
});

describe("computeMastery", () => {
  it("weights later attempts more, so growth shows", () => {
    const early = attempt({ status: "INCOMPLETE", observations: [{ conceptId: "for-range", signal: S }] });
    const late = attempt();
    const [growing] = computeMastery(["for-range"], [late, early]); // order of input does not matter
    expect(growing.score).toBe(0.67); // (0×1 + 1×2) / 3
    expect(growing.level).toBe("DEVELOPING");
    expect(growing).toMatchObject({ attempts: 2, struggled: 1, reinforced: 0 });
  });

  it("reports unpracticed concepts and counts reinforcement", () => {
    const helped = attempt({ observations: [{ conceptId: "for-range", signal: S }, { conceptId: "for-range", signal: U }] });
    const [range, dicts] = computeMastery(["for-range", "dicts"], [helped]);
    expect(range).toMatchObject({ score: 0.75, level: "DEVELOPING", struggled: 1, reinforced: 1 });
    expect(dicts).toMatchObject({ score: null, level: "UNPRACTICED", attempts: 0 });
  });

  it("maps scores to levels", () => {
    expect(levelOf(null)).toBe("UNPRACTICED");
    expect(levelOf(0.49)).toBe("NEEDS_WORK");
    expect(levelOf(0.5)).toBe("DEVELOPING");
    expect(levelOf(0.8)).toBe("MASTERED");
  });
});

describe("suggestReview", () => {
  it("puts a shaky prerequisite before the weak concept", () => {
    const mastery = [
      { conceptId: "for-range", score: 0.6, level: "DEVELOPING" as const, attempts: 1, struggled: 1, reinforced: 1 },
      { conceptId: "accumulator", score: 0.2, level: "NEEDS_WORK" as const, attempts: 1, struggled: 1, reinforced: 0 },
      { conceptId: "print", score: 1, level: "MASTERED" as const, attempts: 1, struggled: 0, reinforced: 0 },
    ];
    const prerequisites = new Map([["accumulator", ["for-range", "arithmetic"]]]);
    expect(suggestReview(mastery, prerequisites)).toEqual([{ conceptId: "for-range", becauseOf: "accumulator" }, { conceptId: "accumulator" }]);
    expect(suggestReview(mastery.slice(2), prerequisites)).toEqual([]);
  });
});

describe("placement test as starting evidence", () => {
  const start = (scores: Record<string, number>): AttemptEvidence => ({
    attemptId: "placement",
    startedAt: new Date(0),
    mode: "HOMEWORK",
    status: "COMPLETED",
    concepts: [],
    observations: [],
    submitShare: null,
    conceptScores: scores,
  });

  it("sets the starting mastery of the concepts it checked, without counting as an attempt", () => {
    const [forRange, lists] = computeMastery(["for-range", "lists"], [start({ "for-range": 0.85 })]);
    expect(forRange).toMatchObject({ score: 0.85, level: "MASTERED", attempts: 0 });
    expect(lists).toMatchObject({ score: null, level: "UNPRACTICED" });
  });

  it("is outweighed by later work", () => {
    const failed = attempt({ status: "INCOMPLETE", observations: [{ conceptId: "for-range", signal: S }] });
    const [item] = computeMastery(["for-range"], [start({ "for-range": 0.85 }), failed]);
    // (0.85 × 1 + 0 × 2) / 3
    expect(item).toMatchObject({ score: 0.28, level: "NEEDS_WORK", attempts: 1 });
  });
});
