import { courseFromRequest } from "@/lib/auth/teacher-api";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { exportCourseGrades, parseExportRequest } from "@/lib/export/grades";

export const maxDuration = 120;

/** Downloads the teacher's chosen grade columns of a course they teach or assist on as CSV (opens in Excel). */
export async function GET(request: Request, context: RouteContext<"/api/teacher/courses/[id]/export">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "export");
  if (!check.ok) return check.response;
  const parsed = parseExportRequest(new URL(request.url).searchParams);
  if (!parsed) return Response.json({ error: "請至少選一個欄位" }, { status: 400 });
  // Exams whose time is up are finished first, so the file shows their final state.
  await closeEndedAssignmentsAndGrade({ courseIds: [id] });
  const result = await exportCourseGrades(id, check.teacher.id, parsed);
  if (!result) return Response.json({ error: "找不到這門課" }, { status: 404 });
  return new Response(result.csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="grades.csv"; filename*=UTF-8''${encodeURIComponent(result.fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
