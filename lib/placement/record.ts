import { LEVEL_LABELS, type PlacementLevelName, type PlacementSummary } from "./engine";

/** A finished (or skipped) placement test, as the learning map, reports and the assistant use it. */
export interface PlacementRecord {
  status: "COMPLETED" | "SKIPPED";
  level: PlacementLevelName;
  finishedAt: Date;
  selfAssessed: string[];
  /** Null when skipped. */
  summary: PlacementSummary | null;
}

export function toRecord(row: { status: "IN_PROGRESS" | "COMPLETED" | "SKIPPED"; level: PlacementLevelName | null; selfAssessed: string[]; resultJson: unknown; finishedAt: Date | null }): PlacementRecord | null {
  if (row.status === "IN_PROGRESS" || !row.finishedAt) return null;
  return {
    status: row.status,
    level: row.level ?? "BEGINNER",
    finishedAt: row.finishedAt,
    selfAssessed: row.selfAssessed,
    summary: row.status === "COMPLETED" ? (row.resultJson as unknown as PlacementSummary | null) : null,
  };
}

/** One line for the assistant's status: the student's starting level, or that it is unknown. Homework only. */
export function placementStatusLine(record: PlacementRecord | null | undefined): string {
  if (!record) return "這位學生的起點程度：（還沒做起點檢測，依對話中的表現判斷）";
  if (record.status === "SKIPPED") return "這位學生的起點程度：初學（學生略過起點檢測，程度未知，先當初學者，再依對話中的表現調整）";
  const summary = record.summary;
  return `這位學生的起點程度：${LEVEL_LABELS[record.level]}（起點檢測答對 ${summary?.correct ?? 0}/${summary?.maxQuestions ?? 0} 題）`;
}
