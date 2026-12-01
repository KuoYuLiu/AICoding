import { getDb } from "@/lib/db";
import type { AssignmentMode, AttemptStatus } from "@/lib/generated/prisma/enums";
import { logRoster } from "@/lib/roster/repository";

// ---------------------------------------------------------------- teacher

export interface AssignableProblem {
  id: string;
  slug: string;
  title: string;
  assigned: boolean;
  /** Homework or exam; only meaningful when assigned. */
  mode: AssignmentMode;
  leaveLimit: number;
  testWeight: number;
  /** ISO time the exam ends, or null. */
  endsAt: string | null;
}

/** The problem bank in the course's language, marking the ones assigned to the course. */
export async function listAssignableProblems(courseId: string, languageId: string): Promise<AssignableProblem[]> {
  const problems = await getDb().problem.findMany({
    where: { languageId },
    orderBy: { createdAt: "asc" },
    select: { id: true, slug: true, title: true, courses: { where: { courseId }, select: { mode: true, leaveLimit: true, testWeight: true, endsAt: true } } },
  });
  return problems.map(({ courses, ...problem }) => ({
    ...problem,
    assigned: courses.length > 0,
    mode: courses[0]?.mode ?? "HOMEWORK",
    leaveLimit: courses[0]?.leaveLimit ?? 3,
    testWeight: courses[0]?.testWeight ?? 30,
    endsAt: courses[0]?.endsAt?.toISOString() ?? null,
  }));
}

/**
 * Makes `problemIds` the course's problems. Unknown ids and problems in another language are
 * ignored. Unassigning hides a problem from students but keeps their attempts.
 */
export async function setCourseProblems(course: { id: string; languageId: string }, problemIds: string[], teacherEmail: string): Promise<string[]> {
  const db = getDb();
  const valid = (await db.problem.findMany({ where: { id: { in: problemIds }, languageId: course.languageId }, select: { id: true } })).map((problem) => problem.id);
  await db.$transaction([
    db.courseProblem.deleteMany({ where: { courseId: course.id, problemId: { notIn: valid } } }),
    db.courseProblem.createMany({ data: valid.map((problemId) => ({ courseId: course.id, problemId })), skipDuplicates: true }),
    logRoster(db, { actorEmail: teacherEmail, action: "problems_set", courseId: course.id, detail: { problemIds: valid } }),
  ]);
  return valid;
}

// ---------------------------------------------------------------- student

export interface StudentProblem {
  slug: string;
  title: string;
  languageId: string;
  mode: AssignmentMode;
  attemptStatus: AttemptStatus | null;
  /** Only a published grade's total; null until the teacher publishes. */
  publishedTotal: number | null;
}

export interface StudentCourse {
  courseId: string;
  courseName: string;
  term: string | null;
  /** The teacher has published learning reports. */
  reportsPublished: boolean;
  studentNumber: string;
  name: string;
  problems: StudentProblem[];
}

/** The student's courses (oldest joined first), each with its assigned problems and this student's attempt there. */
export async function listStudentCourses(userId: string): Promise<StudentCourse[]> {
  const entries = await getDb().rosterEntry.findMany({
    where: { userId },
    orderBy: { boundAt: "asc" },
    select: {
      studentNumber: true,
      name: true,
      course: {
        select: {
          id: true,
          name: true,
          term: true,
          reportsPublishedAt: true,
          problems: {
            orderBy: { createdAt: "asc" },
            select: {
              mode: true,
              problem: {
                select: {
                  slug: true,
                  title: true,
                  languageId: true,
                  attempts: {
                    where: { userId },
                    orderBy: { startedAt: "desc" },
                    select: {
                      courseId: true,
                      status: true,
                      grades: { where: { status: "PUBLISHED" }, orderBy: { version: "desc" }, take: 1, select: { total: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  return entries.map(({ course, studentNumber, name }) => ({
    courseId: course.id,
    courseName: course.name,
    term: course.term,
    reportsPublished: Boolean(course.reportsPublishedAt),
    studentNumber,
    name,
    problems: course.problems.map(({ problem, mode }) => {
      const attempt = problem.attempts.find((item) => item.courseId === course.id);
      return {
        slug: problem.slug,
        title: problem.title,
        languageId: problem.languageId,
        mode,
        attemptStatus: attempt?.status ?? null,
        publishedTotal: attempt?.grades[0]?.total ?? null,
      };
    }),
  }));
}

/** The problem if the student is in the course and it is assigned there; otherwise null. */
export async function findStudentCourseProblem(userId: string, courseId: string, slug: string): Promise<{ problemId: string; courseName: string } | null> {
  const db = getDb();
  const [membership, assignment] = await Promise.all([
    db.rosterEntry.findUnique({ where: { courseId_userId: { courseId, userId } }, select: { course: { select: { name: true } } } }),
    db.courseProblem.findFirst({ where: { courseId, problem: { slug } }, select: { problemId: true } }),
  ]);
  if (!membership || !assignment) return null;
  return { problemId: assignment.problemId, courseName: membership.course.name };
}
