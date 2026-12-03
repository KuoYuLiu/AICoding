import type { Role } from "@/lib/generated/prisma/enums";
import { cleanName } from "@/lib/roster/parse";

/** Staff accounts an administrator pastes or uploads: Gmail, name, role — comma- or tab-separated. */

export const MAX_ACCOUNT_ROWS = 500;
export type StaffRole = Exclude<Role, "STUDENT">;

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

const ROLE_WORDS: Record<string, StaffRole> = {
  系統管理者: "ADMIN",
  管理者: "ADMIN",
  管理員: "ADMIN",
  admin: "ADMIN",
  administrator: "ADMIN",
  教師: "TEACHER",
  老師: "TEACHER",
  teacher: "TEACHER",
  助教: "TA",
  ta: "TA",
  assistant: "TA",
};

/** 「教師」「老師」「Teacher」→ TEACHER; an empty cell means teacher; anything else is null. */
export function parseRoleWord(value: string): StaffRole | null {
  const key = value.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  if (key === "") return "TEACHER";
  return ROLE_WORDS[key] ?? null;
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value);
}

export interface AccountRow {
  email: string;
  /** null keeps the name the account has (or the Google profile name on first sign-in). */
  name: string | null;
  role: StaffRole;
}

export interface ParsedAccounts {
  rows: AccountRow[];
  errors: { line: number; message: string }[];
}

function splitCells(line: string): string[] {
  const cells = line.includes("\t") ? line.split("\t") : line.split(/[,，]/);
  return cells.map((cell) => cell.trim().replace(/^"(.*)"$/, "$1").trim());
}

/**
 * Parses "Gmail,姓名,角色" lines. A first line without an email (a header) is skipped; blank lines are
 * ignored; the role may be 系統管理者, 教師 or 助教 (or admin, teacher, ta) and defaults to 教師.
 */
export function parseAccounts(text: string): ParsedAccounts {
  const rows: AccountRow[] = [];
  const errors: ParsedAccounts["errors"] = [];
  const seen = new Map<string, number>();
  text
    .replace(/^﻿/, "")
    .split(/\r\n?|\n/)
    .forEach((raw, index) => {
      const line = index + 1;
      if (!raw.trim()) return;
      const [emailCell = "", nameCell = "", roleCell = ""] = splitCells(raw);
      const email = emailCell.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
      if (!isEmail(email)) {
        if (rows.length === 0 && errors.length === 0 && !email.includes("@")) return; // header
        errors.push({ line, message: "Email 格式不正確" });
        return;
      }
      const name = cleanName(nameCell);
      if (name.length > 50) {
        errors.push({ line, message: "姓名太長" });
        return;
      }
      const role = parseRoleWord(roleCell);
      if (!role) {
        errors.push({ line, message: "角色要填「系統管理者」「教師」或「助教」" });
        return;
      }
      const first = seen.get(email);
      if (first !== undefined) {
        errors.push({ line, message: `Email 與第 ${first} 行重複` });
        return;
      }
      seen.set(email, line);
      rows.push({ email, name: name || null, role });
    });
  if (rows.length > MAX_ACCOUNT_ROWS) return { rows: [], errors: [{ line: 0, message: `一次最多匯入 ${MAX_ACCOUNT_ROWS} 個帳號` }] };
  return { rows, errors };
}
