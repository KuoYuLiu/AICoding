import python from "@/config/materials/python-3.json";
import { getConceptCatalog } from "@/lib/concepts/catalog";
import type { BuiltinMaterial } from "./source";

export type { BuiltinMaterial, MaterialLink } from "./source";

/**
 * The platform's default reference materials (預設教材): one note per knowledge point, written for
 * beginners in Traditional Chinese, with links to official documentation. They live in
 * config/materials/ (built from the Markdown notes by scripts/build-materials.ts), so they ship with
 * the code and need no database rows. A language without a file has no built-in materials yet.
 */
interface MaterialFile {
  languageId: string;
  materials: BuiltinMaterial[];
}

const files: MaterialFile[] = [python as MaterialFile];
const byLanguage = new Map(files.map((file) => [file.languageId, new Map(file.materials.map((material) => [material.conceptId, material]))]));

/** The language's materials in knowledge point catalog order. */
export function getBuiltinMaterials(languageId: string): BuiltinMaterial[] {
  const materials = byLanguage.get(languageId);
  if (!materials) return [];
  return getConceptCatalog(languageId).flatMap((concept) => materials.get(concept.id) ?? []);
}

export function getBuiltinMaterial(languageId: string, conceptId: string): BuiltinMaterial | null {
  return byLanguage.get(languageId)?.get(conceptId) ?? null;
}

export function hasBuiltinMaterials(languageId: string): boolean {
  return byLanguage.has(languageId);
}

/** Keeps ids that have a material, in catalog order, without duplicates. */
export function materialIds(languageId: string, ids: Iterable<string>): string[] {
  const wanted = new Set(ids);
  return getBuiltinMaterials(languageId)
    .map((material) => material.conceptId)
    .filter((id) => wanted.has(id));
}

/** The materials for these ids, in catalog order. Unknown ids are skipped. */
export function materialsFor(languageId: string, ids: Iterable<string>): BuiltinMaterial[] {
  return materialIds(languageId, ids).flatMap((id) => getBuiltinMaterial(languageId, id) ?? []);
}

/**
 * The references an assignment starts with: every knowledge point of its problems for homework,
 * none for an exam (a teacher can still add some).
 */
export function defaultReferenceIds(languageId: string, mode: "HOMEWORK" | "EXAM", problemConcepts: string[][]): string[] {
  if (mode === "EXAM") return [];
  return materialIds(languageId, problemConcepts.flat());
}

/** Most references listed for the assistant; the rest are left out of the prompt. */
export const PROMPT_REFERENCES = 12;

export const NO_REFERENCES = "（這份作業沒有平台參考教材）";

/** The assistant's list of references it may point the student to: id, title and summary only. */
export function formatReferencesForPrompt(materials: Pick<BuiltinMaterial, "conceptId" | "title" | "summary">[]): string {
  if (materials.length === 0) return NO_REFERENCES;
  return materials
    .slice(0, PROMPT_REFERENCES)
    .map((material) => `- ${material.conceptId}：${material.title}——${material.summary}`)
    .join("\n");
}
