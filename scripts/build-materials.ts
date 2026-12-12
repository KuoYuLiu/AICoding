/**
 * Builds config/materials/<language>.json from the Markdown notes in config/materials/<language>/.
 * Run after editing a note: `npx tsx scripts/build-materials.ts`. A test checks the JSON is up to date.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseMaterialFile } from "../lib/materials/source";

const root = path.join(process.cwd(), "config", "materials");

export function buildLanguage(languageId: string): string {
  const dir = path.join(root, languageId);
  const materials = readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => parseMaterialFile(name.replace(/\.md$/, ""), readFileSync(path.join(dir, name), "utf8")));
  return `${JSON.stringify({ languageId, materials }, null, 2)}\n`;
}

for (const name of readdirSync(root)) {
  if (!statSync(path.join(root, name)).isDirectory()) continue;
  writeFileSync(path.join(root, `${name}.json`), buildLanguage(name));
  console.log(`config/materials/${name}.json`);
}
