import pythonEn from "@/config/materials/python-3.en.json";
import pythonVi from "@/config/materials/python-3.vi.json";
import type { ForeignChatLanguage } from "@/lib/ai/chat-language";
import type { TranslatableMaterial } from "./localized";
import type { BuiltinMaterial } from "./source";

/**
 * The English and Vietnamese versions of the built-in materials, written ahead of time in
 * config/materials/<language>/en and /vi. Import this only from server code: pages get the versions
 * of the materials they list, not the whole set.
 */
const files: { languageId: string; language: ForeignChatLanguage; materials: BuiltinMaterial[] }[] = [
  { languageId: "python-3", language: "en", materials: pythonEn.materials },
  { languageId: "python-3", language: "vi", materials: pythonVi.materials },
];
const versions = new Map(files.flatMap((file) => file.materials.map((material) => [`${file.languageId}/${file.language}/${material.conceptId}`, material] as const)));

export function getTranslatedMaterial(languageId: string, language: ForeignChatLanguage, conceptId: string): BuiltinMaterial | null {
  return versions.get(`${languageId}/${language}/${conceptId}`) ?? null;
}

export function withTranslations(languageId: string, materials: BuiltinMaterial[]): TranslatableMaterial[] {
  return materials.map((material) => ({
    ...material,
    translations: {
      en: getTranslatedMaterial(languageId, "en", material.conceptId) ?? undefined,
      vi: getTranslatedMaterial(languageId, "vi", material.conceptId) ?? undefined,
    },
  }));
}
