import { describe, expect, it } from "vitest";
import { chooseReviewProblem, maxReviewDifficulty } from "./select";

const item = (id: string, concepts: string[], difficulty: number | null, aiReviewPending = false) => ({ id, concepts, difficulty, aiReviewPending });

describe("maxReviewDifficulty", () => {
  it("is one star below the original, at least 1, and 2 for an unrated original", () => {
    expect(maxReviewDifficulty(4)).toBe(3);
    expect(maxReviewDifficulty(1)).toBe(1);
    expect(maxReviewDifficulty(null)).toBe(2);
  });
});

describe("chooseReviewProblem", () => {
  it("needs the knowledge point and a rating within the limit", () => {
    const picked = chooseReviewProblem([item("a", ["loops"], 4), item("b", ["strings"], 1), item("c", ["loops"], null)], "loops", 3);
    expect(picked).toBeNull();
  });

  it("prefers the knowledge point as the main one, then checked problems, then the hardest that fits", () => {
    const candidates = [
      item("minor", ["io", "loops"], 3),
      item("easy", ["loops"], 1),
      item("ai", ["loops"], 3, true),
      item("best", ["loops", "io"], 3),
    ];
    expect(chooseReviewProblem(candidates, "loops", 3)?.id).toBe("best");
    expect(chooseReviewProblem(candidates.filter((c) => c.id !== "best"), "loops", 3)?.id).toBe("easy");
    expect(chooseReviewProblem([item("ai", ["loops"], 2, true)], "loops", 3)?.id).toBe("ai");
  });
});
