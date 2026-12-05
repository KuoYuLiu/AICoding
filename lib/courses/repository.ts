import { getDb } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { parseCoursePrompt } from "@/lib/ai/course-prompts";
import { listLanguages } from "@/lib/languages";
import { generateJoinCode, logRoster } from "@/lib/roster/repository";
import type { Role } from "@/lib/generated/prisma/enums";
import { accessFor, courseScope, type CourseAccess } from "./access";

export interface CourseInput {
  name: string;
  term: string | null;
  languageId: string;
  /** null: the default prompt in prompts/assistant.md. */
  assistantPrompt: string | null;
  /** null: the default prompt in prompts/grader.md. */
  graderPrompt: string | null;
  /** Self-study mode (homework only). */
  selfStudy: boolean;
}

/** Validates the course form; returns the cleaned values or an error to show the teacher. */
export function parseCourseInput(body: unknown): { ok: true; value: CourseInput } | { ok: false; error: string } {
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.normalize("NFKC").replace(/\s+/g, " ").trim() : "";
  const term = typeof raw.term === "string" ? raw.term.normalize("NFKC").trim() : "";
  const languageId = typeof raw.languageId === "string" ? raw.languageId : "";
  if (!name) return { ok: false, error: "請填寫課程名稱" };
  if (name.length > 80) return { ok: false, error: "課程名稱最多 80 個字" };
  if (term.length > 20) return { ok: false, error: "學期最多 20 個字" };
  if (!listLanguages().some((language) => language.id === languageId)) return { ok: false, error: "請選擇程式語言" };
  const assistantPrompt = parseCoursePrompt(raw.assistantPrompt, "assistant", languageId);
  if (!assistantPrompt.ok) return assistantPrompt;
  const graderPrompt = parseCoursePrompt(raw.graderPrompt, "grader", languageId);
  if (!graderPrompt.ok) return graderPrompt;
  const selfStudy = raw.selfStudy === true;
  return { ok: true, value: { name, term: term || null, languageId, assistantPrompt: assistantPrompt.value, graderPrompt: graderPrompt.value, selfStudy } };
}

/** What the course log keeps: the details, and only whether each prompt is the course's own. */
function logDetail(input: CourseInput) {
  return {
    name: input.name,
    term: input.term,
    languageId: input.languageId,
    assistantPrompt: input.assistantPrompt === null ? "default" : "custom",
    graderPrompt: input.graderPrompt === null ? "default" : "custom",
    selfStudy: input.selfStudy,
  };
}

export interface CourseSummary {
  id: string;
  name: string;
  term: string | null;
  languageId: string;
  joinCode: string | null;
  assistantPrompt: string | null;
  graderPrompt: string | null;
  selfStudy: boolean;
  students: number;
  bound: number;
}

export interface StaffCourse extends CourseSummary {
  access: CourseAccess;
  ownerId: string;
  ownerName: string;
}

const summarySelect = {
  id: true,
  name: true,
  term: true,
  languageId: true,
  joinCode: true,
  assistantPrompt: true,
  graderPrompt: true,
  selfStudy: true,
  ownerId: true,
  owner: { select: { name: true, email: true } },
  _count: { select: { roster: true } },
  roster: { where: { userId: { not: null } }, select: { id: true } },
} as const;

function toSummary(course: Prisma.CourseGetPayload<{ select: typeof summarySelect }>): CourseSummary {
  return {
    id: course.id,
    name: course.name,
    term: course.term,
    languageId: course.languageId,
    joinCode: course.joinCode,
    assistantPrompt: course.assistantPrompt,
    graderPrompt: course.graderPrompt,
    selfStudy: course.selfStudy,
    students: course._count.roster,
    bound: course.roster.length,
  };
}

type Viewer = { id: string; role: Role };

function toStaffCourse(course: Prisma.CourseGetPayload<{ select: typeof summarySelect }>, viewer: Viewer): StaffCourse {
  return { ...toSummary(course), access: accessFor(viewer, course.ownerId), ownerId: course.ownerId, ownerName: course.owner.name ?? course.owner.email };
}

/** The courses a staff member owns or assists on (every course for an administrator), newest first. */
export async function listStaffCourses(viewer: Viewer): Promise<StaffCourse[]> {
  const courses = await getDb().course.findMany({ where: courseScope(viewer), orderBy: { createdAt: "desc" }, select: summarySelect });
  return courses.map((course) => toStaffCourse(course, viewer));
}

/** The course with the viewer's access; a course they neither own nor assist on looks missing. */
export async function getStaffCourse(courseId: string, viewer: Viewer): Promise<StaffCourse | null> {
  const course = await getDb().course.findFirst({ where: { AND: [{ id: courseId }, courseScope(viewer)] }, select: summarySelect });
  return course ? toStaffCourse(course, viewer) : null;
}

export async function createCourse(owner: { id: string; email: string }, input: CourseInput): Promise<string> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const course = await tx.course.create({ data: { ...input, ownerId: owner.id }, select: { id: true } });
    await logRoster(tx, { actorEmail: owner.email, action: "course_created", courseId: course.id, detail: logDetail(input) });
    return course.id;
  });
}

export async function updateCourse(courseId: string, owner: { id: string; email: string }, input: CourseInput): Promise<boolean> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const { count } = await tx.course.updateMany({ where: { id: courseId, ownerId: owner.id }, data: input });
    if (count === 1) await logRoster(tx, { actorEmail: owner.email, action: "course_updated", courseId, detail: logDetail(input) });
    return count === 1;
  });
}

/**
 * Sets a fresh join code (retrying the rare collision with another course's code) or clears it.
 * The log records the change, never the code.
 */
export async function setJoinCode(courseId: string, owner: { id: string; email: string }, mode: "generate" | "clear", generate = generateJoinCode): Promise<{ ok: true; joinCode: string | null } | { ok: false }> {
  const db = getDb();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const joinCode = mode === "clear" ? null : generate();
    try {
      const changed = await db.$transaction(async (tx) => {
        const { count } = await tx.course.updateMany({ where: { id: courseId, ownerId: owner.id }, data: { joinCode } });
        if (count === 1) await logRoster(tx, { actorEmail: owner.email, action: joinCode ? "join_code_set" : "join_code_cleared", courseId });
        return count === 1;
      });
      return changed ? { ok: true, joinCode } : { ok: false };
    } catch (error) {
      const collision = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!collision) throw error;
    }
  }
  throw new Error("Could not generate a unique join code");
}
