import { parseTrialRequest } from "@/lib/trial-requests/parse";
import { saveTrialRequest } from "@/lib/trial-requests/store";

/** The portal's school trial request form. No sign-in; only administrators can read the requests. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = parseTrialRequest(body);
  // A filled-in hidden field is a bot: answer as if it worked and keep nothing.
  if (parsed.ok === "spam") return Response.json({ ok: true });
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  const result = await saveTrialRequest(parsed.value);
  if (result === "limited") {
    return Response.json({ error: "這個 Email 今天已經送出多次申請，我們會盡快與您聯繫。" }, { status: 429 });
  }
  return Response.json({ ok: true });
}
