import { describe, expect, it } from "vitest";
import { effectiveReferences, splitReferences } from "./reference-picker";

const choices = ["print", "input", "for-range", "lists"].map((id) => ({ id, title: id }));

describe("reference picker helpers", () => {
  it("adds the teacher's additions to the automatic ones, takes out removals, in catalog order", () => {
    expect(effectiveReferences(choices, ["for-range", "input"], ["print"], ["for-range"])).toEqual(["print", "input"]);
    expect(effectiveReferences(choices, ["unknown"], [], [])).toEqual([]);
  });
  it("splits saved references back into additions and removals", () => {
    expect(splitReferences(["input", "for-range"], ["print", "input"])).toEqual({ added: ["print"], removed: ["for-range"] });
    const split = splitReferences(["input", "for-range"], ["print", "input"]);
    expect(effectiveReferences(choices, ["input", "for-range"], split.added, split.removed)).toEqual(["print", "input"]);
  });
});
