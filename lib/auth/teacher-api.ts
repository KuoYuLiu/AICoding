import { COURSE_PERMISSIONS, type CoursePermissions } from "@/lib/courses/access";
import { getStaffCourse, type StaffCourse } from "@/lib/courses/repository";
import type { Role } from "@/lib/generated/prisma/enums";
import { canTeach, isStaff } from "./roles";
import { getViewer, type Viewer } from "./viewer";

type Failure = { ok: false; response: Response };
type ViewerCheck = { ok: true; teacher: Viewer } | Failure;

const SIGNED_OUT = (): Failure => ({ ok: false, response: Response.json({ error: "請先登入" }, { status: 401 }) });
const FORBIDDEN = (error: string): Failure => ({ ok: false, response: Response.json({ error }, { status: 403 }) });

async function viewerWith(allowed: (role: Role) => boolean, error: string): Promise<ViewerCheck> {
  const viewer = await getViewer();
  if (!viewer) return SIGNED_OUT();
  if (!allowed(viewer.role)) return FORBIDDEN(error);
  return { ok: true, teacher: viewer };
}

/** For staff API routes (administrators, teachers, assistants): 401 when signed out, 403 for students. */
export function staffFromRequest(): Promise<ViewerCheck> {
  return viewerWith(isStaff, "只有老師或助教可以使用這個功能");
}

/** For routes only teachers use (opening courses, the problem bank): assistants and students get 403. */
export function teacherFromRequest(): Promise<ViewerCheck> {
  return viewerWith(canTeach, "只有老師可以使用這個功能");
}

/** For account management. */
export function adminFromRequest(): Promise<ViewerCheck> {
  return viewerWith((role) => role === "ADMIN", "只有系統管理者可以使用這個功能");
}

const PERMISSION_ERRORS: Record<keyof CoursePermissions, string> = {
  manage: "助教不能修改課程，請找開課老師",
  review: "沒有審核這門課成績的權限",
  publish: "助教不能公佈成績，請找開課老師",
  unlock: "助教不能解鎖考試，請找開課老師",
  export: "沒有匯出這門課成績的權限",
};

/**
 * For routes on one course: 404 when the viewer neither owns nor assists on it (it looks missing),
 * 403 when their access lacks the permission.
 */
export async function courseFromRequest(courseId: string, need: keyof CoursePermissions): Promise<{ ok: true; teacher: Viewer; course: StaffCourse } | Failure> {
  const check = await staffFromRequest();
  if (!check.ok) return check;
  const course = await getStaffCourse(courseId, check.teacher);
  if (!course) return { ok: false, response: Response.json({ error: "找不到這門課" }, { status: 404 }) };
  if (!COURSE_PERMISSIONS[course.access][need]) return FORBIDDEN(PERMISSION_ERRORS[need]);
  return { ok: true, teacher: check.teacher, course };
}

export { PERMISSION_ERRORS };
