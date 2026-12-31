/**
 * The companions a student can choose, and the stages each goes through. Appearance only: the AI
 * assistant's guidance and grading never depend on it. Safe to import in the browser.
 */

export const SPECIES_IDS = ["star-fox", "cloud-dragon", "forge-bear"] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

/** 0 egg, 1 幼年, 2 成長, 3 完全體, 4 神獸級完全體. */
export const STAGES = [0, 1, 2, 3, 4] as const;
export type CompanionStage = (typeof STAGES)[number];
export const EGG: CompanionStage = 0;
export const FINAL: CompanionStage = 3;
export const MYTHIC: CompanionStage = 4;

export const STAGE_NAMES: Record<CompanionStage, string> = { 0: "蛋", 1: "幼年", 2: "成長", 3: "完全體", 4: "神獸級完全體" };

export interface Species {
  id: SpeciesId;
  name: string;
  /** What the mythic form is called. */
  mythicName: string;
  trait: string;
  description: string;
}

export const SPECIES: Record<SpeciesId, Species> = {
  "star-fox": { id: "star-fox", name: "星狐", mythicName: "天狐", trait: "好奇、愛提問", description: "胸前有一枚微光晶片，走到哪裡都想多問一句「為什麼」。" },
  "cloud-dragon": { id: "cloud-dragon", name: "雲龍", mythicName: "應龍", trait: "沉穩、重邏輯", description: "抱著一朵雲的小龍，喜歡把事情一步一步排清楚。" },
  "forge-bear": { id: "forge-bear", name: "工匠熊", mythicName: "鎮山神熊", trait: "踏實、愛動手", description: "戴著護目鏡的小黑熊，相信東西要動手做過才算懂。" },
};

export const SPECIES_LIST: Species[] = SPECIES_IDS.map((id) => SPECIES[id]);

export function isSpeciesId(value: unknown): value is SpeciesId {
  return typeof value === "string" && (SPECIES_IDS as readonly string[]).includes(value);
}

/** A stored stage as a stage; anything unexpected becomes the nearest valid one. */
export function toStage(value: number): CompanionStage {
  return Math.max(0, Math.min(MYTHIC, Math.trunc(value))) as CompanionStage;
}

/** The still picture, used while the 3D view loads, when motion is reduced and where WebGL is missing. */
export function companionImage(species: SpeciesId, stage: CompanionStage): string {
  return `/companions/${species}-${stage}.webp`;
}

export const COMPANION_NAME_CHARS = 12;

/** The name a student typed, cleaned; null when it is empty or too long. */
export function cleanCompanionName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim();
  return name.length > 0 && [...name].length <= COMPANION_NAME_CHARS ? name : null;
}
