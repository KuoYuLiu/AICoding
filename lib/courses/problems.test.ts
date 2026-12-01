import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  problem: { findMany: vi.fn() },
  courseProblem: { deleteMany: vi.fn(), createMany: vi.fn(), findFirst: vi.fn() },
  rosterEntry: { findMany: vi.fn(), findUnique: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { findStudentCourseProblem, listStudentCourses, setCourseProblems } from "./problems";

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (ops: Promise<unknown>[]) => Promise.all(ops));
});

describe("setCourseProblems", () => {
  it("keeps only known problems in the course's language and replaces the set", async () => {
    db.problem.findMany.mockResolvedValue([{ id: "p1" }]);
    expect(await setCourseProblems({ id: "c1", languageId: "python-3" }, ["p1", "p-java", "nope"], "t@example.test")).toEqual(["p1"]);
    expect(db.problem.findMany.mock.calls[0][0].where).toEqual({ id: { in: ["p1", "p-java", "nope"] }, languageId: "python-3" });
    expect(db.courseProblem.deleteMany).toHaveBeenCalledWith({ where: { courseId: "c1", problemId: { notIn: ["p1"] } } });
    expect(db.courseProblem.createMany).toHaveBeenCalledWith({ data: [{ courseId: "c1", problemId: "p1" }], skipDuplicates: true });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "problems_set", courseId: "c1" });
  });
});

describe("student side", () => {
  it("shows each course's problems with the attempt from that course only", async () => {
    const problem = (attempts: unknown[]) => ({ problem: { slug: "sum-to-n", title: "從 1 加到 n", languageId: "python-3", attempts } });
    const attempts = [
      { courseId: "c2", status: "COMPLETED", grades: [{ total: 90 }] },
      { courseId: "c1", status: "IN_PROGRESS", grades: [] },
    ];
    db.rosterEntry.findMany.mockResolvedValue([
      { studentNumber: "B1", name: "王小明", course: { id: "c1", name: "程設一", term: null, problems: [problem(attempts)] } },
      { studentNumber: "B1", name: "王小明", course: { id: "c2", name: "程設二", term: "115-2", reportsPublishedAt: new Date(), problems: [problem(attempts)] } },
      { studentNumber: "B1", name: "王小明", course: { id: "c3", name: "程設三", term: null, problems: [problem(attempts)] } },
    ]);
    const courses = await listStudentCourses("u1");
    expect(courses.map((course) => [course.courseId, course.problems[0].attemptStatus, course.problems[0].publishedTotal])).toEqual([
      ["c1", "IN_PROGRESS", null],
      ["c2", "COMPLETED", 90],
      ["c3", null, null],
    ]);
    expect(courses.map((course) => course.reportsPublished)).toEqual([false, true, false]);
  });

  it("opens a problem only for a member of the course where it is assigned", async () => {
    db.rosterEntry.findUnique.mockResolvedValue({ course: { name: "程設一" } });
    db.courseProblem.findFirst.mockResolvedValue({ problemId: "p1" });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n")).toEqual({ problemId: "p1", courseName: "程設一" });
    db.rosterEntry.findUnique.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n")).toBeNull();
    db.courseProblem.findFirst.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n")).toBeNull();
  });
});
