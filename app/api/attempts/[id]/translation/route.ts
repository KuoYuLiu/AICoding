import { auth } from "@/auth";
import { isChatLanguage } from "@/lib/ai/chat-language";
import { getDb } from "@/lib/db";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { getTranslation } from "@/lib/problems/translations";

// The first reader of a language waits for the translation (at most two tries).
export const maxDuration = 120;

/** The attempt's problem in English or Vietnamese. Asked through the attempt, so only someone who has opened the problem gets it. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/translation">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  const { id } = await context.params;
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  const body = (await request.json().catch(() => null)) as { language?: unknown } | null;
  const language = body?.language;
  if (!isChatLanguage(language) || language === "zh") return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const attempt = await getDb().attempt.findUnique({ where: { id }, select: { userId: true, problemId: true } });
  if (!attempt || attempt.userId !== session.user.id) return Response.json({ error: "找不到這份作答" }, { status: 404 });
  const translation = await getTranslation(attempt.problemId, language);
  return translation ? Response.json(translation) : Response.json({ error: "目前無法翻譯這一題，請稍後再試" }, { status: 503 });
}
