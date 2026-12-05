import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getConceptCatalog } from "@/lib/concepts/catalog";
import { STATEMENT_SECTIONS } from "./statement-format";
import { loadAllProblemPackages } from "./package";

// The bundled practice sets: problems/<prefix>-<concept>-<nn>, at least 20 per knowledge point.
const root = path.join(process.cwd(), "problems");
const all = loadAllProblemPackages(root);
const listedConcepts = (slug: string) => (JSON.parse(readFileSync(path.join(root, slug, "problem.json"), "utf8")) as { concepts?: string[] }).concepts;

const SETS = [
  { name: "Python", prefix: "py", languageId: "python-3" },
  { name: "C", prefix: "c", languageId: "c-gcc" },
  { name: "C++", prefix: "cpp", languageId: "cpp-gpp" },
  { name: "Java", prefix: "java", languageId: "java" },
  { name: "C#", prefix: "cs", languageId: "csharp" },
] as const;

describe.each(SETS)("$name practice set", ({ prefix, languageId }) => {
  const catalog = getConceptCatalog(languageId);
  const practice = all.filter((problem) => problem.slug.startsWith(`${prefix}-`));

  it.each(catalog.map((concept) => [concept.id] as const))("has at least 20 problems focused on %s, across 1–5 stars", (id) => {
    const focused = practice.filter((problem) => problem.concepts[0] === id);
    expect(focused.length).toBeGreaterThanOrEqual(20);
    expect(new Set(focused.map((problem) => problem.difficulty))).toEqual(new Set([1, 2, 3, 4, 5]));
    for (const problem of focused) expect(problem.slug).toMatch(new RegExp(`^${prefix}-${id}-\\d{2}$`));
  });

  it("names its knowledge points and difficulty in problem.json", () => {
    for (const problem of practice) {
      expect(problem.languageId).toBe(languageId);
      expect(listedConcepts(problem.slug)?.length, problem.slug).toBeGreaterThan(0);
      expect(problem.difficulty, problem.slug).not.toBeNull();
    }
  });

  it("writes statements in the bank's sections and has sample and hidden tests", () => {
    for (const problem of practice) {
      const headings = [...problem.statement.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
      expect(headings.every((heading) => (STATEMENT_SECTIONS as readonly string[]).includes(heading)), problem.slug).toBe(true);
      expect(headings.slice(0, 1), problem.slug).toEqual(["題目敘述"]);
      expect(headings, problem.slug).toEqual(expect.arrayContaining(["輸入說明", "輸出說明"]));
      expect(problem.testCases.some((testCase) => !testCase.hidden), problem.slug).toBe(true);
      expect(problem.testCases.some((testCase) => testCase.hidden), problem.slug).toBe(true);
    }
  });

  it("gives every problem its own title", () => {
    const titles = practice.map((problem) => problem.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
