import { isEmail } from "@/lib/accounts/parse";
import { listLanguages } from "@/lib/languages";
import { cleanName } from "@/lib/roster/parse";
export { COURSE_IMPORT_HEADER, COURSE_IMPORT_TEMPLATE } from "./import-template";

/**
 * Courses an administrator imports in one go: one course per line,
 * 課程名稱,學期,程式語言,授課教師Gmail,教師姓名,助教Gmail,自學模式 — comma- or tab-separated, quotes allowed.
 */

export const MAX_COURSE_ROWS = 200;
export const MAX_ASSISTANTS_PER_COURSE = 10;

export interface CourseImportRow {
  line: number;
  name: string;
  term: string | null;
  languageId: string;
  teacherEmail: string;
  /** null keeps the account's name (or the Google profile name on first sign-in). */
  teacherName: string | null;
  assistantEmails: string[];
  selfStudy: boolean;
}

export interface ParsedCourseImport {
  rows: CourseImportRow[];
  errors: { line: number; message: string }[];
}

/** Splits one CSV or tab-separated line; double quotes may wrap a cell holding commas ("" is a quote). */
export function splitImportLine(line: string): string[] {
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim().replace(/^"(.*)"$/, "$1").trim());
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (char === "," || char === "，") {
      cells.push(cell.trim());
      cell = "";
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

const LANGUAGE_ALIASES: Record<string, string> = {
  python3: "python-3",
  py: "python-3",
  gcc: "c-gcc",
  cpp: "cpp-gpp",
  "g++": "cpp-gpp",
  cs: "csharp",
  "c#": "csharp",
};

/** 「Python」「python-3」「C++」「cpp」「C#」… → the language id; null when the course cannot use it. */
export function parseLanguageWord(value: string): string | null {
  const key = value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  if (!key) return null;
  for (const language of listLanguages()) {
    if (key === language.id.toLowerCase() || key === language.name.replace(/\s+/g, "").toLowerCase()) return language.id;
  }
  const alias = LANGUAGE_ALIASES[key];
  return alias && listLanguages().some((language) => language.id === alias) ? alias : null;
}

const YES = new Set(["是", "y", "yes", "true", "1", "開", "開啟", "v", "✓"]);
const NO = new Set(["", "否", "n", "no", "false", "0", "關", "關閉"]);

function parseYesNo(value: string): boolean | null {
  const key = value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  if (YES.has(key)) return true;
  if (NO.has(key)) return false;
  return null;
}

const normalizeEmail = (value: string) => value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();

/** The same course twice in one file: same name, term and teacher. */
export function courseKey(row: { name: string; term: string | null; teacherEmail: string }): string {
  return [row.name.toLowerCase(), row.term?.toLowerCase() ?? "", row.teacherEmail].join("\u0000");
}

/**
 * Parses the course list. A first line without an email in the teacher column is a header and skipped;
 * blank lines are ignored. Every problem is reported with its line so the administrator can fix the file.
 */
export function parseCourseImport(text: string): ParsedCourseImport {
  const rows: CourseImportRow[] = [];
  const errors: ParsedCourseImport["errors"] = [];
  const seen = new Map<string, number>();
  let firstContent = true;
  text
    .replace(/^﻿/, "")
    .split(/\r\n?|\n/)
    .forEach((raw, index) => {
      const line = index + 1;
      if (!raw.replace(/[,，\t]/g, "").trim()) return;
      const [nameCell = "", termCell = "", languageCell = "", teacherCell = "", teacherNameCell = "", assistantsCell = "", selfStudyCell = ""] = splitImportLine(raw);
      const header = firstContent && !teacherCell.includes("@");
      firstContent = false;
      if (header) return;
      const problems: string[] = [];
      const name = cleanName(nameCell);
      const term = termCell.normalize("NFKC").trim();
      if (!name) problems.push("缺少課程名稱");
      else if (name.length > 80) problems.push("課程名稱最多 80 個字");
      if (term.length > 20) problems.push("學期最多 20 個字");
      const languageId = parseLanguageWord(languageCell);
      if (!languageId) problems.push(languageCell.trim() ? `不支援的程式語言「${languageCell.trim()}」，可填 ${listLanguages().map((language) => language.name).join("、")}` : "缺少程式語言");
      const teacherEmail = normalizeEmail(teacherCell);
      if (!teacherEmail) problems.push("缺少授課教師 Gmail");
      else if (!isEmail(teacherEmail)) problems.push("授課教師 Gmail 格式不正確");
      const teacherName = cleanName(teacherNameCell);
      if (teacherName.length > 50) problems.push("教師姓名太長");
      const assistantEmails = [...new Set(assistantsCell.split(/[;；、\s,，]+/).map(normalizeEmail).filter(Boolean))];
      const badAssistant = assistantEmails.find((email) => !isEmail(email));
      if (badAssistant) problems.push(`助教 Gmail「${badAssistant}」格式不正確`);
      if (assistantEmails.length > MAX_ASSISTANTS_PER_COURSE) problems.push(`每門課最多 ${MAX_ASSISTANTS_PER_COURSE} 位助教`);
      if (teacherEmail && assistantEmails.includes(teacherEmail)) problems.push("授課教師不用再列為助教");
      const selfStudy = parseYesNo(selfStudyCell);
      if (selfStudy === null) problems.push("自學模式要填「是」或「否」（空白為否）");
      if (problems.length > 0 || !languageId || selfStudy === null) {
        errors.push({ line, message: problems.join("；") });
        return;
      }
      const row: CourseImportRow = { line, name, term: term || null, languageId, teacherEmail, teacherName: teacherName || null, assistantEmails, selfStudy };
      const first = seen.get(courseKey(row));
      if (first !== undefined) {
        errors.push({ line, message: `與第 ${first} 行是同一門課（名稱、學期與授課教師都相同）` });
        return;
      }
      seen.set(courseKey(row), line);
      rows.push(row);
    });
  if (rows.length + errors.length > MAX_COURSE_ROWS) return { rows: [], errors: [{ line: 0, message: `一次最多匯入 ${MAX_COURSE_ROWS} 門課` }] };
  return { rows, errors };
}
