import { courseScope } from "@/lib/courses/access";
import { getDb } from "@/lib/db";
import type { AssignmentMode, AttemptStatus, GradeStatus, Role } from "@/lib/generated/prisma/enums";
import { DIMENSION_NAMES, type StoredGrade } from "@/lib/grading/rubric";
import { toCsv } from "./csv";
import { EXPORT_FIELDS, type ExportField, type ExportRequest } from "./fields";

export { DEFAULT_FIELDS, EXPORT_FIELDS, parseExportRequest, type ExportField, type ExportRequest, type ExportScope } from "./fields";

const STATUS_LABELS: Record<AttemptStatus | "NONE", string> = {
  NONE: "未作答",
  IN_PROGRESS: "作答中",
  COMPLETED: "已完成",
  INCOMPLETE: "未完成",
  LOCKED: "已鎖定",
};
const GRADE_LABELS: Record<GradeStatus, string> = { PENDING: "待評分", AI_GRADED: "AI 已評", TEACHER_CONFIRMED: "教師已確認", PUBLISHED: "已公佈" };
const MODE_LABELS: Record<AssignmentMode, string> = { HOMEWORK: "作業", EXAM: "考試" };

function time(date: Date | null | undefined): string {
  if (!date) return "";
  return date.toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).slice(0, 16);
}

function header(fields: ExportField[]): string[] {
  return fields.flatMap((field) => {
    switch (field) {
      case "times":
        return ["開始時間", "結束時間"];
      case "tests":
        return ["測資通過", "測資總數"];
      case "levels":
        return DIMENSION_NAMES.map((name) => `${name}（1–4）`);
      case "scores":
        return ["測資分", "思路分"];
      case "leaves":
        return ["離開次數"];
      default:
        return [EXPORT_FIELDS.find((item) => item.id === field)?.label ?? field];
    }
  });
}

/**
 * The course's grades as CSV: one row per roster student × problem (students who never started
 * included), with the latest grade version. Only a course the user teaches or assists on.
 */
export async function exportCourseGrades(courseId: string, viewer: { id: string; role: Role }, request: ExportRequest): Promise<{ fileName: string; csv: string; rows: number } | null> {
  const db = getDb();
  const course = await db.course.findFirst({
    where: { AND: [{ id: courseId }, courseScope(viewer)] },
    select: {
      name: true,
      roster: { orderBy: { studentNumber: "asc" }, select: { studentNumber: true, name: true, userId: true, user: { select: { email: true } } } },
      problems: {
        where: { ...(request.scope === "all" ? {} : { assignment: { mode: request.scope } }), ...(request.problemIds.length > 0 ? { problemId: { in: request.problemIds } } : {}) },
        orderBy: [{ assignment: { createdAt: "asc" } }, { order: "asc" }],
        select: { problemId: true, assignment: { select: { title: true, mode: true } }, problem: { select: { title: true } } },
      },
    },
  });
  if (!course) return null;

  const wantChat = request.fields.includes("chat");
  const attempts = await db.attempt.findMany({
    where: { courseId, reviewOfId: null, problemId: { in: course.problems.map((item) => item.problemId) } },
    orderBy: { startedAt: "desc" },
    select: {
      userId: true,
      problemId: true,
      status: true,
      startedAt: true,
      finishedAt: true,
      leaveCount: true,
      runs: { where: { kind: "submit" }, orderBy: { createdAt: "desc" }, take: 1, select: { passedCount: true, totalCount: true } },
      grades: { orderBy: { version: "desc" }, take: 1, select: { status: true, total: true, resultJson: true } },
      ...(wantChat ? { messages: { orderBy: { createdAt: "asc" as const }, select: { role: true, content: true } } } : {}),
    },
  });
  const attemptOf = (userId: string | null, problemId: string) => (userId ? attempts.find((item) => item.userId === userId && item.problemId === problemId) : undefined);

  const rows: (string | number | null)[][] = [header(request.fields)];
  for (const student of course.roster) {
    for (const item of course.problems) {
      const { assignment } = item;
      const attempt = attemptOf(student.userId, item.problemId);
      const grade = attempt?.grades[0];
      const result = (grade?.resultJson ?? null) as unknown as StoredGrade | null;
      const submit = attempt?.runs[0];
      const messages = (attempt && "messages" in attempt ? (attempt.messages as { role: string; content: string }[]) : []) ?? [];
      rows.push(
        request.fields.flatMap((field): (string | number | null)[] => {
          switch (field) {
            case "studentNumber":
              return [student.studentNumber];
            case "name":
              return [student.name];
            case "email":
              return [student.user?.email ?? ""];
            case "assignment":
              return [assignment.title];
            case "problem":
              return [item.problem.title];
            case "mode":
              return [MODE_LABELS[assignment.mode]];
            case "status":
              return [STATUS_LABELS[attempt?.status ?? "NONE"]];
            case "times":
              return [time(attempt?.startedAt), time(attempt?.finishedAt)];
            case "tests":
              return submit ? [submit.passedCount, submit.totalCount] : ["", ""];
            case "levels":
              return DIMENSION_NAMES.map((name) => result?.dimensions.find((item) => item.name === name)?.level ?? "");
            case "scores":
              return result?.exam ? [result.exam.testScore, result.exam.thinkingScore] : ["", ""];
            case "total":
              return [grade?.total ?? ""];
            case "gradeStatus":
              return [grade ? GRADE_LABELS[grade.status] : ""];
            case "leaves":
              return [assignment.mode === "EXAM" && attempt ? attempt.leaveCount : ""];
            case "feedback":
              return [result?.feedback_to_student ?? ""];
            case "chat":
              return [messages.map((message) => `${message.role === "STUDENT" ? "學生" : "AI"}：${message.content}`).join("\n")];
          }
        }),
      );
    }
  }
  const scopeLabel = request.scope === "all" ? "全部" : MODE_LABELS[request.scope];
  const date = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).slice(0, 10);
  return { fileName: `${course.name}-${scopeLabel}-成績-${date}.csv`, csv: toCsv(rows), rows: rows.length - 1 };
}
