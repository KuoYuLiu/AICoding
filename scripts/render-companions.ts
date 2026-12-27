/**
 * Draws the companions' still pictures (public/companions/<species>-<stage>.webp) from the 3D placeholders:
 * `npx tsx scripts/render-companions.ts`. Run it after changing components/companion/model.ts or scene.ts.
 * Uses Playwright's Chromium; nothing goes over the network.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { SPECIES_IDS, STAGES } from "@/lib/companion/species";

const SIZE = 360;

async function main() {
  const out = path.join("public", "companions");
  mkdirSync(out, { recursive: true });
  const bundle = await build({
    stdin: { contents: `import { createCompanionScene } from "./components/companion/scene"; window.createCompanionScene = createCompanionScene;`, resolveDir: process.cwd(), loader: "ts" },
    bundle: true,
    write: false,
    format: "iife",
    tsconfig: "tsconfig.json",
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
    for (const species of SPECIES_IDS) {
      for (const stage of STAGES) {
        await page.setContent(`<canvas id="c" style="width:${SIZE}px;height:${SIZE}px"></canvas>`);
        await page.addScriptTag({ content: bundle.outputFiles[0].text });
        const data = await page.evaluate(
          ([species, stage]) => {
            const canvas = document.getElementById("c") as HTMLCanvasElement;
            const create = (window as unknown as { createCompanionScene: typeof import("@/components/companion/scene").createCompanionScene }).createCompanionScene;
            const scene = create(canvas, { species, stage });
            scene.still(0.6);
            const url = canvas.toDataURL("image/webp", 0.86);
            scene.dispose();
            return url;
          },
          [species, stage] as const,
        );
        writeFileSync(path.join(out, `${species}-${stage}.webp`), Buffer.from(data.split(",")[1], "base64"));
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
