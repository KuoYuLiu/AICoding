import { randomInt } from "node:crypto";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { cleanName, isStudentNumber, namesMatch, normalizeStudentNumber, type RosterRow } from "./parse";

/** Failed binding attempts allowed per account in the window before it has to wait. */
export const BIND_FAILURE_LIMIT = 5;
export const BIND_FAILURE_WINDOW_MS = 15 * 60 * 1000;

function log(db: Prisma.TransactionClient | ReturnType<typeof getDb>, actorEmail: string, action: string, studentNumber: string | null, detail?: Prisma.InputJsonValue) {
  return db.rosterLog.create({ data: { actorEmail, action, studentNumber, detailJson: detail } });
}

// ---------------------------------------------------------------- student side

/** The student's roster entry, or null while the account is not bound. */
export async function getBinding(userId: string): Promise<{ studentNumber: string; name: string } | null> {
  return getDb().rosterEntry.findUnique({ where: { userId }, select: { studentNumber: true, name: true } });
}

/** Teachers never bind; a student must be bound before opening a problem. */
export async function needsBinding(user: { id: string; role: string }): Promise<boolean> {
  if (user.role === "TEACHER") return false;
  return (await getBinding(user.id)) === null;
}

const JOIN_CODE_KEY = "joinCode";

/** The course join code students type when binding; null until the teacher sets one (binding is closed). */
export async function getJoinCode(): Promise<string | null> {
  const setting = await getDb().courseSetting.findUnique({ where: { key: JOIN_CODE_KEY }, select: { value: true } });
  return setting?.value ?? null;
}

/** 6 characters without look-alikes (0/O, 1/I/L). */
export function generateJoinCode(pick: (max: number) => number = randomInt): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => alphabet[pick(alphabet.length)]).join("");
}

export function joinCodesMatch(typed: string, expected: string): boolean {
  const key = (value: string) => value.normalize("NFKC").replace(/\s+/g, "").toUpperCase();
  return key(typed) !== "" && key(typed) === key(expected);
}

/** Sets a new join code (or closes binding with null) and logs it without the code itself. */
export async function setJoinCode(value: string | null, teacherEmail: string): Promise<void> {
  const db = getDb();
  await db.$transaction([
    value === null
      ? db.courseSetting.deleteMany({ where: { key: JOIN_CODE_KEY } })
      : db.courseSetting.upsert({ where: { key: JOIN_CODE_KEY }, create: { key: JOIN_CODE_KEY, value }, update: { value } }),
    log(db, teacherEmail, value === null ? "join_code_cleared" : "join_code_set", null),
  ]);
}

export interface BindInput {
  studentNumber: string;
  name: string;
  joinCode?: string;
}

export type BindOutcome = { ok: true; studentNumber: string; name: string } | { ok: false; reason: "mismatch" | "rate_limited" | "invalid_input" | "closed" };

/**
 * Binds the signed-in Google account to one roster entry. The join code, the student number and the
 * name must all match an entry nobody has bound yet. Every failure looks the same to the
 * student, so the roster cannot be probed, and failures are counted per account.
 */
export async function bindStudent(user: { id: string; email: string }, input: BindInput): Promise<BindOutcome> {
  const db = getDb();
  const existing = await db.rosterEntry.findUnique({ where: { userId: user.id }, select: { studentNumber: true, name: true } });
  if (existing) return { ok: true, ...existing };

  const studentNumber = normalizeStudentNumber(input.studentNumber);
  const name = cleanName(input.name);
  if (!isStudentNumber(studentNumber) || !name) return { ok: false, reason: "invalid_input" };
  const joinCode = await getJoinCode();
  if (!joinCode) return { ok: false, reason: "closed" };

  const since = new Date(Date.now() - BIND_FAILURE_WINDOW_MS);
  const failures = await db.rosterLog.count({ where: { actorEmail: user.email, action: "bind_failed", createdAt: { gte: since } } });
  if (failures >= BIND_FAILURE_LIMIT) return { ok: false, reason: "rate_limited" };

  const fail = async (why: string) => {
    await log(db, user.email, "bind_failed", studentNumber, { why });
    return { ok: false, reason: "mismatch" } as const;
  };
  if (!joinCodesMatch(input.joinCode ?? "", joinCode)) return fail("join_code");
  const entry = await db.rosterEntry.findUnique({ where: { studentNumber }, select: { id: true, name: true, userId: true } });
  if (!entry) return fail("not_on_roster");
  if (!namesMatch(entry.name, name)) return fail("name");
  if (entry.userId) return fail("already_bound");

  const bound = await db.$transaction(async (tx) => {
    // Only claims the entry if it is still free, so two accounts cannot bind the same number.
    const { count } = await tx.rosterEntry.updateMany({ where: { id: entry.id, userId: null }, data: { userId: user.id, boundAt: new Date() } });
    if (count === 1) await log(tx, user.email, "bound", studentNumber);
    return count === 1;
  });
  if (!bound) return fail("already_bound");
  return { ok: true, studentNumber, name: entry.name };
}

// ---------------------------------------------------------------- teacher side

export interface RosterView {
  id: string;
  studentNumber: string;
  name: string;
  boundEmail: string | null;
  boundAt: string | null;
}

export async function listRoster(): Promise<RosterView[]> {
  const entries = await getDb().rosterEntry.findMany({
    orderBy: { studentNumber: "asc" },
    select: { id: true, studentNumber: true, name: true, boundAt: true, user: { select: { email: true } } },
  });
  return entries.map((entry) => ({
    id: entry.id,
    studentNumber: entry.studentNumber,
    name: entry.name,
    boundEmail: entry.user?.email ?? null,
    boundAt: entry.boundAt?.toISOString() ?? null,
  }));
}

export interface ImportSummary {
  created: number;
  updated: number;
  unchanged: number;
}

/** Adds new students and updates names; students missing from the list are kept. */
export async function importRoster(rows: RosterRow[], teacherEmail: string): Promise<ImportSummary> {
  const db = getDb();
  const existing = new Map(
    (await db.rosterEntry.findMany({ where: { studentNumber: { in: rows.map((row) => row.studentNumber) } }, select: { studentNumber: true, name: true } })).map(
      (entry) => [entry.studentNumber, entry.name],
    ),
  );
  const toCreate = rows.filter((row) => !existing.has(row.studentNumber));
  const toUpdate = rows.filter((row) => existing.has(row.studentNumber) && existing.get(row.studentNumber) !== row.name);
  const summary = { created: toCreate.length, updated: toUpdate.length, unchanged: rows.length - toCreate.length - toUpdate.length };
  await db.$transaction([
    db.rosterEntry.createMany({ data: toCreate, skipDuplicates: true }),
    ...toUpdate.map((row) => db.rosterEntry.update({ where: { studentNumber: row.studentNumber }, data: { name: row.name } })),
    log(db, teacherEmail, "imported", null, { ...summary }),
  ]);
  return summary;
}

export type RosterAction = "unbind" | "remove";

/** Unbinding frees the entry so the right student can bind it; removing deletes it from the roster. */
export async function changeRosterEntry(id: string, action: RosterAction, teacherEmail: string): Promise<boolean> {
  const db = getDb();
  const entry = await db.rosterEntry.findUnique({ where: { id }, select: { studentNumber: true, user: { select: { email: true } } } });
  if (!entry) return false;
  const detail = { previousEmail: entry.user?.email ?? null };
  await db.$transaction([
    action === "unbind" ? db.rosterEntry.update({ where: { id }, data: { userId: null, boundAt: null } }) : db.rosterEntry.delete({ where: { id } }),
    log(db, teacherEmail, action === "unbind" ? "unbound" : "removed", entry.studentNumber, detail),
  ]);
  return true;
}
