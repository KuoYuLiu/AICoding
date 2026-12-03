import { courseFromRequest } from "@/lib/auth/teacher-api";
import { parseCourseInput, setJoinCode, updateCourse } from "@/lib/courses/repository";
import { parseRoster } from "@/lib/roster/parse";
import { importRoster } from "@/lib/roster/repository";

const NOT_FOUND = () => Response.json({ error: "找不到這門課" }, { status: 404 });
const BAD_INPUT = () => Response.json({ error: "資料格式錯誤" }, { status: 400 });

/** Actions on a course by its teacher (assistants get 403): update details, set the join code, import the roster. Assignments have their own routes. */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;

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
    default:
      return BAD_INPUT();
  }
}
