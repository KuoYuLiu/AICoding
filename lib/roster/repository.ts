import { randomInt } from "node:crypto";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { cleanName, isStudentNumber, namesMatch, normalizeStudentNumber, type RosterRow } from "./parse";

/** Failed binding attempts allowed per account in the window before it has to wait. */
export const BIND_FAILURE_LIMIT = 5;
export const BIND_FAILURE_WINDOW_MS = 15 * 60 * 1000;

type Client = Prisma.TransactionClient | ReturnType<typeof getDb>;

export function logRoster(db: Client, entry: { actorEmail: string; action: string; courseId: string | null; studentNumber?: string | null; detail?: Prisma.InputJsonValue }) {
  return db.rosterLog.create({
    data: { actorEmail: entry.actorEmail, action: entry.action, courseId: entry.courseId, studentNumber: entry.studentNumber ?? null, detailJson: entry.detail },
  });
}

// ---------------------------------------------------------------- join codes

const JOIN_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** 6 characters without look-alikes (0/O, 1/I/L). */
export function generateJoinCode(pick: (max: number) => number = randomInt): string {
  return Array.from({ length: 6 }, () => JOIN_CODE_ALPHABET[pick(JOIN_CODE_ALPHABET.length)]).join("");
}

/** How a typed code is compared: width-folded, no spaces, upper case. */
export function normalizeJoinCode(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, "").toUpperCase();
}

// ---------------------------------------------------------------- student side

export interface Membership {
  courseId: string;
  courseName: string;
  term: string | null;
  studentNumber: string;
  name: string;
}

/** The courses a student has joined, oldest first. */
export async function listMemberships(userId: string): Promise<Membership[]> {
  const entries = await getDb().rosterEntry.findMany({
    where: { userId },
    orderBy: { boundAt: "asc" },
    select: { studentNumber: true, name: true, course: { select: { id: true, name: true, term: true } } },
  });
  return entries.map((entry) => ({ courseId: entry.course.id, courseName: entry.course.name, term: entry.course.term, studentNumber: entry.studentNumber, name: entry.name }));
}

/** Teachers never bind; a student must join at least one course before opening a problem. */
export async function needsBinding(user: { id: string; role: string }): Promise<boolean> {
  if (user.role === "TEACHER") return false;
  return (await getDb().rosterEntry.count({ where: { userId: user.id } })) === 0;
}

export interface BindInput {
  joinCode: string;
  studentNumber: string;
  name: string;
}

export type BindOutcome = { ok: true; membership: Membership } | { ok: false; reason: "mismatch" | "rate_limited" | "invalid_input" };

/**
 * Joins the course whose join code the student typed, binding the signed-in Google account to one
 * roster entry there. The student number and name must match an entry nobody has bound yet. Every
 * failure looks the same to the student, so neither codes nor rosters can be probed, and failures
 * are counted per account.
 */
export async function bindStudent(user: { id: string; email: string }, input: BindInput): Promise<BindOutcome> {
  const db = getDb();
  const joinCode = normalizeJoinCode(input.joinCode);
  const studentNumber = normalizeStudentNumber(input.studentNumber);
  const name = cleanName(input.name);
  if (!joinCode || !isStudentNumber(studentNumber) || !name) return { ok: false, reason: "invalid_input" };

  const since = new Date(Date.now() - BIND_FAILURE_WINDOW_MS);
  const failures = await db.rosterLog.count({ where: { actorEmail: user.email, action: "bind_failed", createdAt: { gte: since } } });
  if (failures >= BIND_FAILURE_LIMIT) return { ok: false, reason: "rate_limited" };

  const fail = async (why: string, courseId: string | null) => {
    await logRoster(db, { actorEmail: user.email, action: "bind_failed", courseId, studentNumber, detail: { why } });
    return { ok: false, reason: "mismatch" } as const;
  };
  const course = await db.course.findUnique({ where: { joinCode }, select: { id: true, name: true, term: true } });
  if (!course) return fail("join_code", null);
  const membership = (entry: { studentNumber: string; name: string }): Membership => ({ courseId: course.id, courseName: course.name, term: course.term, ...entry });

  const existing = await db.rosterEntry.findUnique({ where: { courseId_userId: { courseId: course.id, userId: user.id } }, select: { studentNumber: true, name: true } });
  if (existing) return { ok: true, membership: membership(existing) };

  const entry = await db.rosterEntry.findUnique({ where: { courseId_studentNumber: { courseId: course.id, studentNumber } }, select: { id: true, name: true, userId: true } });
  if (!entry) return fail("not_on_roster", course.id);
  if (!namesMatch(entry.name, name)) return fail("name", course.id);
  if (entry.userId) return fail("already_bound", course.id);

  const bound = await db.$transaction(async (tx) => {
    // Only claims the entry if it is still free, so two accounts cannot bind the same number.
    const { count } = await tx.rosterEntry.updateMany({ where: { id: entry.id, userId: null }, data: { userId: user.id, boundAt: new Date() } });
    if (count === 1) await logRoster(tx, { actorEmail: user.email, action: "bound", courseId: course.id, studentNumber });
    return count === 1;
  });
  if (!bound) return fail("already_bound", course.id);
  return { ok: true, membership: membership({ studentNumber, name: entry.name }) };
}

// ---------------------------------------------------------------- teacher side (callers check course ownership)

export interface RosterView {
  id: string;
  studentNumber: string;
  name: string;
  boundEmail: string | null;
  boundAt: string | null;
}

export async function listRoster(courseId: string): Promise<RosterView[]> {
  const entries = await getDb().rosterEntry.findMany({
    where: { courseId },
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
export async function importRoster(courseId: string, rows: RosterRow[], teacherEmail: string): Promise<ImportSummary> {
  const db = getDb();
  const existing = new Map(
    (
      await db.rosterEntry.findMany({ where: { courseId, studentNumber: { in: rows.map((row) => row.studentNumber) } }, select: { studentNumber: true, name: true } })
    ).map((entry) => [entry.studentNumber, entry.name]),
  );
  const toCreate = rows.filter((row) => !existing.has(row.studentNumber));
  const toUpdate = rows.filter((row) => existing.has(row.studentNumber) && existing.get(row.studentNumber) !== row.name);
  const summary = { created: toCreate.length, updated: toUpdate.length, unchanged: rows.length - toCreate.length - toUpdate.length };
  await db.$transaction([
    db.rosterEntry.createMany({ data: toCreate.map((row) => ({ ...row, courseId })), skipDuplicates: true }),
    ...toUpdate.map((row) => db.rosterEntry.update({ where: { courseId_studentNumber: { courseId, studentNumber: row.studentNumber } }, data: { name: row.name } })),
    logRoster(db, { actorEmail: teacherEmail, action: "imported", courseId, detail: { ...summary } }),
  ]);
  return summary;
}

export type RosterAction = "unbind" | "remove";

/** Unbinding frees the entry so the right student can bind it; removing deletes it from the roster. */
export async function changeRosterEntry(courseId: string, id: string, action: RosterAction, teacherEmail: string): Promise<boolean> {
  const db = getDb();
  const entry = await db.rosterEntry.findFirst({ where: { id, courseId }, select: { studentNumber: true, user: { select: { email: true } } } });
  if (!entry) return false;
  await db.$transaction([
    action === "unbind" ? db.rosterEntry.update({ where: { id }, data: { userId: null, boundAt: null } }) : db.rosterEntry.delete({ where: { id } }),
    logRoster(db, {
      actorEmail: teacherEmail,
      action: action === "unbind" ? "unbound" : "removed",
      courseId,
      studentNumber: entry.studentNumber,
      detail: { previousEmail: entry.user?.email ?? null },
    }),
  ]);
  return true;
}
