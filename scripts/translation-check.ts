/**
 * Translates sample bank problems with the real API and prints them for reading (nothing is saved):
 *   npx tsx scripts/translation-check.ts [slug …] > translation-check.md
 * Without slugs: a fixed mix of languages, including statements with code, Chinese output and Chinese field names.
 */
import path from "node:path";
import { config } from "dotenv";
import { loadProblemPackage } from "@/lib/problems/package";
import { literalText } from "@/lib/problems/translation-check";
import { createProblemTranslator, translateChecked } from "@/lib/problems/translator";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const DEFAULT_SLUGS = ["sum-to-n", "py-dicts-15", "py-conditionals-03", "py-functions-10", "py-file-io-05", "py-classes-08", "c-pointers-06", "cpp-maps-04", "java-inheritance-05", "cs-collections-07", "py-input-05", "cs-exceptions-20", "cpp-inheritance-13", "py-exceptions-19", "py-type-conversion-04"];

async function main() {
  const slugs = process.argv.slice(2);
  const translator = createProblemTranslator();
  let failed = 0;
  let total = 0;
  for (const slug of slugs.length > 0 ? slugs : DEFAULT_SLUGS) {
    const problem = loadProblemPackage(path.join(process.cwd(), "problems", slug));
    const literals = literalText(problem.statement, problem.testCases.flatMap((item) => [item.input, item.expectedOutput]));
    console.log(`# ${slug}：${problem.title}\n\n${problem.statement.trim()}\n`);
    const versions = await Promise.all((["en", "vi"] as const).map(async (language) => ({ language, started: Date.now(), result: await translateChecked(translator, problem, language, literals), ended: Date.now() })));
    for (const { language, started, result, ended } of versions) {
      total += 1;
      if (!result) failed += 1;
      console.log(`## [${language}] ${result ? result.title : "沒有通過檢查"}（${((ended - started) / 1000).toFixed(1)} 秒）\n\n${result?.statement ?? ""}\n`);
    }
  }
  console.error(`${total - failed}/${total} translations passed the check (${translator.modelId})`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
