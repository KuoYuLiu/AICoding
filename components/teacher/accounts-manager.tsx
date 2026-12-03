"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import type { AccountView } from "@/lib/accounts/repository";
import { formatTaipeiShort } from "@/lib/format/time";
import type { Role } from "@/lib/generated/prisma/enums";

const button =
  "rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60";
const primary = `${button} bg-indigo-600 text-white shadow-sm hover:bg-indigo-500`;
const secondary = `${button} border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`;
const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "ADMIN", label: "系統管理者" },
  { value: "TEACHER", label: "教師" },
  { value: "TA", label: "助教" },
  { value: "STUDENT", label: "移除權限（改為學生）" },
];

type Message = { tone: "ok" | "error"; text: string; lines?: { line: number; message: string }[] };

async function post(body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const response = await fetch("/api/teacher/accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as Record<string, unknown> };
  } catch {
    return { ok: false, data: { error: "連線中斷，請檢查網路後再試一次。" } };
  }
}

const SAMPLE = "Gmail,姓名,角色\nwang.teacher@gmail.com,王小明,教師\nchen.ta@gmail.com,陳助教,助教";

export function AccountsManager({ accounts, selfId }: { accounts: AccountView[]; selfId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setText(await file.text());
    event.target.value = "";
  }

  async function importAccounts() {
    setBusy("import");
    setMessage(null);
    const { ok, data } = await post({ action: "import", text });
    if (ok) {
      const skipped = Array.isArray(data.skipped) ? (data.skipped as { email: string; reason: string }[]) : [];
      setMessage({
        tone: "ok",
        text: `匯入完成：新增 ${data.created} 個、更新 ${data.updated} 個、未變動 ${data.unchanged} 個。${skipped.length > 0 ? `沒有變更角色：${skipped.map((item) => `${item.email}（${item.reason}）`).join("、")}` : ""}`,
      });
      setText("");
      router.refresh();
    } else {
      setMessage({ tone: "error", text: typeof data.error === "string" ? data.error : "匯入失敗，請稍後再試。", lines: Array.isArray(data.lines) ? (data.lines as Message["lines"]) : undefined });
    }
    setBusy(null);
  }

  async function changeRole(account: AccountView, role: Role) {
    if (role === account.role) return;
    setBusy(account.id);
    setMessage(null);
    const { ok, data } = await post({ action: "role", userId: account.id, role });
    setMessage(ok ? { tone: "ok", text: `已把 ${account.email} 改為${ROLE_OPTIONS.find((option) => option.value === role)?.label}。` } : { tone: "error", text: typeof data.error === "string" ? data.error : "變更失敗，請稍後再試。" });
    router.refresh();
    setBusy(null);
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="import-accounts" className={card}>
        <h2 id="import-accounts" className="text-sm font-semibold">匯入帳號</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          每行一個帳號：<code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">Gmail,姓名,角色</code>，角色填「系統管理者」「教師」或「助教」（空白為教師）。可以貼上，或選 Excel 另存的 CSV 檔。已存在的帳號會更新姓名與角色；對方之後用這個 Google 帳號登入就有權限。
        </p>
        <label htmlFor="accounts-text" className="sr-only">
          帳號清單
        </label>
        <textarea
          id="accounts-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          placeholder={SAMPLE}
          className="mt-3 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className={primary} disabled={busy !== null || !text.trim()} onClick={() => void importAccounts()}>
            {busy === "import" ? "匯入中…" : "匯入"}
          </button>
          <label className={`${secondary} cursor-pointer`}>
            選擇 CSV 檔
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={(event) => void readFile(event)} />
          </label>
        </div>
      </section>

      {message && (
        <div role={message.tone === "error" ? "alert" : "status"} data-testid="accounts-message" className={`rounded-lg px-4 py-3 text-sm ${message.tone === "error" ? "bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200" : "bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200"}`}>
          <p>{message.text}</p>
          {message.lines && (
            <ul className="mt-1 list-disc pl-5">
              {message.lines.map((line) => (
                <li key={line.line}>
                  第 {line.line} 行：{line.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section aria-labelledby="account-list" className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 id="account-list" className="border-b border-zinc-200 px-4 py-3 text-sm font-semibold dark:border-zinc-800">
          教師與助教帳號（{accounts.length}）
        </h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">姓名／Gmail</th>
              <th scope="col" className="px-4 py-2.5 font-medium">角色</th>
              <th scope="col" className="px-4 py-2.5 font-medium">課程</th>
              <th scope="col" className="px-4 py-2.5 font-medium">最近登入</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {accounts.map((account) => {
              const locked = account.id === selfId || account.fixedByEnv;
              return (
                <tr key={account.id} data-testid="account-row">
                  <td className="px-4 py-3">
                    <p className="font-medium">{account.name ?? "—"}</p>
                    <p className="text-xs text-zinc-500">{account.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <label htmlFor={`role-${account.id}`} className="sr-only">
                      {account.email} 的角色
                    </label>
                    <select
                      id={`role-${account.id}`}
                      value={account.role}
                      disabled={locked || busy !== null}
                      onChange={(event) => void changeRole(account, event.target.value as Role)}
                      className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      {ROLE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {account.id === selfId && <p className="mt-1 text-xs text-zinc-500">你自己（由另一位系統管理者變更）</p>}
                    {account.fixedByEnv && account.id !== selfId && <p className="mt-1 text-xs text-zinc-500">由 ADMIN_EMAILS 指定</p>}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {[account.ownedCourses > 0 ? `開課 ${account.ownedCourses}` : null, account.assistingCourses > 0 ? `助教 ${account.assistingCourses}` : null].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-zinc-600 dark:text-zinc-400">{account.lastSignInAt ? formatTaipeiShort(account.lastSignInAt) : "尚未登入"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
