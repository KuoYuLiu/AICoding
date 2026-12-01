// Self-host Monaco instead of loading it from a CDN: copies its AMD build into public/monaco/vs.
import { cpSync, existsSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
// monaco-editor 0.58+ does not export its package.json, so walk up from its entry point.
function packageRoot(name) {
  let dir = path.dirname(require.resolve(name));
  while (!existsSync(path.join(dir, "package.json")) || path.basename(dir) !== name) {
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`${name} not found`);
    dir = parent;
  }
  return dir;
}
const source = path.join(packageRoot("monaco-editor"), "min", "vs");
const target = path.join(process.cwd(), "public", "monaco", "vs");

if (!existsSync(source)) {
  console.error(`monaco-editor build not found at ${source}`);
  process.exit(1);
}
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
console.log(`Copied Monaco to ${path.relative(process.cwd(), target)}`);
