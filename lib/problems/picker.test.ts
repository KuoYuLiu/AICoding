import { describe, expect, it } from "vitest";
import { EMPTY_PICKER_FILTER, filterBank, isNarrowed, moveId, placeId, toggleId, type PickerProblem } from "./picker";

const bank: PickerProblem[] = [
  { id: "a", slug: "sum-to-n", title: "從 1 加到 n", concepts: [{ id: "loop", name: "for 迴圈與 range" }], primaryConceptId: "loop", difficulty: 1 },
  { id: "b", slug: "py-list-01", title: "串列最大值", concepts: [{ id: "list", name: "串列 list" }, { id: "loop", name: "for 迴圈與 range" }], primaryConceptId: "list", difficulty: 3 },
  { id: "c", slug: "t-ab12", title: "Hello World", concepts: [], primaryConceptId: null, difficulty: null },
];
const unitOf = new Map([
  ["loop", "control"],
  ["list", "data"],
]);

describe("filterBank", () => {
  it("keeps everything without a filter", () => {
    expect(filterBank(bank, EMPTY_PICKER_FILTER, unitOf).map((p) => p.id)).toEqual(["a", "b", "c"]);
    expect(isNarrowed(EMPTY_PICKER_FILTER)).toBe(false);
  });

  it("searches title, slug and knowledge point names, every word must match", () => {
    const by = (query: string) => filterBank(bank, { ...EMPTY_PICKER_FILTER, query }, unitOf).map((p) => p.id);
    expect(by("加到")).toEqual(["a"]);
    expect(by("HELLO")).toEqual(["c"]);
    expect(by("py-list")).toEqual(["b"]);
    expect(by("迴圈")).toEqual(["a", "b"]);
    expect(by("迴圈 最大")).toEqual(["b"]);
    expect(by("ｈｅｌｌｏ")).toEqual(["c"]);
    expect(isNarrowed({ ...EMPTY_PICKER_FILTER, query: "  " })).toBe(false);
  });

  it("filters by unit of the main knowledge point, knowledge points and difficulty", () => {
    expect(filterBank(bank, { ...EMPTY_PICKER_FILTER, unit: "control" }, unitOf).map((p) => p.id)).toEqual(["a"]);
    expect(filterBank(bank, { ...EMPTY_PICKER_FILTER, concepts: ["loop"] }, unitOf).map((p) => p.id)).toEqual(["a", "b"]);
    expect(filterBank(bank, { ...EMPTY_PICKER_FILTER, concepts: ["loop", "list"] }, unitOf).map((p) => p.id)).toEqual(["b"]);
    expect(filterBank(bank, { ...EMPTY_PICKER_FILTER, difficulty: "3" }, unitOf).map((p) => p.id)).toEqual(["b"]);
    expect(filterBank(bank, { ...EMPTY_PICKER_FILTER, difficulty: "unset" }, unitOf).map((p) => p.id)).toEqual(["c"]);
  });
});

describe("moveId and toggleId", () => {
  it("reorders within range only", () => {
    expect(moveId(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveId(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveId(["a", "b"], "a", -1)).toEqual(["a", "b"]);
    expect(moveId(["a", "b"], "x", 1)).toEqual(["a", "b"]);
  });

  it("adds at the end and removes", () => {
    expect(toggleId(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("placeId", () => {
  it("adds a dragged problem before the row it is dropped on, or at the end", () => {
    expect(placeId(["a", "b"], "x", "b")).toEqual(["a", "x", "b"]);
    expect(placeId(["a", "b"], "x", null)).toEqual(["a", "b", "x"]);
    expect(placeId(["a", "b"], "x", "missing")).toEqual(["a", "b", "x"]);
  });

  it("moves a picked problem without duplicating it", () => {
    expect(placeId(["a", "b", "c"], "c", "a")).toEqual(["c", "a", "b"]);
    expect(placeId(["a", "b", "c"], "a", "c")).toEqual(["b", "a", "c"]);
    expect(placeId(["a", "b", "c"], "a", null)).toEqual(["b", "c", "a"]);
    expect(placeId(["a", "b", "c"], "b", "b")).toEqual(["a", "b", "c"]);
  });
});
