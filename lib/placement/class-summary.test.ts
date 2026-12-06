import { describe, expect, it } from "vitest";
import { placementStatusLine, type PlacementRecord } from "./record";
import { placementEvidence } from "./evidence";
import { summarizeClassPlacement } from "./class-summary";
import { summarize } from "./engine";

const finished = (level: PlacementRecord["level"], correctBasics: number): PlacementRecord => {
  const answers = ["py-basics-output", "py-basics-bug"].map((questionId, index) => ({ questionId, correct: index < correctBasics, dontKnow: false }));
  return { status: "COMPLETED", level, finishedAt: new Date("2026-12-06T01:00:00Z"), selfAssessed: [], summary: summarize("python-3", answers) };
};

describe("class placement summary", () => {
  it("counts levels, skipped and not taken, and per-unit results of those who reached the unit", () => {
    const skipped: PlacementRecord = { status: "SKIPPED", level: "BEGINNER", finishedAt: new Date(), selfAssessed: [], summary: null };
    const summary = summarizeClassPlacement("python-3", [finished("BEGINNER", 1), finished("INTERMEDIATE", 2), skipped, null]);
    expect(summary.counts).toEqual({ BEGINNER: 1, INTERMEDIATE: 1, ADVANCED: 0, SKIPPED: 1, NONE: 1 });
    expect(summary.units[0]).toMatchObject({ unit: "basics", asked: 4, correct: 3, students: 2 });
    expect(summary.units[1]).toMatchObject({ unit: "control", asked: 0, students: 0 });
  });
});

describe("placement for the assistant and the learning map", () => {
  it("tells the assistant the level, that a skipped test means beginner, or that there is no test", () => {
    expect(placementStatusLine(finished("INTERMEDIATE", 2))).toBe("這位學生的起點程度：有基礎（起點檢測答對 2/12 題）");
    expect(placementStatusLine({ status: "SKIPPED", level: "BEGINNER", finishedAt: new Date(), selfAssessed: [], summary: null })).toContain("初學（學生略過起點檢測");
    expect(placementStatusLine(null)).toContain("還沒做起點檢測");
  });

  it("turns a finished test into the oldest mastery evidence; a skipped test gives none", () => {
    const evidence = placementEvidence(finished("INTERMEDIATE", 2));
    expect(evidence?.startedAt.getTime()).toBe(0);
    expect(evidence?.conceptScores?.arithmetic).toBe(0.85);
    expect(placementEvidence({ status: "SKIPPED", level: "BEGINNER", finishedAt: new Date(), selfAssessed: [], summary: null })).toBeNull();
  });
});
