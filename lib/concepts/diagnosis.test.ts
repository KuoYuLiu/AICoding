import { describe, expect, it } from "vitest";
import { cleanDiagnosis, latestSignals, MAX_EVIDENCE_CHARS } from "./diagnosis";

describe("cleanDiagnosis", () => {
  it("keeps known concepts and valid signals only", () => {
    expect(
      cleanDiagnosis("python-3", [
        { concept: "for-range", signal: "struggling", evidence: "  以為 range(1, n)\n包含 n " },
        { concept: "teleport", signal: "struggling", evidence: "x" },
        { concept: "input", signal: "maybe", evidence: "x" },
        "garbage",
        null,
        { concept: "print", signal: "understood" },
      ]),
    ).toEqual([
      { conceptId: "for-range", signal: "STRUGGLING", evidence: "以為 range(1, n) 包含 n" },
      { conceptId: "print", signal: "UNDERSTOOD", evidence: "（未附說明）" },
    ]);
  });

  it("returns nothing for a missing or malformed diagnosis", () => {
    expect(cleanDiagnosis("python-3", undefined)).toEqual([]);
    expect(cleanDiagnosis("python-3", { concept: "print" })).toEqual([]);
  });

  it("trims long evidence, keeps the last item per concept and at most three", () => {
    const items = [
      { concept: "print", signal: "struggling", evidence: "字".repeat(200) },
      { concept: "print", signal: "understood", evidence: "後來懂了" },
      { concept: "input", signal: "understood", evidence: "a" },
      { concept: "variables", signal: "understood", evidence: "b" },
      { concept: "arithmetic", signal: "understood", evidence: "c" },
    ];
    const cleaned = cleanDiagnosis("python-3", items);
    expect(cleaned.map((item) => item.conceptId)).toEqual(["input", "variables", "arithmetic"]);
    const long = cleanDiagnosis("python-3", [items[0]]);
    expect(long[0].evidence).toHaveLength(MAX_EVIDENCE_CHARS);
    expect(long[0].evidence.endsWith("…")).toBe(true);
  });

  it("drops an item that repeats the concept's latest signal in the attempt", () => {
    const latest = latestSignals([
      { conceptId: "print", signal: "UNDERSTOOD" },
      { conceptId: "for-range", signal: "UNDERSTOOD" },
      { conceptId: "for-range", signal: "STRUGGLING" },
    ]);
    expect(
      cleanDiagnosis(
        "python-3",
        [
          { concept: "for-range", signal: "struggling", evidence: "又卡住" },
          { concept: "print", signal: "struggling", evidence: "忘了" },
        ],
        latest,
      ).map((item) => item.conceptId),
    ).toEqual(["print"]);
  });
});
