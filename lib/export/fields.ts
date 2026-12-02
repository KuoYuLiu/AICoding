/** What a teacher can pick when exporting grades. Client-safe (no database). */
export const EXPORT_FIELDS = [
  { id: "studentNumber", label: "學號" },
  { id: "name", label: "姓名" },
  { id: "email", label: "Email" },
  { id: "assignment", label: "作業名稱" },
  { id: "problem", label: "題目" },
  { id: "mode", label: "類型" },
  { id: "status", label: "作答狀態" },
  { id: "times", label: "開始與結束時間" },
  { id: "tests", label: "測資通過數" },
  { id: "levels", label: "各面向等級" },
  { id: "scores", label: "測資分與思路分（考試）" },
  { id: "total", label: "總分" },
  { id: "gradeStatus", label: "成績狀態" },
  { id: "leaves", label: "離開次數（考試）" },
  { id: "feedback", label: "給學生的回饋" },
  { id: "chat", label: "AI 對話全文" },
] as const;

export type ExportField = (typeof EXPORT_FIELDS)[number]["id"];
export type ExportScope = "all" | "HOMEWORK" | "EXAM";

export const DEFAULT_FIELDS: ExportField[] = ["studentNumber", "name", "assignment", "problem", "mode", "status", "tests", "scores", "total", "gradeStatus", "leaves"];

export interface ExportRequest {
  scope: ExportScope;
  /** Empty means every problem in the scope. */
  problemIds: string[];
  fields: ExportField[];
}

export function parseExportRequest(params: URLSearchParams): ExportRequest | null {
  const scope = params.get("scope") ?? "all";
  if (scope !== "all" && scope !== "HOMEWORK" && scope !== "EXAM") return null;
  const known = new Set<string>(EXPORT_FIELDS.map((field) => field.id));
  const fields = (params.get("fields") ?? DEFAULT_FIELDS.join(",")).split(",").filter((field): field is ExportField => known.has(field));
  if (fields.length === 0) return null;
  const problemIds = (params.get("problems") ?? "").split(",").filter(Boolean).slice(0, 500);
  return { scope, problemIds, fields };
}
