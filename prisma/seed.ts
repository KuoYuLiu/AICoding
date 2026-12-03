import path from "node:path";
import { config } from "dotenv";
import { getDb } from "@/lib/db";
import { tagUntaggedProblems } from "@/lib/concepts/retag";
import { findFailingTestCases, loadAllProblemPackages } from "@/lib/problems/package";
import { createRunner } from "@/lib/runner";

config({ path: ".env.local" });
config();

const skipVerify = process.argv.includes("--skip-verify");

async function main() {
  const problems = loadAllProblemPackages(path.join(process.cwd(), "problems"));
  const runner = skipVerify ? null : createRunner();
  const db = getDb();

  for (const problem of problems) {
    if (runner) {
      const failing = await findFailingTestCases(runner, problem);
      if (failing.length > 0) {
        const names = failing.map((result) => `${result.name} (${result.run.status})`).join(", ");
        throw new Error(`Reference solution of ${problem.slug} fails: ${names}`);
      }
    }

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
      const saved = await tx.problem.upsert({
        where: { slug: problem.slug },
        create: { slug: problem.slug, ...data },
        update: data,
      });
      await tx.testCase.deleteMany({ where: { problemId: saved.id } });
      await tx.testCase.createMany({
        data: problem.testCases.map((testCase, order) => ({ problemId: saved.id, order, ...testCase })),
      });
    });

    const hidden = problem.testCases.filter((testCase) => testCase.hidden).length;
    console.log(
      `✓ ${problem.slug}: ${problem.testCases.length - hidden} sample + ${hidden} hidden test cases, concepts ${problem.concepts.join(" ") || "(none)"}` +
        (runner ? ", reference solution passes all" : " (not verified)"),
    );
  }

  // Bank problems saved before their language had a concept catalog get tagged now.
  for (const problem of await tagUntaggedProblems(db)) {
    console.log(`✓ ${problem.slug}: concepts ${problem.concepts.join(" ")} (from the reference solution)`);
  }
  await db.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
