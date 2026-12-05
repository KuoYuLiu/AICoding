import { describe, expect, it } from "vitest";
import { getConceptCatalog } from "./catalog";
import { buildClassMap, buildStudentProgress, buildStudentReport, coveredConcepts, type AttemptRecord, type CourseLearningData } from "./report";

function record(overrides: Partial<AttemptRecord>): AttemptRecord {
  return {
    id: "a",
    problemId: "p1",
    title: "從 1 加到 n",
    mode: "HOMEWORK",
    status: "COMPLETED",
    startedAt: new Date("2026-11-01T00:00:00Z"),
    finishedAt: new Date("2026-11-01T01:00:00Z"),
    turns: 3,
    runCount: 2,
    submitCount: 1,
    lastSubmit: { passed: 6, total: 6 },
    observations: [],
    grade: null,
    ...overrides,
  };
}

const at = new Date("2026-11-01T00:10:00Z");
const data: CourseLearningData = {
  course: { id: "c1", name: "程式設計", term: null, languageId: "python-3", reportsPublishedAt: null },
  catalog: getConceptCatalog("python-3"),
  problems: [
    { id: "p1", slug: "sum-to-n", title: "從 1 加到 n", mode: "HOMEWORK", concepts: ["for-range", "accumulator"] },
    { id: "p2", slug: "exam", title: "期中考", mode: "EXAM", concepts: ["conditionals"] },
  ],
  students: [
    {
      entryId: "e1",
      studentNumber: "S1",
      name: "甲",
      bound: true,
      attempts: [
        record({
          id: "a1",
          observations: [
            { conceptId: "accumulator", signal: "STRUGGLING", evidence: "忘了先設 total = 0", createdAt: at },
            { conceptId: "accumulator", signal: "UNDERSTOOD", evidence: "說得出累加的步驟", createdAt: at },
            { conceptId: "type-conversion", signal: "STRUGGLING", evidence: "把字串直接相加", createdAt: at },
          ],
          grade: { status: "AI_GRADED", total: 75, levels: [{ name: "題目理解", level: 3 }] },
        }),
        record({ id: "a2", problemId: "p2", title: "期中考", mode: "EXAM", status: "INCOMPLETE", lastSubmit: { passed: 1, total: 4 }, grade: { status: "PUBLISHED", total: 40, levels: [] } }),
      ],
    },
    { entryId: "e2", studentNumber: "S2", name: "乙", bound: false, attempts: [] },
  ],
};

describe("learning map", () => {
  it("covers assigned problems' concepts plus noted ones, in catalog order", () => {
    expect(coveredConcepts(data)).toEqual(["type-conversion", "conditionals", "for-range", "accumulator"]);
  });

  it("summarizes the class per concept", () => {
    const map = buildClassMap(data);
    const accumulator = map.summaries.find((item) => item.conceptId === "accumulator");
    expect(accumulator).toMatchObject({ problems: ["從 1 加到 n"], average: 0.75, level: "DEVELOPING" });
    expect(accumulator?.counts).toEqual({ UNPRACTICED: 1, NEEDS_WORK: 0, DEVELOPING: 1, MASTERED: 0 });
    const conditionals = map.summaries.find((item) => item.conceptId === "conditionals");
    expect(conditionals).toMatchObject({ average: 0.25, level: "NEEDS_WORK" });
    expect(map.rows[1].mastery.get("for-range")?.level).toBe("UNPRACTICED");
  });
});

describe("student report", () => {
  it("shows the teacher every graded result and the student only published ones", () => {
    const teacher = buildStudentReport(data, data.students[0], "teacher");
    expect(teacher.timeline.map((item) => item.grade?.total ?? null)).toEqual([75, 40]);
    const student = buildStudentReport(data, data.students[0], "student");
    expect(student.timeline.map((item) => item.grade?.total ?? null)).toEqual([null, 40]);
  });

  it("traces concepts per attempt, keeps notes and suggests review", () => {
    const report = buildStudentReport(data, data.students[0], "student");
    expect(report.timeline[0].concepts).toEqual([
      { conceptId: "type-conversion", trace: "struggled" },
      { conceptId: "for-range", trace: "practiced" },
      { conceptId: "accumulator", trace: "reinforced" },
    ]);
    expect(report.timeline[1].concepts).toEqual([{ conceptId: "conditionals", trace: "practiced" }]);
    expect(report.notes.get("accumulator")?.map((note) => note.evidence)).toEqual(["說得出累加的步驟", "忘了先設 total = 0"]);
    // type-conversion was a struggle in a finished homework (0.5, developing); the exam was mostly failed (0.25).
    expect(report.suggestions.map((item) => item.conceptId)).toEqual(["conditionals"]);
  });
});

describe("student progress on the course page", () => {
  it("has the report's mastery and suggestions but no grades or assistant notes", () => {
    const progress = buildStudentProgress(data, data.students[0]);
    const report = buildStudentReport(data, data.students[0], "student");
    expect(progress.concepts).toEqual(report.concepts);
    expect(progress.mastery).toEqual(report.mastery);
    expect(progress.suggestions).toEqual(report.suggestions);
    expect(Object.keys(progress).sort()).toEqual(["concepts", "depths", "mastery", "suggestions"]);
  });

  it("shows covered concepts as unpracticed for a student who has not started", () => {
    const progress = buildStudentProgress(data, data.students[1]);
    expect(progress.mastery.every((item) => item.level === "UNPRACTICED")).toBe(true);
    expect(progress.suggestions).toEqual([]);
  });
});
