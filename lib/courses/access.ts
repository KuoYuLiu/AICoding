import type { Prisma } from "@/lib/generated/prisma/client";
import type { Role } from "@/lib/generated/prisma/enums";

/** How a staff member relates to a course: the teacher who opened it, or an assistant on it. */
export type CourseAccess = "OWNER" | "TA";

export interface CoursePermissions {
  /** Change the course: settings and prompts, roster, join code, assignments, materials, assistants. */
  manage: boolean;
  /** Review grades: open attempts, edit scores, ask the AI again, confirm. */
  review: boolean;
  /** Publish grades to students. */
  publish: boolean;
  /** Reopen an exam attempt that was locked. */
  unlock: boolean;
  /** Download the grade CSV. */
  export: boolean;
}

/**
 * Stage 0 defaults: an assistant helps with grading in the courses they were added to — they see the
 * course, review and confirm grades and export them — but publishing, unlocking exams and changing the
 * course stay with the teacher.
 */
export const COURSE_PERMISSIONS: Record<CourseAccess, CoursePermissions> = {
  OWNER: { manage: true, review: true, publish: true, unlock: true, export: true },
  TA: { manage: false, review: true, publish: false, unlock: false, export: true },
};

/** Courses a staff member can open: every course for an administrator, otherwise their own and the ones they assist on. */
export function courseScope(viewer: { id: string; role: Role }): Prisma.CourseWhereInput {
  if (viewer.role === "ADMIN") return {};
  return { OR: [{ ownerId: viewer.id }, { staff: { some: { userId: viewer.id } } }] };
}

/**
 * The viewer's access to a course in their scope. Administrators manage every course. Someone viewing
 * as (or being) an assistant gets assistant access even on a course they own, so an administrator sees
 * exactly what an assistant can do.
 */
export function accessFor(viewer: { id: string; role: Role }, ownerId: string): CourseAccess {
  if (viewer.role === "ADMIN") return "OWNER";
  if (viewer.role === "TA") return "TA";
  return ownerId === viewer.id ? "OWNER" : "TA";
}
