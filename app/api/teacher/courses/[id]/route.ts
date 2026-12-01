import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { getTeacherCourse, parseCourseInput, setJoinCode, updateCourse } from "@/lib/courses/repository";
import { parseRoster } from "@/lib/roster/parse";
import { importRoster } from "@/lib/roster/repository";
import { setCourseProblems } from "@/lib/courses/problems";
import { parseAssignmentSettings, setAssignmentSettings } from "@/lib/exam/repository";

const NOT_FOUND = () => Response.json({ error: "找不到這門課" }, { status: 404 });
const BAD_INPUT = () => Response.json({ error: "資料格式錯誤" }, { status: 400 });

/** Actions on one of the teacher's own courses: update details, set the join code, import the roster, assign problems, set homework or exam. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]">) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;
  const { id } = await context.params;
  const course = await getTeacherCourse(id, check.teacher.id);
  if (!course) return NOT_FOUND();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  switch (body?.action) {
    case "update": {
      const input = parseCourseInput(body);
      if (!input.ok) return Response.json({ error: input.error }, { status: 400 });
      return (await updateCourse(id, check.teacher, input.value)) ? Response.json({ ok: true }) : NOT_FOUND();
    }
    case "join_code": {
      if (body.mode !== "generate" && body.mode !== "clear") return BAD_INPUT();
      const result = await setJoinCode(id, check.teacher, body.mode);
      return result.ok ? Response.json({ joinCode: result.joinCode }) : NOT_FOUND();
    }
    case "import": {
      if (typeof body.text !== "string" || body.text.length > 200_000) return BAD_INPUT();
      const parsed = parseRoster(body.text);
      if (parsed.errors.length > 0) return Response.json({ error: "名單有錯誤，請修正後再匯入", lines: parsed.errors }, { status: 400 });
      if (parsed.rows.length === 0) return Response.json({ error: "沒有讀到任何學生" }, { status: 400 });
      return Response.json(await importRoster(id, parsed.rows, check.teacher.email));
    }
    case "problems": {
      const ids = body.problemIds;
      if (!Array.isArray(ids) || ids.length > 500 || !ids.every((item) => typeof item === "string")) return BAD_INPUT();
      return Response.json({ problemIds: await setCourseProblems(course, ids as string[], check.teacher.email) });
    }
    case "assignment": {
      const settings = parseAssignmentSettings(body);
      if (typeof body.problemId !== "string" || !settings) return BAD_INPUT();
      return (await setAssignmentSettings(id, body.problemId, settings))
        ? Response.json({ ...settings, endsAt: settings.endsAt?.toISOString() ?? null })
        : Response.json({ error: "這一題還沒指派給這門課" }, { status: 404 });
    }
    default:
      return BAD_INPUT();
  }
}
