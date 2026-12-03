import type { Role } from "@/lib/generated/prisma/enums";

export const ROLES = ["ADMIN", "TEACHER", "TA", "STUDENT"] as const satisfies readonly Role[];

export const ROLE_LABELS: Record<Role, string> = { ADMIN: "系統管理者", TEACHER: "教師", TA: "助教", STUDENT: "學生" };

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Staff use the teacher pages: administrators, teachers and teaching assistants. */
export function isStaff(role: Role): boolean {
  return role !== "STUDENT";
}

/** Administrators and teachers open courses, write problems and see usage; assistants do not. */
export function canTeach(role: Role): boolean {
  return role === "ADMIN" || role === "TEACHER";
}

/** Parses a comma-separated email list ("a@x.com, b@y.com") into a lowercase set. */
export function parseEmailList(value: string | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email !== ""),
  );
}

export interface BootstrapLists {
  /** ADMIN_EMAILS: always administrators, so the platform can never lock everyone out. */
  adminEmails: Set<string>;
  /** TEACHER_EMAILS (stage 0, before accounts lived in the database). */
  teacherEmails: Set<string>;
}

export function bootstrapListsFromEnv(env: Record<string, string | undefined> = process.env): BootstrapLists {
  return { adminEmails: parseEmailList(env.ADMIN_EMAILS), teacherEmails: parseEmailList(env.TEACHER_EMAILS) };
}

/**
 * Roles live in the database and are managed on the accounts page. The environment only lifts accounts:
 * ADMIN_EMAILS are always administrators; TEACHER_EMAILS become the first administrator while there is
 * none yet (the path from stage 0), and otherwise turn a student account into a teacher. A role the
 * administrator gave (teacher or assistant) is never lowered by the environment.
 */
export async function bootstrapRole(email: string, current: Role, lists: BootstrapLists, hasAdmin: () => Promise<boolean>): Promise<Role> {
  const normalized = email.trim().toLowerCase();
  if (lists.adminEmails.has(normalized)) return "ADMIN";
  if (current === "ADMIN" || !lists.teacherEmails.has(normalized)) return current;
  if (!(await hasAdmin())) return "ADMIN";
  return current === "STUDENT" ? "TEACHER" : current;
}
