import type { UnitId } from "@/lib/concepts/catalog";
import { placementUnits } from "./bank";
import type { PlacementLevelName } from "./engine";
import type { PlacementRecord } from "./record";

export type PlacementGroup = PlacementLevelName | "SKIPPED" | "NONE";

export const PLACEMENT_GROUPS: PlacementGroup[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "SKIPPED", "NONE"];

export interface ClassPlacement {
  counts: Record<PlacementGroup, number>;
  /** Per unit, among students who finished the test: questions asked and answered right, and how many reached it. */
  units: { unit: UnitId; name: string; asked: number; correct: number; students: number }[];
}

export function placementGroup(record: PlacementRecord | null | undefined): PlacementGroup {
  if (!record) return "NONE";
  return record.status === "SKIPPED" ? "SKIPPED" : record.level;
}

/** The class's starting levels for the teacher: how many students in each level, and how each unit went. */
export function summarizeClassPlacement(languageId: string, records: (PlacementRecord | null | undefined)[]): ClassPlacement {
  const counts: Record<PlacementGroup, number> = { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0, SKIPPED: 0, NONE: 0 };
  const units = placementUnits(languageId).map((unit) => ({ unit: unit.id, name: unit.name, asked: 0, correct: 0, students: 0 }));
  for (const record of records) {
    counts[placementGroup(record)] += 1;
    for (const result of record?.summary?.units ?? []) {
      const unit = units.find((item) => item.unit === result.unit);
      if (!unit || result.asked === 0) continue;
      unit.asked += result.asked;
      unit.correct += result.correct;
      unit.students += 1;
    }
  }
  return { counts, units };
}
