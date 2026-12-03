import { describe, expect, it } from "vitest";
import { conceptDepths, detectConcepts, getConceptCatalog, orderConceptIds } from "./catalog";

const SUM_TO_N = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";

describe("concept catalog", () => {
  it("has unique ids whose prerequisites exist and whose patterns compile", () => {
    const catalog = getConceptCatalog("python-3");
    const ids = catalog.map((concept) => concept.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const concept of catalog) {
      for (const prerequisite of concept.prerequisites) expect(ids).toContain(prerequisite);
      for (const pattern of concept.patterns) expect(() => new RegExp(pattern, "m")).not.toThrow();
    }
  });

  it("returns no concepts for an unknown language", () => {
    expect(getConceptCatalog("cobol")).toEqual([]);
    expect(detectConcepts("cobol", "print(1)")).toEqual([]);
  });

  it("tags the sum-to-n reference solution", () => {
    expect(detectConcepts("python-3", SUM_TO_N)).toEqual(["print", "variables", "input", "type-conversion", "arithmetic", "for-range", "accumulator"]);
  });

  it("finds conditionals, while, nested loops, lists, strings, functions and dicts", () => {
    const code = [
      "def count(words):",
      "    seen = {}",
      "    for w in words:",
      "        seen[w] = seen.get(w, 0) + 1",
      "    return seen",
      "names = input().split()",
      "rows = []",
      "for i in range(3):",
      "",
      "    for j in range(i):",
      "        rows.append(j)",
      "k = 0",
      "while k < 3:",
      "    k = k + 1",
      "if k == 3 and len(rows) > 0:",
      "    print(f'{k}')",
    ].join("\n");
    const found = detectConcepts("python-3", code);
    for (const id of ["functions", "dicts", "strings", "lists", "nested-loops", "while-loop", "conditionals", "comparison-logic", "accumulator"]) {
      expect(found).toContain(id);
    }
  });

  it("ignores comments and does not call sequential loops nested", () => {
    const code = "# while True: print(x)\nfor i in range(3):\n    pass\nfor j in range(2):\n    pass\n";
    const found = detectConcepts("python-3", code);
    expect(found).not.toContain("while-loop");
    expect(found).not.toContain("print");
    expect(found).not.toContain("nested-loops");
    expect(found).toContain("for-range");
  });

  it("orders ids by catalog and drops unknown ones", () => {
    expect(orderConceptIds("python-3", ["accumulator", "nope", "print", "print"])).toEqual(["print", "accumulator"]);
  });

  it("computes prerequisite depths", () => {
    const depths = conceptDepths(getConceptCatalog("python-3"));
    expect(depths.get("print")).toBe(0);
    expect(depths.get("variables")).toBe(1);
    expect(depths.get("accumulator")).toBeGreaterThan(depths.get("for-range") ?? 99);
    const cyclic = conceptDepths([
      { id: "a", name: "a", description: "", prerequisites: ["b"], patterns: [] },
      { id: "b", name: "b", description: "", prerequisites: ["a"], patterns: [] },
    ]);
    expect(cyclic.size).toBe(2);
  });
});
