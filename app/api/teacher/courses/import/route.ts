import { adminFromRequest } from "@/lib/auth/teacher-api";
import { applyCourseImport, previewCourseImport } from "@/lib/courses/import";
import { parseCourseImport } from "@/lib/courses/import-parse";

/**
 * Administrators create many courses from a CSV: "preview" shows what would happen, "import" does it.
 * Both re-read the text, so a bad line always blocks the import.
 */
export async function POST(request: Request) {
  const check = await adminFromRequest();
  if (!check.ok) return check.response;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if ((body?.action !== "preview" && body?.action !== "import") || typeof body.text !== "string" || body.text.length > 200_000) {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  const parsed = parseCourseImport(body.text);
  if (parsed.errors.length > 0) return Response.json({ error: "課程清單有錯誤，請修正後再匯入", lines: parsed.errors }, { status: 400 });
  if (parsed.rows.length === 0) return Response.json({ error: "沒有讀到任何課程" }, { status: 400 });
  if (body.action === "preview") return Response.json(await previewCourseImport(parsed.rows));
  return Response.json(await applyCourseImport(parsed.rows, check.teacher));
}
