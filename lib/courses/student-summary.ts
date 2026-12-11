import type { StudentCourse } from "./problems";

export interface StudentCourseSummary {
  /** Assignments the student can work on now. */
  openAssignments: number;
  /** Problems of open assignments the student has not handed in (never opened or still in progress). */
  todoProblems: number;
  /** An exam is open now. */
  examOpen: boolean;
  /** Assignments that have not started yet. */
  upcomingAssignments: number;
  /** The earliest end time among open assignments that still have work to do. */
  nextDeadline: string | null;
}

/** What a course card on the student's home page shows, without listing the assignments themselves. */
export function summarizeStudentCourse(course: Pick<StudentCourse, "assignments">): StudentCourseSummary {
  const open = course.assignments.filter((assignment) => assignment.state === "open");
  const todoOf = (assignment: StudentCourse["assignments"][number]) =>
    assignment.problems.filter((problem) => problem.attemptStatus === null || problem.attemptStatus === "IN_PROGRESS").length;
  const deadlines = open.filter((assignment) => assignment.endsAt && todoOf(assignment) > 0).map((assignment) => assignment.endsAt as string);
  return {
    openAssignments: open.length,
    todoProblems: open.reduce((sum, assignment) => sum + todoOf(assignment), 0),
    examOpen: open.some((assignment) => assignment.mode === "EXAM"),
    upcomingAssignments: course.assignments.filter((assignment) => assignment.state === "upcoming").length,
    nextDeadline: deadlines.length ? deadlines.reduce((a, b) => (Date.parse(a) <= Date.parse(b) ? a : b)) : null,
  };
}
