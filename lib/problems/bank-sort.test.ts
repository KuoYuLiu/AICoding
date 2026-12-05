import { describe, expect, it } from "vitest";
import { groupBank, parseBankSort, primaryConcept, type SortableProblem } from "./bank-sort";
import type { Difficulty } from "./difficulty";

function problem(slug: string, languageId: string, primaryConceptId: string | null, difficulty: Difficulty | null, createdAt = "2026-12-01T00:00:00Z"): SortableProblem {
  return { slug, title: slug, languageId, primaryConceptId, difficulty, createdAt };
}

const bank = [
  problem("py-lists-10", "python-3", "lists", 3, "2026-12-03T00:00:00Z"),
  problem("py-print-01", "python-3", "print", 1),
  problem("py-lists-02", "python-3", "lists", 1),
  problem("c-ptr", "c-gcc", "pointers", 4, "2026-12-04T00:00:00Z"),
  problem("t-untagged", "python-3", null, null, "2026-12-02T00:00:00Z"),
  problem("py-print-02", "python-3", "print", null),
];

const layout = (groups: ReturnType<typeof groupBank<SortableProblem>>) => groups.map((group) => [group.label, group.problems.map((item) => item.slug)]);

describe("problem bank order", () => {
  it("reads ?sort=, defaulting to knowledge point order", () => {
    expect(parseBankSort(undefined)).toBe("concept");
    expect(parseBankSort("difficulty")).toBe("difficulty");
    expect(parseBankSort("newest")).toBe("newest");
    expect(parseBankSort("nope")).toBe("concept");
    expect(parseBankSort(["difficulty"])).toBe("concept");
  });

  it("groups by main knowledge point in catalog order, easier first, untagged last in each language", () => {
    expect(layout(groupBank(bank, "concept", { languageChosen: false }))).toEqual([
      ["Python · 輸出 print", ["py-print-01", "py-print-02"]],
      ["Python · 串列 list", ["py-lists-02", "py-lists-10"]],
      ["Python · 未設定知識點", ["t-untagged"]],
      ["C · 指標與位址", ["c-ptr"]],
    ]);
    // With one language chosen the heading drops the language name.
    expect(groupBank(bank.slice(0, 2), "concept", { languageChosen: true }).map((group) => group.label)).toEqual(["基礎 › 輸出 print", "資料結構 › 串列 list"]);
  });

  it("groups by stars, unset last", () => {
    expect(layout(groupBank(bank, "difficulty", { languageChosen: false }))).toEqual([
      ["★ 入門", ["py-print-01", "py-lists-02"]],
      ["★★★ 中等", ["py-lists-10"]],
      ["★★★★ 進階", ["c-ptr"]],
      ["未設定難易度", ["py-print-02", "t-untagged"]],
    ]);
  });

  it("lists the newest first without headings", () => {
    expect(layout(groupBank(bank, "newest", { languageChosen: false }))).toEqual([[null, ["c-ptr", "py-lists-10", "t-untagged", "py-lists-02", "py-print-01", "py-print-02"]]]);
    expect(groupBank([], "newest", { languageChosen: false })).toEqual([]);
  });

  it("takes the first known stored knowledge point as the main one", () => {
    expect(primaryConcept("python-3", ["lists", "for-range"])).toBe("lists");
    expect(primaryConcept("python-3", ["nope", "for-range"])).toBe("for-range");
    expect(primaryConcept("python-3", [])).toBeNull();
  });
});
