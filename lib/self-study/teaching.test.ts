import { describe, expect, it } from "vitest";
import { cleanTaughtConcept, countLessons, formatTeachingStatus, LESSONS_BEFORE_REVIEW, referenceForReply, relatedConceptIds } from "./teaching";

describe("cleanTaughtConcept", () => {
  it("keeps a catalog id only", () => {
    expect(cleanTaughtConcept("python-3", " for-range ")).toBe("for-range");
    expect(cleanTaughtConcept("python-3", "nope")).toBeNull();
    expect(cleanTaughtConcept("python-3", "")).toBeNull();
    expect(cleanTaughtConcept("python-3", 3)).toBeNull();
  });
});

describe("countLessons", () => {
  it("counts per knowledge point, skipping turns without a lesson", () => {
    expect([...countLessons(["for-range", null, "accumulator", "for-range"])]).toEqual([
      ["for-range", 2],
      ["accumulator", 1],
    ]);
  });
});

describe("relatedConceptIds", () => {
  it("adds direct prerequisites in catalog order and skips unknown ids", () => {
    const ids = relatedConceptIds("python-3", ["accumulator", "unknown"]);
    expect(ids).toContain("accumulator");
    expect(ids.length).toBeGreaterThan(1);
    expect(ids).not.toContain("unknown");
    expect(relatedConceptIds("python-3", [])).toEqual([]);
  });
});

describe("formatTeachingStatus", () => {
  it("says to teach another way after one lesson and to give a review problem after two", () => {
    expect(formatTeachingStatus("python-3", new Map())).toContain("（還沒有）");
    const status = formatTeachingStatus(
      "python-3",
      new Map([
        ["for-range", 1],
        ["accumulator", LESSONS_BEFORE_REVIEW],
      ]),
    );
    expect(status).toContain("- for-range（for 迴圈與 range）：講解 1 次；學生仍不會就換一種講法");
    expect(status).toContain("講解 2 次；已講解兩次，學生仍不會就照第 3 條出複習題");
  });
});

describe("referenceForReply", () => {
  const available = ["for-range", "accumulator"];
  it("prefers the taught point's material once, else the assistant's choice", () => {
    expect(referenceForReply({ chosen: "accumulator", taught: "for-range", available, given: new Set() })).toBe("for-range");
    expect(referenceForReply({ chosen: "accumulator", taught: "for-range", available, given: new Set(["for-range"]) })).toBe("accumulator");
    expect(referenceForReply({ chosen: "accumulator", taught: null, available, given: new Set() })).toBe("accumulator");
    expect(referenceForReply({ chosen: null, taught: "for-range", available, given: new Set() })).toBe("for-range");
    expect(referenceForReply({ chosen: null, taught: "for-range", available, given: new Set(["for-range"]) })).toBeNull();
    expect(referenceForReply({ chosen: null, taught: "dicts", available, given: new Set() })).toBeNull();
    expect(referenceForReply({ chosen: null, taught: null, available, given: new Set() })).toBeNull();
  });
});
