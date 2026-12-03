import { parseAccounts } from "@/lib/accounts/parse";
import { changeRole, importAccounts } from "@/lib/accounts/repository";
import { isRole } from "@/lib/auth/roles";
import { adminFromRequest } from "@/lib/auth/teacher-api";

const ROLE_ERRORS = {
  not_found: { status: 404, error: "找不到這個帳號" },
  self: { status: 409, error: "不能變更自己的角色，請另一位系統管理者處理" },
  fixed_by_env: { status: 409, error: "這個帳號由環境變數 ADMIN_EMAILS 指定為系統管理者，請先從環境變數移除" },
} as const;

/** Account management: import staff accounts from CSV, or change one account's role. Administrators only. */
export async function POST(request: Request) {
  const check = await adminFromRequest();
  if (!check.ok) return check.response;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  switch (body?.action) {
    case "import": {
      if (typeof body.text !== "string" || body.text.length > 100_000) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
      const parsed = parseAccounts(body.text);
      if (parsed.errors.length > 0) return Response.json({ error: "帳號清單有錯誤，請修正後再匯入", lines: parsed.errors }, { status: 400 });
      if (parsed.rows.length === 0) return Response.json({ error: "沒有讀到任何帳號" }, { status: 400 });
      return Response.json(await importAccounts(parsed.rows, check.teacher));
    }
    case "role": {
      if (typeof body.userId !== "string" || !isRole(body.role)) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
      const outcome = await changeRole(body.userId, body.role, check.teacher);
      if (outcome === "ok") return Response.json({ ok: true });
      return Response.json({ error: ROLE_ERRORS[outcome].error }, { status: ROLE_ERRORS[outcome].status });
    }
    default:
      return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  }
}
