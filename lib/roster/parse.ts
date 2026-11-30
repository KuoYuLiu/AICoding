/** Roster rows a teacher pastes or uploads: student number and name, comma- or tab-separated. */

export const MAX_ROSTER_ROWS = 1000;
const STUDENT_NUMBER = /^[A-Z0-9-]{1,32}$/;

/** Full-width to half-width, no spaces, upper case: 「ｂ１１２ ００１」 → "B112001". */
export function normalizeStudentNumber(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, "").toUpperCase();
}

/** Display form of a name: NFKC, single spaces, trimmed. */
export function cleanName(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, " ").trim();
}

/** Names match ignoring width, spaces and letter case. */
export function namesMatch(a: string, b: string): boolean {
  const key = (value: string) => value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  return key(a) !== "" && key(a) === key(b);
}

export function isStudentNumber(value: string): boolean {
  return STUDENT_NUMBER.test(value);
}

export interface RosterRow {
  studentNumber: string;
  name: string;
}

export interface ParsedRoster {
  rows: RosterRow[];
  /** Line numbers (from 1) and what is wrong with them. */
  errors: { line: number; message: string }[];
}

function splitCells(line: string): string[] {
  const cells = line.includes("\t") ? line.split("\t") : line.split(/[,，]/);
  return cells.map((cell) => cell.trim().replace(/^"(.*)"$/, "$1").trim());
}

/**
 * Parses "學號,姓名" lines. A first line whose student number is not valid (a header such as 「學號,姓名」)
 * is skipped; blank lines are ignored; extra columns are ignored.
 */
export function parseRoster(text: string): ParsedRoster {
  const rows: RosterRow[] = [];
  const errors: ParsedRoster["errors"] = [];
  const seen = new Map<string, number>();
  const lines = text.replace(/^﻿/, "").split(/\r\n?|\n/);
  lines.forEach((raw, index) => {
    const line = index + 1;
    if (!raw.trim()) return;
    const [numberCell = "", nameCell = ""] = splitCells(raw);
    const studentNumber = normalizeStudentNumber(numberCell);
    const name = cleanName(nameCell);
    if (!isStudentNumber(studentNumber)) {
      if (rows.length === 0 && errors.length === 0) return; // header
      errors.push({ line, message: "學號只能有英文、數字或「-」" });
      return;
    }
    if (!name) {
      errors.push({ line, message: "缺少姓名" });
      return;
    }
    if (name.length > 50) {
      errors.push({ line, message: "姓名太長" });
      return;
    }
    const first = seen.get(studentNumber);
    if (first !== undefined) {
      errors.push({ line, message: `學號與第 ${first} 行重複` });
      return;
    }
    seen.set(studentNumber, line);
    rows.push({ studentNumber, name });
  });
  if (rows.length > MAX_ROSTER_ROWS) {
    return { rows: [], errors: [{ line: 0, message: `一次最多匯入 ${MAX_ROSTER_ROWS} 位學生` }] };
  }
  return { rows, errors };
}
