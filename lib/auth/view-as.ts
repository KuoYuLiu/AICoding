import type { Role } from "@/lib/generated/prisma/enums";
import { isRole } from "./roles";

/** An administrator can look at the site as a teacher, an assistant or a student. */
export const VIEW_AS_COOKIE = "aicoding-view-as";

export const VIEW_AS_ROLES = ["TEACHER", "TA", "STUDENT"] as const satisfies readonly Role[];

export type ViewAsRole = (typeof VIEW_AS_ROLES)[number];

export function isViewAsRole(value: unknown): value is ViewAsRole {
  return isRole(value) && (VIEW_AS_ROLES as readonly string[]).includes(value);
}

/**
 * The role the site acts on. Only administrators can switch, and only downwards: every page and API then
 * checks the switched role, so what the administrator sees is what that role can really do.
 */
export function effectiveRole(actual: Role, cookie: string | undefined): { role: Role; viewingAs: ViewAsRole | null } {
  if (actual === "ADMIN" && isViewAsRole(cookie)) return { role: cookie, viewingAs: cookie };
  return { role: actual, viewingAs: null };
}

/** Where each role starts. */
export function homeFor(role: Role): string {
  return role === "STUDENT" ? "/" : role === "TA" ? "/teacher" : "/teacher/courses";
}
