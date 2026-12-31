import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
  course: { findUnique: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { listCourseReferences, loadAttemptReferences, referenceIdsFor } from "./references";

beforeEach(() => vi.resetAllMocks());

describe("referenceIdsFor", () => {
  const base = { languageId: "python-3", courseId: "c1", problemConcepts: ["for-range", "accumulator"], reviewConceptId: null, assignment: { referenceConcepts: ["lists", "print"] } };
  it("uses the assignment's list in a course", () => {
    expect(referenceIdsFor(base)).toEqual(["print", "lists"]);
    expect(referenceIdsFor({ ...base, assignment: null })).toEqual([]);
  });
  it("uses the reviewed knowledge point for a review problem and the problem's own in a preview", () => {
    expect(referenceIdsFor({ ...base, reviewConceptId: "dicts" })).toEqual(["dicts"]);
    expect(referenceIdsFor({ ...base, courseId: null, assignment: null })).toEqual(["for-range", "accumulator"]);
  });
  it("adds the problem's knowledge points and their prerequisites in self-study homework, not in an exam", () => {
    const ids = referenceIdsFor({ ...base, selfStudy: true });
    expect(ids).toEqual(expect.arrayContaining(["print", "lists", "for-range", "accumulator"]));
    expect(ids.length).toBeGreaterThan(4);
    expect(referenceIdsFor({ ...base, selfStudy: true, assignment: { referenceConcepts: [], mode: "EXAM" } })).toEqual([]);
  });
});

describe("loadAttemptReferences", () => {
  it("reads the assignment of the attempt's problem", async () => {
    db.attempt.findUnique.mockResolvedValueOnce({ courseId: "c1", problemId: "p1", reviewConceptId: null, problem: { concepts: ["input"], languageId: "python-3" } });
    db.courseProblem.findUnique.mockResolvedValueOnce({ assignment: { referenceConcepts: ["while-loop"] } });
    const references = await loadAttemptReferences("t1");
    expect(references.map((material) => material.conceptId)).toEqual(["while-loop"]);
    expect(references[0].translations?.en?.content).toContain("## Key points");
    expect(references[0].translations?.vi?.content).toContain("## Điểm chính");
    db.attempt.findUnique.mockResolvedValueOnce(null);
    expect(await loadAttemptReferences("none")).toEqual([]);
  });
});

describe("listCourseReferences", () => {
  it("lists started assignments that have references", async () => {
    db.course.findUnique.mockResolvedValueOnce({
      languageId: "python-3",
      assignments: [
        { id: "a2", title: "第二週", referenceConcepts: ["lists"] },
        { id: "a1", title: "考試", referenceConcepts: [] },
      ],
    });
    const now = new Date("2026-12-11T00:00:00Z");
    const result = await listCourseReferences("c1", now);
    expect(result.map((item) => [item.title, item.materials.map((material) => material.conceptId)])).toEqual([["第二週", ["lists"]]]);
    expect(db.course.findUnique.mock.calls[0][0].select.assignments.where).toEqual({ OR: [{ startsAt: null }, { startsAt: { lte: now } }] });
  });
});
