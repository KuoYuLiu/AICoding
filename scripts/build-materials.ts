/**
 * Builds config/materials/<language>.json from the Markdown notes in config/materials/<language>/,
 * and <language>.en.json / <language>.vi.json from the translated notes in its en/ and vi/ folders.
 * Run after editing a note: `npx tsx scripts/build-materials.ts`. A test checks the JSON is up to date.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseMaterialFile } from "../lib/materials/source";

const root = path.join(process.cwd(), "config", "materials");

function build(languageId: string, dir: string): string {
  const materials = readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => parseMaterialFile(name.replace(/\.md$/, ""), readFileSync(path.join(dir, name), "utf8")));
  return `${JSON.stringify({ languageId, materials }, null, 2)}\n`;
}

for (const name of readdirSync(root)) {
  if (!statSync(path.join(root, name)).isDirectory()) continue;
  const dir = path.join(root, name);
  writeFileSync(path.join(root, `${name}.json`), build(name, dir));
  console.log(`config/materials/${name}.json`);
  for (const language of ["en", "vi"]) {
    if (!existsSync(path.join(dir, language))) continue;
    writeFileSync(path.join(root, `${name}.${language}.json`), build(name, path.join(dir, language)));
    console.log(`config/materials/${name}.${language}.json`);
  }
}
