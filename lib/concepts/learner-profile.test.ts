import { describe, expect, it } from "vitest";
import { buildLearnerProfile, MAX_MASTERED_CONCEPTS } from "./learner-profile";
import type { AttemptEvidence } from "./mastery";

let day = 0;
function attempt(partial: Partial<AttemptEvidence>): AttemptEvidence {
  day += 1;
  return {
    attemptId: `a${day}`,
    startedAt: new Date(2026, 10, day),
    mode: "HOMEWORK",
    status: "COMPLETED",
    concepts: [],
    observations: [],
    submitShare: 1,
    ...partial,
  };
}

describe("buildLearnerProfile", () => {
  it("lists concepts mastered in earlier finished homework, by the learning map's rules", () => {
    const profile = buildLearnerProfile("python-3", [attempt({ concepts: ["for-range", "accumulator"] })], []);
    expect(profile.mastered).toEqual(["for 迴圈與 range（for-range）", "累加與計數（accumulator）"]);
    expect(profile.weak).toEqual([]);
  });

  it("does not count attempts still in progress or concepts only tagged on unfinished work", () => {
    const profile = buildLearnerProfile(
      "python-3",
      [attempt({ status: "IN_PROGRESS", concepts: ["for-range"] }), attempt({ status: "INCOMPLETE", concepts: ["lists"], submitShare: 0.5 })],
      [],
    );
    expect(profile.mastered).toEqual([]);
  });

  it("keeps a concept whose latest earlier note is a struggle out of mastered and in weak", () => {
    const profile = buildLearnerProfile(
      "python-3",
      [
        attempt({ concepts: ["for-range"] }),
        attempt({ concepts: ["for-range"] }),
        attempt({ concepts: ["while-loop"], observations: [{ conceptId: "for-range", signal: "STRUGGLING" }] }),
      ],
      [],
    );
    expect(profile.weak).toEqual(["for 迴圈與 range（for-range）"]);
    expect(profile.mastered).not.toContain("for 迴圈與 range（for-range）");
  });

  it("drops a mastered concept the student is stuck on in this attempt, so the assistant reviews it", () => {
    const earlier = [attempt({ concepts: ["for-range", "accumulator"] })];
    const stuck = buildLearnerProfile("python-3", earlier, [{ conceptId: "for-range", signal: "STRUGGLING" }]);
    expect(stuck.mastered).toEqual(["累加與計數（accumulator）"]);
    const resolved = buildLearnerProfile("python-3", earlier, [
      { conceptId: "for-range", signal: "STRUGGLING" },
      { conceptId: "for-range", signal: "UNDERSTOOD" },
    ]);
    expect(resolved.mastered).toContain("for 迴圈與 range（for-range）");
  });

  it("counts finished exams by their concepts, but not locked ones", () => {
    const passed = buildLearnerProfile("python-3", [attempt({ mode: "EXAM", concepts: ["conditionals"] })], []);
    expect(passed.mastered).toEqual(["條件判斷 if（conditionals）"]);
    const locked = buildLearnerProfile("python-3", [attempt({ mode: "EXAM", status: "LOCKED", concepts: ["conditionals"] })], []);
    expect(locked.mastered).toEqual([]);
  });

  it("caps the mastered list and returns nothing for a language without a catalog", () => {
    const all = ["print", "variables", "input", "type-conversion", "arithmetic", "comparison-logic", "conditionals", "for-range", "while-loop", "accumulator", "nested-loops", "strings", "lists", "functions"];
    expect(buildLearnerProfile("python-3", [attempt({ concepts: all })], []).mastered).toHaveLength(MAX_MASTERED_CONCEPTS);
    expect(buildLearnerProfile("unknown", [attempt({ concepts: ["for-range"] })], [])).toEqual({ weak: [], mastered: [], placement: null });
  });
});

describe("buildLearnerProfile with a placement test", () => {
  it("counts what the placement test showed as mastered and passes the record on", () => {
    const placement = {
      status: "COMPLETED" as const,
      level: "ADVANCED" as const,
      finishedAt: new Date(2026, 10, 1),
      selfAssessed: [],
      summary: { level: "ADVANCED" as const, correct: 10, asked: 12, maxQuestions: 12, units: [], conceptScores: { "for-range": 0.85, lists: 0.3 } },
    };
    const profile = buildLearnerProfile("python-3", [], [], placement);
    expect(profile.mastered).toEqual(["for 迴圈與 range（for-range）"]);
    // A wrong placement answer is not a struggle the assistant saw, so it is not listed as weak.
    expect(profile.weak).toEqual([]);
    expect(profile.placement).toBe(placement);
  });
});
