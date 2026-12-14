import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
  course: { findMany: vi.fn(), create: vi.fn() },
  courseStaff: { create: vi.fn() },
  accountLog: { create: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { applyCourseImport, previewCourseImport } from "./import";
import type { CourseImportRow } from "./import-parse";

const row = (overrides: Partial<CourseImportRow>): CourseImportRow => ({
  line: 2,
  name: "程設甲",
  term: "115-1",
  languageId: "python-3",
  teacherEmail: "wang@gmail.com",
  teacherName: "王老師",
  assistantEmails: [],
  selfStudy: false,
  ...overrides,
});

const ROWS = [
  row({ line: 2, assistantEmails: ["ta@gmail.com", "stu@gmail.com"] }),
  row({ line: 3, name: "程設乙", teacherEmail: "lin@gmail.com", teacherName: "林老師", assistantEmails: ["stu@gmail.com"], selfStudy: true }),
  row({ line: 4, name: "舊課", teacherEmail: "lin@gmail.com" }),
  // Assists in one course, teaches another: teaching wins.
  row({ line: 5, name: "資結", languageId: "cpp-gpp", teacherEmail: "ta@gmail.com", teacherName: null }),
];

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (client: typeof db) => unknown) => fn(db));
  db.user.findMany.mockResolvedValue([
    { id: "u-lin", email: "lin@gmail.com", name: "林美華", role: "TEACHER" },
    { id: "u-ta", email: "ta@gmail.com", name: "陳助教", role: "TA" },
    { id: "u-stu", email: "stu@gmail.com", name: null, role: "STUDENT" },
  ]);
  db.course.findMany.mockImplementation(async ({ where }: { where: { joinCode?: unknown } }) =>
    where.joinCode ? [{ joinCode: "TAKEN1" }] : [{ name: "舊課", term: "115-1", ownerId: "u-lin" }],
  );
  db.user.create.mockImplementation(async ({ data }: { data: { email: string } }) => ({ id: `new-${data.email}` }));
  db.course.create.mockImplementation(async ({ data }: { data: { name: string } }) => ({ id: `c-${data.name}` }));
});

describe("previewCourseImport", () => {
  it("shows new accounts, raised roles and courses that already exist", async () => {
    const plan = await previewCourseImport(ROWS);
    expect(plan).toMatchObject({ courses: 3, skipped: 1, newAccounts: 1, raisedAccounts: 2 });
    expect(plan.rows.map((r) => r.status)).toEqual(["create", "create", "exists", "create"]);
    expect(plan.rows[0].teacher).toEqual({ email: "wang@gmail.com", name: "王老師", change: { kind: "new", role: "TEACHER" } });
    expect(plan.rows[0].assistants).toEqual([
      { email: "ta@gmail.com", name: "陳助教", change: { kind: "raise", from: "TA", to: "TEACHER" } },
      { email: "stu@gmail.com", name: null, change: { kind: "raise", from: "STUDENT", to: "TA" } },
    ]);
    expect(plan.rows[1].teacher).toEqual({ email: "lin@gmail.com", name: "林美華", change: { kind: "same", role: "TEACHER" } });
    expect(plan.rows[3].languageName).toBe("C++");
    expect(db.user.create).not.toHaveBeenCalled();
    expect(db.course.create).not.toHaveBeenCalled();
  });
});

describe("applyCourseImport", () => {
  it("creates accounts, courses with fresh join codes and assistants, and logs each step", async () => {
    const codes = ["TAKEN1", "AAAAAA", "AAAAAA", "BBBBBB", "CCCCCC"];
    const result = await applyCourseImport(ROWS, { id: "admin", email: "admin@gmail.com" }, () => codes.shift()!);

    expect(db.user.create).toHaveBeenCalledTimes(1);
    expect(db.user.create).toHaveBeenCalledWith({ data: { email: "wang@gmail.com", name: "王老師", role: "TEACHER" }, select: { id: true } });
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "u-ta" }, data: { role: "TEACHER", name: "陳助教" } });
    expect(db.user.update).toHaveBeenCalledWith({ where: { id: "u-stu" }, data: { role: "TA", name: null } });
    expect(db.user.update).toHaveBeenCalledTimes(2);

    expect(result.created).toEqual([
      { line: 2, id: "c-程設甲", name: "程設甲", joinCode: "AAAAAA" },
      { line: 3, id: "c-程設乙", name: "程設乙", joinCode: "BBBBBB" },
      { line: 5, id: "c-資結", name: "資結", joinCode: "CCCCCC" },
    ]);
    expect(db.course.create).toHaveBeenCalledWith({
      data: { name: "程設乙", term: "115-1", languageId: "python-3", selfStudy: true, assistantPrompt: null, graderPrompt: null, joinCode: "BBBBBB", ownerId: "u-lin" },
      select: { id: true },
    });
    expect(db.course.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ name: "程設甲", ownerId: "new-wang@gmail.com" }) }));
    expect(db.courseStaff.create.mock.calls.map(([arg]) => arg.data)).toEqual([
      { courseId: "c-程設甲", userId: "u-ta" },
      { courseId: "c-程設甲", userId: "u-stu" },
      { courseId: "c-程設乙", userId: "u-stu" },
    ]);
    const accountActions = db.accountLog.create.mock.calls.map(([arg]) => `${arg.data.action}:${arg.data.targetEmail}`);
    expect(accountActions).toEqual(expect.arrayContaining(["imported:wang@gmail.com", "role_changed:ta@gmail.com", "role_changed:stu@gmail.com", "ta_added:stu@gmail.com"]));
    expect(db.rosterLog.create.mock.calls.filter(([arg]) => arg.data.action === "course_created")).toHaveLength(3);
  });
});
