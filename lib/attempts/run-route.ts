import { auth } from "@/auth";
import { runAttempt, TERMINAL_INPUT_CHARS, type RunKind } from "./run";

/** Shared handler for POST /api/attempts/[id]/run, /submit and /terminal (which also takes `stdin`). */
export async function handleRunRequest(request: Request, attemptId: string, kind: RunKind): Promise<Response> {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }

  let code: unknown;
  let stdin: unknown;
  try {
    ({ code, stdin } = (await request.json()) as { code?: unknown; stdin?: unknown });
  } catch {
    code = undefined;
  }
  if (typeof code !== "string" || (kind === "terminal" && stdin !== undefined && typeof stdin !== "string")) {
    return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }

  let outcome: Awaited<ReturnType<typeof runAttempt>>;
  try {
    outcome =
      kind === "terminal"
        ? await runAttempt(attemptId, session.user.id, kind, code, undefined, undefined, typeof stdin === "string" ? stdin : "")
        : await runAttempt(attemptId, session.user.id, kind, code);
  } catch (error) {
    // Logged with the stack for the server log; the student gets a clear message instead of a bare 500.
    console.error(`${kind} failed for attempt ${attemptId}`, error);
    return Response.json({ error: "系統暫時無法執行，這不是你的程式的問題。請稍後再試，若持續發生請告訴老師。" }, { status: 500 });
  }
  if (outcome.ok) return Response.json(outcome.reflection ? { ...outcome.view, reflection: outcome.reflection } : outcome.view);

  switch (outcome.reason) {
    case "rate_limited":
      return Response.json(
        { error: `執行太頻繁了，請 ${outcome.retryAfterSec} 秒後再試。先想一想程式哪裡可能有問題吧！`, retryAfterSec: outcome.retryAfterSec },
        { status: 429, headers: { "Retry-After": String(outcome.retryAfterSec) } },
      );
    case "too_long":
      return Response.json({ error: "程式碼太長了" }, { status: 413 });
    case "input_too_long":
      return Response.json({ error: `輸入太長了，最多 ${TERMINAL_INPUT_CHARS.toLocaleString("en-US")} 字` }, { status: 413 });
    case "closed":
      return Response.json({ error: "這份作答已經結束，無法再執行" }, { status: 409 });
    default:
      return Response.json({ error: "找不到這份作答" }, { status: 404 });
  }
}
