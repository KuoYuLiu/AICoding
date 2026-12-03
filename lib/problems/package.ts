import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readTextFile } from "@/lib/text-file";
import path from "node:path";
import { detectConcepts, getConceptCatalog } from "@/lib/concepts/catalog";
import { getLanguage } from "@/lib/languages";
import { parseDifficulty, type Difficulty } from "./difficulty";
import { runTestCases, type CodeRunner, type TestCase, type TestCaseResult } from "@/lib/runner";

/**
 * A problem on disk, in a DOMjudge-like layout:
 *   problem.json, statement.md, data/sample/*.in|.ans, data/secret/*.in|.ans, submissions/accepted/<one file>
 * Holds the reference solution and hidden tests, so it is server-only.
 */
export interface ProblemPackage {
  slug: string;
  title: string;
  languageId: string;
  variationHint: string | null;
  /** Knowledge point ids: from problem.json, otherwise found in the reference solution. */
  concepts: string[];
  /** 1–5 stars from problem.json; null when not given. */
  difficulty: Difficulty | null;
  statement: string;
  referenceSolution: string;
  testCases: TestCase[];
}

interface ProblemMeta {
  slug: string;
  title: string;
  languageId: string;
  variationHint?: string;
  /** Knowledge point ids from config/concepts; omit to tag by the reference solution. */
  concepts?: string[];
  /** 1–5 stars. */
  difficulty?: number;
}

function readTestCases(dir: string, hidden: boolean): TestCase[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".in"))
    .sort()
    .map((file) => {
      const base = file.slice(0, -".in".length);
      const answerPath = path.join(dir, `${base}.ans`);
      if (!existsSync(answerPath)) {
        throw new Error(`Missing answer file: ${answerPath}`);
      }
      return {
        name: `${hidden ? "secret" : "sample"}-${base}`,
        input: readTextFile(path.join(dir, file)),
        expectedOutput: readTextFile(answerPath),
        hidden,
      };
    });
}

export function loadProblemPackage(dir: string): ProblemPackage {
  const meta = JSON.parse(readFileSync(path.join(dir, "problem.json"), "utf8")) as ProblemMeta;
  getLanguage(meta.languageId); // fail early on an unknown language

  const acceptedDir = path.join(dir, "submissions", "accepted");
  const solutions = existsSync(acceptedDir) ? readdirSync(acceptedDir).sort() : [];
  if (solutions.length === 0) {
    throw new Error(`No reference solution in ${acceptedDir}`);
  }

  const testCases = [
    ...readTestCases(path.join(dir, "data", "sample"), false),
    ...readTestCases(path.join(dir, "data", "secret"), true),
  ];
  if (!testCases.some((testCase) => testCase.hidden)) {
    throw new Error(`Problem ${meta.slug} has no hidden test cases`);
  }

  const difficulty = parseDifficulty(meta.difficulty);
  if (difficulty === "invalid") throw new Error(`Problem ${meta.slug} has a difficulty outside 1–5`);

  const referenceSolution = readTextFile(path.join(acceptedDir, solutions[0]));
  return {
    slug: meta.slug,
    title: meta.title,
    languageId: meta.languageId,
    variationHint: meta.variationHint ?? null,
    concepts: resolveConcepts(meta, referenceSolution),
    difficulty,
    statement: readTextFile(path.join(dir, "statement.md")),
    referenceSolution,
    testCases,
  };
}

/** Hand-picked concepts must exist in the language's catalog; without any, the reference solution decides. */
export function resolveConcepts(meta: Pick<ProblemMeta, "slug" | "languageId" | "concepts">, referenceSolution: string): string[] {
  if (meta.concepts === undefined) return detectConcepts(meta.languageId, referenceSolution);
  const known = new Set(getConceptCatalog(meta.languageId).map((concept) => concept.id));
  const unknown = meta.concepts.filter((id) => !known.has(id));
  if (unknown.length > 0) throw new Error(`Problem ${meta.slug} has unknown concepts: ${unknown.join(", ")}`);
  return [...new Set(meta.concepts)];
}

/** Every problem folder under `root` (folders without problem.json are ignored). */
export function loadAllProblemPackages(root: string): ProblemPackage[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(root, entry.name, "problem.json")))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .map((entry) => loadProblemPackage(path.join(root, entry.name)));
}

/** Runs the reference solution against every test case; returns the ones that fail. */
export async function findFailingTestCases(runner: CodeRunner, problem: ProblemPackage): Promise<TestCaseResult[]> {
  const results = await runTestCases(runner, getLanguage(problem.languageId), problem.referenceSolution, problem.testCases);
  return results.filter((result) => !result.passed);
}

/** What the database already holds for a problem that seed wrote before. */
export interface SavedProblem {
  languageId: string;
  referenceSolution: string;
  testCases: Pick<TestCase, "name" | "input" | "expectedOutput" | "hidden">[];
}

/**
 * True when the saved copy has the same language, reference solution and test cases (in order), so the
 * reference solution already passed them when seed wrote it and need not run again.
 */
export function isVerifiedCopy(saved: SavedProblem | null, problem: ProblemPackage): boolean {
  if (!saved) return false;
  if (saved.languageId !== problem.languageId || saved.referenceSolution !== problem.referenceSolution) return false;
  if (saved.testCases.length !== problem.testCases.length) return false;
  return problem.testCases.every((testCase, index) => {
    const other = saved.testCases[index];
    return other.name === testCase.name && other.input === testCase.input && other.expectedOutput === testCase.expectedOutput && other.hidden === testCase.hidden;
  });
}
