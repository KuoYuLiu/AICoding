/**
 * Checks every link in the built-in reference materials: the page answers 200 and, for a link with
 * #fragment, the page has an element with that id. Needs network access to the linked sites.
 *
 *   npx tsx scripts/check-material-links.ts
 */
import { getBuiltinMaterials } from "../lib/materials/builtin";
import { withTranslations } from "../lib/materials/translated";
import { listLanguages } from "../lib/languages";

async function main() {
  const links = new Map<string, string[]>();
  for (const language of listLanguages()) {
    for (const material of withTranslations(language.id, getBuiltinMaterials(language.id))) {
      for (const link of [material, material.translations?.en, material.translations?.vi].flatMap((version) => version?.links ?? [])) links.set(link.url, [...(links.get(link.url) ?? []), `${language.id}/${material.conceptId}`]);
    }
  }
  const pages = new Map<string, Promise<{ status: number; html: string }>>();
  let failed = 0;
  for (const [url, usedBy] of links) {
    const [page, fragment] = url.split("#");
    if (!pages.has(page)) pages.set(page, fetch(page, { redirect: "follow" }).then(async (response) => ({ status: response.status, html: await response.text() })));
    const { status, html } = await pages.get(page)!;
    const anchored = !fragment || new RegExp(`id=["']${fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`).test(html);
    const ok = status === 200 && anchored;
    if (!ok) failed++;
    console.log(`${ok ? "OK  " : "FAIL"} ${status}${anchored ? "" : " (no #" + fragment + ")"} ${url}  ← ${usedBy.join(", ")}`);
  }
  console.log(`\n${links.size - failed} / ${links.size} links OK`);
  if (failed > 0) process.exit(1);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
