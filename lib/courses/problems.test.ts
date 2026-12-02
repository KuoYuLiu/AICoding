import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  courseProblem: { findFirst: vi.fn() },
  rosterEntry: { findMany: vi.fn(), findUnique: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { findStudentCourseProblem, listStudentCourses } from "./problems";

const NOW = new Date("2026-12-05T00:00:00Z");
const LATER = new Date("2026-12-06T00:00:00Z");

beforeEach(() => vi.clearAllMocks());

describe("listStudentCourses", () => {
  it("groups problems by assignment, with the attempt from that course only, and hides problems before the start", async () => {
    const problem = (attempts: unknown[]) => ({ problem: { slug: "sum-to-n", title: "從 1 加到 n", languageId: "python-3", attempts } });
    const attempts = [
      { courseId: "c2", status: "COMPLETED", grades: [{ total: 90 }] },
      { courseId: "c1", status: "IN_PROGRESS", grades: [] },
    ];
    const assignment = (id: string, startsAt: Date | null) => ({ id, title: id, mode: "HOMEWORK", startsAt, endsAt: null, problems: [problem(attempts)] });
    db.rosterEntry.findMany.mockResolvedValue([
      { studentNumber: "B1", name: "王小明", course: { id: "c1", name: "程設一", term: null, assignments: [assignment("hw1", null), assignment("hw2", LATER)] } },
      { studentNumber: "B1", name: "王小明", course: { id: "c2", name: "程設二", term: "115-2", reportsPublishedAt: new Date(), assignments: [assignment("hw1", null)] } },
    ]);
    const [first, second] = await listStudentCourses("u1", NOW);
    expect(first.assignments.map((item) => [item.id, item.state, item.problemCount, item.problems.length])).toEqual([
      ["hw1", "open", 1, 1],
      ["hw2", "upcoming", 1, 0],
    ]);
    expect(first.assignments[0].problems[0]).toMatchObject({ attemptStatus: "IN_PROGRESS", publishedTotal: null });
    expect(second.assignments[0].problems[0]).toMatchObject({ attemptStatus: "COMPLETED", publishedTotal: 90 });
    expect([first.reportsPublished, second.reportsPublished]).toEqual([false, true]);
  });
});

describe("findStudentCourseProblem", () => {
  it("opens a problem only for a member, where it is assigned, once its assignment has started", async () => {
    db.rosterEntry.findUnique.mockResolvedValue({ course: { name: "程設一" } });
    db.courseProblem.findFirst.mockResolvedValue({ problemId: "p1", assignment: { title: "第一週", startsAt: null } });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: true, problemId: "p1", courseName: "程設一" });
    db.courseProblem.findFirst.mockResolvedValueOnce({ problemId: "p1", assignment: { title: "第二週", startsAt: LATER } });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_started", assignmentTitle: "第二週", startsAt: LATER });
    db.rosterEntry.findUnique.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_found" });
    db.courseProblem.findFirst.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_found" });
  });
});
