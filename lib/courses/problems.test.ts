import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findFirst: vi.fn() },
  courseProblem: { findFirst: vi.fn() },
  rosterEntry: { findMany: vi.fn(), findUnique: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import type { AssignmentState } from "./assignments";
import { findStudentCourseProblem, listStudentCourses, markExpanded, newestFirst } from "./problems";

const NOW = new Date("2026-12-05T00:00:00Z");
const LATER = new Date("2026-12-06T00:00:00Z");

beforeEach(() => vi.clearAllMocks());

describe("listStudentCourses", () => {
  it("reads only the given course and its attempts when a course page asks", async () => {
    db.rosterEntry.findMany.mockResolvedValue([]);
    await listStudentCourses("u1", NOW, "c1");
    const query = db.rosterEntry.findMany.mock.calls[0][0];
    expect(query.where).toEqual({ userId: "u1", courseId: "c1" });
    expect(query.select.course.select.assignments.select.problems.select.problem.select.attempts.where).toEqual({ userId: "u1", reviewOfId: null, courseId: "c1" });
  });

  it("groups problems by assignment, with the attempt from that course only, and hides problems before the start", async () => {
    const problem = (attempts: unknown[]) => ({ problem: { slug: "sum-to-n", title: "從 1 加到 n", languageId: "python-3", attempts } });
    const attempts = [
      { courseId: "c2", status: "COMPLETED", grades: [{ total: 90 }] },
      { courseId: "c1", status: "IN_PROGRESS", grades: [] },
    ];
    const assignment = (id: string, startsAt: Date | null) => ({ id, title: id, mode: "HOMEWORK", startsAt, endsAt: null, createdAt: new Date("2026-11-01T00:00:00Z"), problems: [problem(attempts)] });
    db.rosterEntry.findMany.mockResolvedValue([
      { studentNumber: "B1", name: "王小明", course: { id: "c1", name: "程設一", term: null, _count: { materials: 0 }, assignments: [assignment("hw1", null), assignment("hw2", LATER)] } },
      { studentNumber: "B1", name: "王小明", course: { id: "c2", name: "程設二", term: "115-2", reportsPublishedAt: new Date(), _count: { materials: 2 }, assignments: [assignment("hw1", null)] } },
    ]);
    const [first, second] = await listStudentCourses("u1", NOW);
    // Newest first: hw2 starts later, but has not started, so the newest open one (hw1) is expanded.
    expect(first.assignments.map((item) => [item.id, item.state, item.problemCount, item.problems.length, item.expanded])).toEqual([
      ["hw2", "upcoming", 1, 0, false],
      ["hw1", "open", 1, 1, true],
    ]);
    expect(first.assignments[1].problems[0]).toMatchObject({ attemptStatus: "IN_PROGRESS", publishedTotal: null });
    expect(second.assignments[0].problems[0]).toMatchObject({ attemptStatus: "COMPLETED", publishedTotal: 90 });
    expect([first.reportsPublished, second.reportsPublished]).toEqual([false, true]);
    expect([first.materialCount, second.materialCount]).toEqual([0, 2]);
  });
});

describe("assignment order on the student home page", () => {
  const at = (day: number) => new Date(`2026-12-${String(day).padStart(2, "0")}T00:00:00Z`);

  it("puts the newest first, by start time or, without one, by when it was created", () => {
    const list = [
      { id: "week1", startsAt: at(1), createdAt: at(1) },
      { id: "no-start", startsAt: null, createdAt: at(3) },
      { id: "week2", startsAt: at(2), createdAt: at(1) },
      { id: "week3", startsAt: at(4), createdAt: at(1) },
    ];
    expect(newestFirst(list).map((item) => item.id)).toEqual(["week3", "no-start", "week2", "week1"]);
  });

  it("expands only the newest assignment that has started", () => {
    const states = (list: AssignmentState[]) => markExpanded(list.map((state) => ({ state, expanded: false }))).map((item) => item.expanded);
    expect(states(["upcoming", "open", "closed"])).toEqual([false, true, false]);
    expect(states(["closed", "open"])).toEqual([true, false]);
    expect(states(["upcoming"])).toEqual([false]);
    expect(states([])).toEqual([]);
  });
});

describe("findStudentCourseProblem", () => {
  it("opens a problem only for a member, where it is assigned, once its assignment has started", async () => {
    db.rosterEntry.findUnique.mockResolvedValue({ course: { name: "程設一" } });
    db.courseProblem.findFirst.mockResolvedValue({ problemId: "p1", assignment: { title: "第一週", startsAt: null } });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: true, problemId: "p1", courseName: "程設一", assignmentTitle: "第一週", ended: false });
    db.courseProblem.findFirst.mockResolvedValueOnce({ problemId: "p1", assignment: { title: "第二週", startsAt: LATER } });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_started", assignmentTitle: "第二週", startsAt: LATER });
    db.rosterEntry.findUnique.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_found" });
    db.courseProblem.findFirst.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "not_found" });
  });

  it("after the end time, lets only a student who already started look at their attempt", async () => {
    const EARLIER = new Date("2026-12-04T00:00:00Z");
    db.rosterEntry.findUnique.mockResolvedValue({ course: { name: "程設一" } });
    db.courseProblem.findFirst.mockResolvedValue({ problemId: "p1", assignment: { title: "第一週", startsAt: null, endsAt: EARLIER } });
    db.attempt.findFirst.mockResolvedValueOnce(null);
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: false, reason: "ended", assignmentTitle: "第一週", endsAt: EARLIER });
    expect(db.attempt.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "u1", courseId: "c1", problemId: "p1", reviewOfId: null } }));
    db.attempt.findFirst.mockResolvedValueOnce({ id: "a1" });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: true, problemId: "p1", courseName: "程設一", assignmentTitle: "第一週", ended: true });
    // Before the end time nothing needs looking up.
    db.attempt.findFirst.mockClear();
    db.courseProblem.findFirst.mockResolvedValueOnce({ problemId: "p1", assignment: { title: "第一週", startsAt: null, endsAt: LATER } });
    expect(await findStudentCourseProblem("u1", "c1", "sum-to-n", NOW)).toEqual({ ok: true, problemId: "p1", courseName: "程設一", assignmentTitle: "第一週", ended: false });
    expect(db.attempt.findFirst).not.toHaveBeenCalled();
  });
});
