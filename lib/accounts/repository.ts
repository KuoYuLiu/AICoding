import { getDb } from "@/lib/db";
import { bootstrapListsFromEnv } from "@/lib/auth/roles";
import type { Role } from "@/lib/generated/prisma/enums";
import { logAccount } from "./log";
import type { AccountRow } from "./parse";

export interface AccountView {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  lastSignInAt: string | null;
  ownedCourses: number;
  assistingCourses: number;
  /** Listed in ADMIN_EMAILS: always an administrator, so the role cannot be changed here. */
  fixedByEnv: boolean;
}

/** Every administrator, teacher and assistant, administrators first. */
export async function listAccounts(): Promise<AccountView[]> {
  const { adminEmails } = bootstrapListsFromEnv();
  const users = await getDb().user.findMany({
    where: { role: { not: "STUDENT" } },
    orderBy: [{ role: "asc" }, { email: "asc" }],
    select: { id: true, email: true, name: true, role: true, lastSignInAt: true, _count: { select: { ownedCourses: true, staffOf: true } } },
  });
  return users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    lastSignInAt: user.lastSignInAt?.toISOString() ?? null,
    ownedCourses: user._count.ownedCourses,
    assistingCourses: user._count.staffOf,
    fixedByEnv: adminEmails.has(user.email),
  }));
}

export interface ImportResult {
  created: number;
  updated: number;
  unchanged: number;
  /** Rows left as they were, with the reason. */
  skipped: { email: string; reason: string }[];
}

type Actor = { id: string; email: string };

/**
 * Adds or updates staff accounts. Accounts that never signed in are created now and pick up their
 * Google sign-in later by email. The administrator's own role and ADMIN_EMAILS accounts are left alone,
 * so at least one administrator always remains.
 */
export async function importAccounts(rows: AccountRow[], actor: Actor): Promise<ImportResult> {
  const { adminEmails } = bootstrapListsFromEnv();
  const db = getDb();
  return db.$transaction(async (tx) => {
    const existing = new Map(
      (await tx.user.findMany({ where: { email: { in: rows.map((row) => row.email) } }, select: { id: true, email: true, name: true, role: true } })).map((user) => [user.email, user]),
    );
    const result: ImportResult = { created: 0, updated: 0, unchanged: 0, skipped: [] };
    for (const row of rows) {
      const user = existing.get(row.email);
      if (!user) {
        await tx.user.create({ data: { email: row.email, name: row.name, role: row.role } });
        await logAccount(tx, { actorEmail: actor.email, targetEmail: row.email, action: "imported", detail: { role: row.role } });
        result.created += 1;
        continue;
      }
      let role: Role = row.role;
      if (role !== user.role && (user.id === actor.id || adminEmails.has(user.email))) {
        result.skipped.push({ email: row.email, reason: user.id === actor.id ? "不能變更自己的角色" : "由 ADMIN_EMAILS 指定為系統管理者" });
        role = user.role;
      }
      const name = row.name ?? user.name;
      if (role === user.role && name === user.name) {
        result.unchanged += 1;
        continue;
      }
      await tx.user.update({ where: { id: user.id }, data: { role, name } });
      await logAccount(tx, { actorEmail: actor.email, targetEmail: user.email, action: role === user.role ? "imported" : "role_changed", detail: { from: user.role, to: role } });
      result.updated += 1;
    }
    return result;
  });
}

export type RoleChange = "ok" | "not_found" | "self" | "fixed_by_env";

/** Sets one account's role; STUDENT removes the staff role (and any assistant assignments). */
export async function changeRole(userId: string, role: Role, actor: Actor): Promise<RoleChange> {
  if (userId === actor.id) return "self";
  const db = getDb();
  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { email: true, role: true } });
    if (!user) return "not_found";
    if (bootstrapListsFromEnv().adminEmails.has(user.email)) return "fixed_by_env";
    if (user.role === role) return "ok";
    await tx.user.update({ where: { id: userId }, data: { role } });
    if (role === "STUDENT") await tx.courseStaff.deleteMany({ where: { userId } });
    await logAccount(tx, { actorEmail: actor.email, targetEmail: user.email, action: "role_changed", detail: { from: user.role, to: role } });
    return "ok";
  });
}
