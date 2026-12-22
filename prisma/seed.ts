import path from "node:path";
import { config } from "dotenv";
import { getDb } from "@/lib/db";
import { tagUntaggedProblems } from "@/lib/concepts/retag";
import { findFailingTestCases, isVerifiedCopy, loadAllProblemPackages, type ProblemPackage, type SavedProblem } from "@/lib/problems/package";
import { createRunner } from "@/lib/runner";

config({ path: ".env.local" });
config();

const skipVerify = process.argv.includes("--skip-verify");
/** `--recheck` runs every reference solution again, even for problems already saved unchanged. */
const recheck = process.argv.includes("--recheck");
/** Problems verified at the same time (each also runs a few test cases at once). */
const PROBLEM_CONCURRENCY = 3;

async function main() {
  const packages = loadAllProblemPackages(path.join(process.cwd(), "problems"));
  const runner = skipVerify ? null : createRunner();
  const db = getDb();

  // Verify a few problems at a time, then save them one by one in folder order so the bank lists them in order.
  const saved = await loadSavedProblems(db);
  // Built-in problems an administrator changed on the site keep that version.
  const edited = new Set((await db.problem.findMany({ where: { editedAt: { not: null } }, select: { slug: true } })).map((row) => row.slug));
  const problems = packages.filter((problem) => !edited.has(problem.slug));
  for (const problem of packages) if (edited.has(problem.slug)) console.log(`- ${problem.slug}: edited on the site, left as it is`);
  const verified = new Set<string>();
  let next = 0;
  const worker = async () => {
    while (next < problems.length) {
      const problem = problems[next++];
      if (!runner || (!recheck && isVerifiedCopy(saved.get(problem.slug) ?? null, problem))) continue;
      const failing = await findFailingTestCases(runner, problem);
      if (failing.length > 0) {
        const names = failing.map((result) => `${result.name} (${result.run.status})`).join(", ");
        throw new Error(`Reference solution of ${problem.slug} fails: ${names}`);
      }
      verified.add(problem.slug);
    }
  };
  await Promise.all(Array.from({ length: PROBLEM_CONCURRENCY }, worker));

  for (const problem of problems) {
    await saveProblem(problem, db);
    const hidden = problem.testCases.filter((testCase) => testCase.hidden).length;
    const verdict = !runner ? " (not verified)" : verified.has(problem.slug) ? ", reference solution passes all" : ", unchanged since it last passed";
    console.log(`✓ ${problem.slug}: ${problem.testCases.length - hidden} sample + ${hidden} hidden test cases, concepts ${problem.concepts.join(" ") || "(none)"}${verdict}`);
  }
  const skipped = runner ? problems.length - verified.size : 0;
  if (skipped > 0) console.log(`(${skipped} unchanged problems were not run again; npm run seed -- --recheck runs them all)`);

  // Bank problems saved before their language had a concept catalog get tagged now.
  for (const problem of await tagUntaggedProblems(db)) {
    console.log(`✓ ${problem.slug}: concepts ${problem.concepts.join(" ")} (from the reference solution)`);
  }
  await db.$disconnect();
}

type Db = ReturnType<typeof getDb>;

/** Language, reference solution and test cases of problems seed saved before, by slug. */
async function loadSavedProblems(db: Db): Promise<Map<string, SavedProblem>> {
  const rows = await db.problem.findMany({
    select: { slug: true, languageId: true, referenceSolution: true, testCases: { orderBy: { order: "asc" }, select: { name: true, input: true, expectedOutput: true, hidden: true } } },
  });
  return new Map(rows.map(({ slug, ...saved }) => [slug, saved]));
}

async function saveProblem(problem: ProblemPackage, db: Db) {
  await db.$transaction(async (tx) => {
    const data = {
      title: problem.title,
      statement: problem.statement,
      languageId: problem.languageId,
      referenceSolution: problem.referenceSolution,
      variationHint: problem.variationHint,
      concepts: problem.concepts,
      difficulty: problem.difficulty,
    };
    const row = await tx.problem.upsert({
      where: { slug: problem.slug },
      create: { slug: problem.slug, ...data },
      update: data,
    });
    await tx.testCase.deleteMany({ where: { problemId: row.id } });
    await tx.testCase.createMany({
      data: problem.testCases.map((testCase, order) => ({ problemId: row.id, order, ...testCase })),
    });
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
