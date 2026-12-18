import { auth } from "@/auth";
import { checkSebRequest } from "@/lib/exam/seb-request";
import { respond } from "@/lib/ai/assistant";
import { isChatLanguage } from "@/lib/ai/chat-language";
import { setChatLanguage } from "@/lib/ai/chat-language-store";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";

// A turn can include one rewrite of the reply, and in self-study an AI-written review problem verified on the runner.
export const maxDuration = 300;

/** Sends one student message to the AI assistant and returns its checked reply. */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/chat">) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }

  let message: unknown;
  let language: unknown;
  try {
    ({ message, language } = (await request.json()) as { message?: unknown; language?: unknown });
  } catch {
    message = undefined;
  }
  if (typeof message !== "string") {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }

  const { id } = await context.params;
  // An exam that allows only Safe Exam Browser refuses other browsers.
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  // An exam whose time is up is finished before anything else happens.
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  // The chat box's language switch (English mode), saved on the account before the reply is written.
  if (isChatLanguage(language)) await setChatLanguage(session.user.id, language);
  let outcome;
  try {
    outcome = await respond(id, session.user.id, message);
  } catch (error) {
    console.error("assistant failed", error instanceof Error ? error.message : error);
    return Response.json({ error: "AI 助理暫時無法回應，請稍後再試一次。" }, { status: 502 });
  }
  if (outcome.ok)
    return Response.json({
      reply: outcome.reply,
      stage: outcome.stage,
      ...(outcome.review ? { review: outcome.review } : {}),
      ...(outcome.keyPoints !== undefined ? { keyPoints: outcome.keyPoints } : {}),
    });

  switch (outcome.reason) {
    case "rate_limited":
      return Response.json(
        { error: `訊息傳太快了，請 ${outcome.retryAfterSec} 秒後再試。`, retryAfterSec: outcome.retryAfterSec },
        { status: 429, headers: { "Retry-After": String(outcome.retryAfterSec) } },
      );
    case "empty":
      return Response.json({ error: "請先輸入訊息" }, { status: 400 });
    case "too_long":
      return Response.json({ error: "訊息太長了，請精簡到 1000 字以內" }, { status: 413 });
    case "closed":
      return Response.json({ error: "這份作答已經結束" }, { status: 409 });
    default:
      return Response.json({ error: "找不到這份作答" }, { status: 404 });
  }
}
