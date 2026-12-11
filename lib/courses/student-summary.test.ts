import { describe, expect, it } from "vitest";
import type { StudentAssignment, StudentProblem } from "./problems";
import { summarizeStudentCourse } from "./student-summary";

const problem = (attemptStatus: StudentProblem["attemptStatus"]): StudentProblem => ({ slug: "p", title: "題目", languageId: "python-3", mode: "HOMEWORK", attemptStatus, publishedTotal: null });
const assignment = (over: Partial<StudentAssignment>): StudentAssignment => ({
  id: "a",
  title: "作業",
  mode: "HOMEWORK",
  startsAt: null,
  endsAt: null,
  state: "open",
  problemCount: 0,
  problems: [],
  expanded: false,
  ...over,
});

describe("summarizeStudentCourse", () => {
  it("counts open work, upcoming assignments and the nearest deadline with work left", () => {
    const summary = summarizeStudentCourse({
      assignments: [
        assignment({ endsAt: "2026-12-20T00:00:00.000Z", problems: [problem(null), problem("IN_PROGRESS"), problem("COMPLETED")] }),
        // Everything handed in: its deadline does not count.
        assignment({ endsAt: "2026-12-12T00:00:00.000Z", problems: [problem("INCOMPLETE")] }),
        assignment({ mode: "EXAM", endsAt: "2026-12-15T00:00:00.000Z", problems: [problem(null)] }),
        assignment({ state: "upcoming", problemCount: 2 }),
        assignment({ state: "closed", problems: [problem(null)] }),
      ],
    });
    expect(summary).toEqual({ openAssignments: 3, todoProblems: 3, examOpen: true, upcomingAssignments: 1, nextDeadline: "2026-12-15T00:00:00.000Z" });
  });

  it("is empty for a course without assignments", () => {
    expect(summarizeStudentCourse({ assignments: [] })).toEqual({ openAssignments: 0, todoProblems: 0, examOpen: false, upcomingAssignments: 0, nextDeadline: null });
  });
});
