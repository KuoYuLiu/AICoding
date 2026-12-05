import path from "node:path";
import { describe, expect, it } from "vitest";
import { DockerRunner } from "@/lib/runner/docker";
import type { CodeRunner } from "@/lib/runner";
import { findFailingTestCases, isVerifiedCopy, loadAllProblemPackages, loadProblemPackage, resolveConcepts } from "./package";

const root = path.join(process.cwd(), "problems");
const sumToN = loadProblemPackage(path.join(root, "sum-to-n"));
// Load the bundled problems once, while collecting tests: reading ~2,400 folders can take longer than a
// single test's timeout on a slow Windows disk.
const allProblems = loadAllProblemPackages(root);

describe("loadProblemPackage", () => {
  it("reads metadata, statement, reference solution and test cases", () => {
    expect(sumToN).toMatchObject({ slug: "sum-to-n", languageId: "python-3", variationHint: expect.any(String), difficulty: 1 });
    expect(sumToN.statement).toContain("## 輸入");
    expect(sumToN.referenceSolution).toContain("print(");
    expect(sumToN.testCases.filter((testCase) => !testCase.hidden).map((testCase) => testCase.name)).toEqual([
      "sample-01",
      "sample-02",
    ]);
    expect(sumToN.testCases.filter((testCase) => testCase.hidden)).toHaveLength(6);
  });

  it("tags concepts from the reference solution", () => {
    expect(sumToN.concepts).toContain("for-range");
    expect(sumToN.concepts).toContain("accumulator");
  });

  it("uses hand-picked concepts and rejects unknown ones", () => {
    const meta = { slug: "x", languageId: "python-3" };
    expect(resolveConcepts({ ...meta, concepts: ["debugging", "print", "print"] }, "print(1)")).toEqual(["debugging", "print"]);
    expect(() => resolveConcepts({ ...meta, concepts: ["teleport"] }, "")).toThrow(/unknown concepts: teleport/);
  });

  it("finds every problem folder, in folder-name order", () => {
    const slugs = allProblems.map((problem) => problem.slug);
    expect(slugs).toContain("sum-to-n");
    expect(slugs).toEqual([...slugs].sort());
  });
});

describe("isVerifiedCopy", () => {
  const saved = {
    languageId: sumToN.languageId,
    referenceSolution: sumToN.referenceSolution,
    testCases: sumToN.testCases.map(({ name, input, expectedOutput, hidden }) => ({ name, input, expectedOutput, hidden })),
  };

  it("accepts an identical saved copy", () => {
    expect(isVerifiedCopy(saved, sumToN)).toBe(true);
  });

  it("rejects a missing copy or any change to the solution, language or test cases", () => {
    expect(isVerifiedCopy(null, sumToN)).toBe(false);
    expect(isVerifiedCopy({ ...saved, referenceSolution: "print(0)" }, sumToN)).toBe(false);
    expect(isVerifiedCopy({ ...saved, languageId: "c-gcc" }, sumToN)).toBe(false);
    expect(isVerifiedCopy({ ...saved, testCases: saved.testCases.slice(1) }, sumToN)).toBe(false);
    const changed = saved.testCases.map((testCase, index) => (index === 3 ? { ...testCase, expectedOutput: "999\n" } : testCase));
    expect(isVerifiedCopy({ ...saved, testCases: changed }, sumToN)).toBe(false);
    const reordered = [saved.testCases[1], saved.testCases[0], ...saved.testCases.slice(2)];
    expect(isVerifiedCopy({ ...saved, testCases: reordered }, sumToN)).toBe(false);
  });
});

describe("findFailingTestCases", () => {
  it("reports test cases whose output differs", async () => {
    const alwaysFifteen: CodeRunner = {
      run: async () => ({ status: "ok", stdout: "15\n", stderr: "", timeSec: null, memoryKb: null }),
    };
    const failing = await findFailingTestCases(alwaysFifteen, sumToN);
    expect(failing.map((result) => result.name)).not.toContain("sample-01");
    expect(failing).toHaveLength(sumToN.testCases.length - 1);
  });
});

// Real execution: DOCKER_TESTS=1 npm test
describe.runIf(process.env.DOCKER_TESTS === "1")("reference solutions with real Docker", () => {
  it.each(allProblems.map((problem) => [problem.slug, problem] as const))(
    "%s passes all its test cases",
    async (_slug, problem) => {
      expect(await findFailingTestCases(new DockerRunner(), problem)).toEqual([]);
    },
    60_000,
  );
});
