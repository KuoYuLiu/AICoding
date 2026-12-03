import { getDb } from "@/lib/db";
import type { Role } from "@/lib/generated/prisma/enums";
import { logAccount } from "./log";

export interface CourseStaffView {
  userId: string;
  email: string;
  name: string | null;
  role: Role;
}

/** The course's assistants, in the order they were added. */
export async function listCourseStaff(courseId: string): Promise<CourseStaffView[]> {
  const rows = await getDb().courseStaff.findMany({
    where: { courseId },
    orderBy: { createdAt: "asc" },
    select: { user: { select: { id: true, email: true, name: true, role: true } } },
  });
  return rows.map(({ user }) => ({ userId: user.id, email: user.email, name: user.name, role: user.role }));
}

/** Assistant accounts a teacher can pick from. */
export async function listAssistantAccounts(): Promise<{ email: string; name: string | null }[]> {
  return getDb().user.findMany({ where: { role: "TA" }, orderBy: { email: "asc" }, select: { email: true, name: true } });
}

export type AddStaffOutcome = "ok" | "no_account" | "owner" | "already";

/** Adds a staff account (usually an assistant) to the course by email. Students cannot be added. */
export async function addCourseStaff(courseId: string, email: string, actor: { email: string }): Promise<AddStaffOutcome> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { email: email.trim().toLowerCase() }, select: { id: true, email: true, role: true } });
    if (!user || user.role === "STUDENT") return "no_account";
    const course = await tx.course.findUnique({ where: { id: courseId }, select: { ownerId: true } });
    if (course?.ownerId === user.id) return "owner";
    const existing = await tx.courseStaff.findUnique({ where: { courseId_userId: { courseId, userId: user.id } }, select: { userId: true } });
    if (existing) return "already";
    await tx.courseStaff.create({ data: { courseId, userId: user.id } });
    await logAccount(tx, { actorEmail: actor.email, targetEmail: user.email, action: "ta_added", detail: { courseId } });
    return "ok";
  });
}

export async function removeCourseStaff(courseId: string, userId: string, actor: { email: string }): Promise<boolean> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const row = await tx.courseStaff.findUnique({ where: { courseId_userId: { courseId, userId } }, select: { user: { select: { email: true } } } });
    if (!row) return false;
    await tx.courseStaff.delete({ where: { courseId_userId: { courseId, userId } } });
    await logAccount(tx, { actorEmail: actor.email, targetEmail: row.user.email, action: "ta_removed", detail: { courseId } });
    return true;
  });
}
