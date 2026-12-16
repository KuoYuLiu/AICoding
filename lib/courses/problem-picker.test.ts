import { describe, expect, it } from "vitest";
import type { BankChoice } from "./assignments";
import { filterBank, isNarrowed, moveProblem, NO_FILTER } from "./problem-picker";

const problem = (id: string, title: string, concepts: string[], difficulty: number | null): BankChoice => ({
  id,
  slug: `py-${id}`,
  title,
  concepts: concepts.map((concept) => ({ id: concept, name: concept })),
  primaryConceptId: concepts[0] ?? null,
  difficulty,
  assignmentId: null,
});

const bank = [
  problem("a", "從 1 加到 n", ["for-range", "accumulator"], 1),
  problem("b", "計數器物件", ["class-object"], 3),
  problem("c", "Hello World", ["print"], null),
];
const unitOf = new Map([
  ["for-range", "flow"],
  ["accumulator", "flow"],
  ["class-object", "oop"],
  ["print", "basics"],
]);

describe("filterBank", () => {
  it("keeps every problem without a filter", () => {
    expect(filterBank(bank, NO_FILTER, unitOf)).toEqual(bank);
    expect(isNarrowed(NO_FILTER)).toBe(false);
  });

  it("finds a problem by part of its title or slug, ignoring case and spaces", () => {
    expect(filterBank(bank, { ...NO_FILTER, query: " 計數器 " }, unitOf).map((p) => p.id)).toEqual(["b"]);
    expect(filterBank(bank, { ...NO_FILTER, query: "hello" }, unitOf).map((p) => p.id)).toEqual(["c"]);
    expect(filterBank(bank, { ...NO_FILTER, query: "py-a" }, unitOf).map((p) => p.id)).toEqual(["a"]);
    expect(isNarrowed({ ...NO_FILTER, query: "x" })).toBe(true);
    expect(isNarrowed({ ...NO_FILTER, query: "  " })).toBe(false);
  });

  it("combines the unit, knowledge points and difficulty", () => {
    expect(filterBank(bank, { ...NO_FILTER, unit: "oop" }, unitOf).map((p) => p.id)).toEqual(["b"]);
    expect(filterBank(bank, { ...NO_FILTER, concepts: ["accumulator"] }, unitOf).map((p) => p.id)).toEqual(["a"]);
    expect(filterBank(bank, { ...NO_FILTER, difficulty: "unset" }, unitOf).map((p) => p.id)).toEqual(["c"]);
    expect(filterBank(bank, { ...NO_FILTER, unit: "flow", difficulty: "3" }, unitOf)).toEqual([]);
  });
});

describe("moveProblem", () => {
  it("swaps a problem with its neighbour and stays put at the ends", () => {
    expect(moveProblem(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveProblem(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveProblem(["a", "b"], "a", -1)).toEqual(["a", "b"]);
    expect(moveProblem(["a", "b"], "b", 1)).toEqual(["a", "b"]);
    expect(moveProblem(["a"], "x", 1)).toEqual(["a"]);
  });
});
