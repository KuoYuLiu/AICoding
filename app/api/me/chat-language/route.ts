import { auth } from "@/auth";
import { isChatLanguage } from "@/lib/ai/chat-language";
import { setChatLanguage } from "@/lib/ai/chat-language-store";

/** The student's AI assistant conversation language (English mode for international students). */
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });

  let language: unknown;
  try {
    language = ((await request.json()) as { language?: unknown }).language;
  } catch {
    language = undefined;
  }
  if (!isChatLanguage(language)) return Response.json({ error: "資料格式錯誤" }, { status: 400 });

  await setChatLanguage(session.user.id, language);
  return Response.json({ language });
}
