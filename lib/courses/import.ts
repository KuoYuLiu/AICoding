import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Role } from "@/lib/generated/prisma/enums";
import { logAccount } from "@/lib/accounts/log";
import { getLanguage } from "@/lib/languages";
import { generateJoinCode, logRoster } from "@/lib/roster/repository";
import type { CourseImportRow } from "./import-parse";

/**
 * Administrators create many courses at once. A teacher or assistant without an account gets one now
 * (they pick it up with their Google sign-in, like an imported account); a student account listed as
 * teacher or assistant is raised to that role; nobody's role is ever lowered. A course that already
 * exists (same name, term and teacher) is left alone, so importing the same file twice is harmless.
 */

const RANK: Record<Role, number> = { STUDENT: 0, TA: 1, TEACHER: 2, ADMIN: 3 };

/** What happens to one account: created, raised to a role, or used as it is. */
export type AccountChange = { kind: "new"; role: Role } | { kind: "raise"; from: Role; to: Role } | { kind: "same"; role: Role };

export interface ImportPerson {
  email: string;
  name: string | null;
  change: AccountChange;
}

export interface CourseImportPlanRow {
  line: number;
  name: string;
  term: string | null;
  languageId: string;
  languageName: string;
  selfStudy: boolean;
  teacher: ImportPerson;
  assistants: ImportPerson[];
  /** exists: the teacher already has this course, so the row is skipped. */
  status: "create" | "exists";
}

export interface CourseImportPlan {
  rows: CourseImportPlanRow[];
  courses: number;
  skipped: number;
  newAccounts: number;
  raisedAccounts: number;
}

type Client = Prisma.TransactionClient | ReturnType<typeof getDb>;
type ExistingUser = { id: string; email: string; name: string | null; role: Role };

async function loadPlan(db: Client, rows: CourseImportRow[]): Promise<{ plan: CourseImportPlan; users: Map<string, ExistingUser>; target: Map<string, { role: Role; name: string | null }> }> {
  const emails = [...new Set(rows.flatMap((row) => [row.teacherEmail, ...row.assistantEmails]))];
  const users = new Map((await db.user.findMany({ where: { email: { in: emails } }, select: { id: true, email: true, name: true, role: true } })).map((user) => [user.email, user]));

  // The role each email needs across the whole file: teaching anywhere wins over assisting.
  const target = new Map<string, { role: Role; name: string | null }>();
  const need = (email: string, role: Role, name: string | null) => {
    const current = target.get(email);
    const existing = users.get(email)?.role ?? "STUDENT";
    const best = [role, current?.role ?? "STUDENT", existing].reduce((a, b) => (RANK[b] > RANK[a] ? b : a));
    target.set(email, { role: best, name: current?.name ?? name });
  };
  for (const row of rows) {
    need(row.teacherEmail, "TEACHER", row.teacherName);
    for (const email of row.assistantEmails) need(email, "TA", null);
  }

  const ownerIds = rows.map((row) => users.get(row.teacherEmail)?.id).filter((id): id is string => Boolean(id));
  const existingCourses = ownerIds.length
    ? await db.course.findMany({ where: { ownerId: { in: ownerIds }, name: { in: rows.map((row) => row.name) } }, select: { name: true, term: true, ownerId: true } })
    : [];
  const exists = (row: CourseImportRow) => {
    const ownerId = users.get(row.teacherEmail)?.id;
    return existingCourses.some((course) => course.ownerId === ownerId && course.name.toLowerCase() === row.name.toLowerCase() && (course.term ?? "").toLowerCase() === (row.term ?? "").toLowerCase());
  };

  const person = (email: string): ImportPerson => {
    const user = users.get(email);
    const wanted = target.get(email)!;
    const change: AccountChange = !user ? { kind: "new", role: wanted.role } : wanted.role !== user.role ? { kind: "raise", from: user.role, to: wanted.role } : { kind: "same", role: user.role };
    return { email, name: user?.name ?? wanted.name, change };
  };

  const planRows = rows.map<CourseImportPlanRow>((row) => ({
    line: row.line,
    name: row.name,
    term: row.term,
    languageId: row.languageId,
    languageName: getLanguage(row.languageId).name,
    selfStudy: row.selfStudy,
    teacher: { ...person(row.teacherEmail), name: users.get(row.teacherEmail)?.name ?? row.teacherName },
    assistants: row.assistantEmails.map(person),
    status: exists(row) ? "exists" : "create",
  }));
  const created = planRows.filter((row) => row.status === "create");
  const touched = new Set(created.flatMap((row) => [row.teacher.email, ...row.assistants.map((assistant) => assistant.email)]));
  const changes = [...touched].map((email) => person(email).change);
  return {
    plan: {
      rows: planRows,
      courses: created.length,
      skipped: planRows.length - created.length,
      newAccounts: changes.filter((change) => change.kind === "new").length,
      raisedAccounts: changes.filter((change) => change.kind === "raise").length,
    },
    users,
    target,
  };
}

/** What an import would do, without changing anything. */
export async function previewCourseImport(rows: CourseImportRow[]): Promise<CourseImportPlan> {
  return (await loadPlan(getDb(), rows)).plan;
}

export interface CourseImportResult extends CourseImportPlan {
  created: { line: number; id: string; name: string; joinCode: string }[];
}

/** Unused join codes, one per course: regenerates the rare clash with another course or each other. */
async function freshJoinCodes(db: Client, count: number, generate: () => string): Promise<string[]> {
  const codes = new Set<string>();
  for (let round = 0; round < 10 && codes.size < count; round += 1) {
    const candidates = Array.from({ length: count - codes.size }, generate).filter((code) => !codes.has(code));
    const taken = new Set((await db.course.findMany({ where: { joinCode: { in: candidates } }, select: { joinCode: true } })).map((course) => course.joinCode));
    for (const code of candidates) if (!taken.has(code) && codes.size < count) codes.add(code);
  }
  if (codes.size < count) throw new Error("Could not generate unique join codes");
  return [...codes];
}

/**
 * Creates the courses in one transaction: accounts first, then each course with a join code
 * (students can join right away) and its assistants. Every step is logged like the single-course pages.
 */
export async function applyCourseImport(rows: CourseImportRow[], actor: { id: string; email: string }, generate: () => string = generateJoinCode): Promise<CourseImportResult> {
  return getDb().$transaction(
    async (tx) => {
      const { plan, users, target } = await loadPlan(tx, rows);
      const toCreate = plan.rows.filter((row) => row.status === "create");
      const ids = new Map<string, string>([...users].map(([email, user]) => [email, user.id]));

      const touched = new Set(toCreate.flatMap((row) => [row.teacher.email, ...row.assistants.map((assistant) => assistant.email)]));
      for (const email of touched) {
        const wanted = target.get(email)!;
        const user = users.get(email);
        if (!user) {
          const created = await tx.user.create({ data: { email, name: wanted.name, role: wanted.role }, select: { id: true } });
          ids.set(email, created.id);
          await logAccount(tx, { actorEmail: actor.email, targetEmail: email, action: "imported", detail: { role: wanted.role, via: "course_import" } });
        } else if (wanted.role !== user.role) {
          await tx.user.update({ where: { id: user.id }, data: { role: wanted.role, name: user.name ?? wanted.name } });
          await logAccount(tx, { actorEmail: actor.email, targetEmail: email, action: "role_changed", detail: { from: user.role, to: wanted.role, via: "course_import" } });
        }
      }

      const codes = await freshJoinCodes(tx, toCreate.length, generate);
      const created: CourseImportResult["created"] = [];
      for (const [index, row] of toCreate.entries()) {
        const joinCode = codes[index];
        const course = await tx.course.create({
          data: { name: row.name, term: row.term, languageId: row.languageId, selfStudy: row.selfStudy, assistantPrompt: null, graderPrompt: null, joinCode, ownerId: ids.get(row.teacher.email)! },
          select: { id: true },
        });
        await logRoster(tx, {
          actorEmail: actor.email,
          action: "course_created",
          courseId: course.id,
          detail: { name: row.name, term: row.term, languageId: row.languageId, assistantPrompt: "default", graderPrompt: "default", selfStudy: row.selfStudy, via: "course_import", owner: row.teacher.email },
        });
        await logRoster(tx, { actorEmail: actor.email, action: "join_code_set", courseId: course.id });
        for (const assistant of row.assistants) {
          await tx.courseStaff.create({ data: { courseId: course.id, userId: ids.get(assistant.email)! } });
          await logAccount(tx, { actorEmail: actor.email, targetEmail: assistant.email, action: "ta_added", detail: { courseId: course.id } });
        }
        created.push({ line: row.line, id: course.id, name: row.name, joinCode });
      }
      return { ...plan, created };
    },
    { timeout: 60_000 },
  );
}
