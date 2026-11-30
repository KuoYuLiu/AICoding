import { auth } from "@/auth";
import { parseRoster } from "@/lib/roster/parse";
import { generateJoinCode, importRoster, setJoinCode } from "@/lib/roster/repository";

/** Teacher roster actions: import "學號,姓名" lines, or set / clear the course join code. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  if (session.user.role !== "TEACHER") return Response.json({ error: "只有老師可以管理名單" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  switch (body?.action) {
    case "import": {
      if (typeof body.text !== "string" || body.text.length > 200_000) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
      const parsed = parseRoster(body.text);
      if (parsed.errors.length > 0) return Response.json({ error: "名單有錯誤，請修正後再匯入", lines: parsed.errors }, { status: 400 });
      if (parsed.rows.length === 0) return Response.json({ error: "沒有讀到任何學生" }, { status: 400 });
      return Response.json(await importRoster(parsed.rows, session.user.email));
    }
    case "join_code": {
      const code = body.mode === "clear" ? null : generateJoinCode();
      await setJoinCode(code, session.user.email);
      return Response.json({ joinCode: code });
    }
    default:
      return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
}
