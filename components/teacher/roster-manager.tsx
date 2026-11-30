"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import type { RosterView } from "@/lib/roster/repository";

const button =
  "rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60";
const primary = `${button} bg-indigo-600 text-white shadow-sm hover:bg-indigo-500`;
const secondary = `${button} border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`;
const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

function time(iso: string): string {
  return new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

type Message = { tone: "ok" | "error"; text: string; lines?: { line: number; message: string }[] };

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as Record<string, unknown> };
  } catch {
    return { ok: false, data: { error: "連線中斷，請檢查網路後再試一次。" } };
  }
}

export function RosterManager({ courseId, entries, joinCode }: { courseId: string; entries: RosterView[]; joinCode: string | null }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  async function run(key: string, url: string, body: unknown, success: (data: Record<string, unknown>) => string | null) {
    setBusy(key);
    setMessage(null);
    const { ok, data } = await post(url, body);
    if (ok) {
      const text = success(data);
      if (text) setMessage({ tone: "ok", text });
      router.refresh();
    } else {
      setMessage({ tone: "error", text: typeof data.error === "string" ? data.error : "操作失敗，請稍後再試。", lines: Array.isArray(data.lines) ? (data.lines as Message["lines"]) : undefined });
    }
    setBusy(null);
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setText(await file.text());
    event.target.value = "";
  }

  const importRoster = () =>
    run("import", `/api/teacher/courses/${courseId}`, { action: "import", text }, (data) => {
      setText("");
      return `匯入完成：新增 ${data.created} 位、更新姓名 ${data.updated} 位、未變動 ${data.unchanged} 位。`;
    });

  return (
    <div className="space-y-6">
      {message && (
        <div
          role={message.tone === "error" ? "alert" : "status"}
          className={`rounded-lg px-4 py-3 text-sm ${message.tone === "error" ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"}`}
        >
          <p>{message.text}</p>
          {message.lines && (
            <ul className="mt-1 list-disc pl-5">
              {message.lines.slice(0, 10).map((item) => (
                <li key={item.line}>
                  第 {item.line} 行：{item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="join-code" className={card}>
          <h2 id="join-code" className="text-sm font-semibold">課程代碼</h2>
          {joinCode ? (
            <>
              <p data-testid="join-code" className="mt-3 font-mono text-3xl font-semibold tracking-[0.3em]">
                {joinCode}
              </p>
              <p className="mt-2 text-xs text-zinc-500">只在課堂上公布。學生輸入這組代碼就會加入這門課。換新代碼後，舊代碼立刻失效，已綁定的學生不受影響。</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">還沒有代碼，學生目前無法綁定。</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={busy !== null} onClick={() => run("code", `/api/teacher/courses/${courseId}`, { action: "join_code", mode: "generate" }, () => null)}>
              {joinCode ? "換新代碼" : "產生代碼，開放綁定"}
            </button>
            {joinCode && (
              <button type="button" className={secondary} disabled={busy !== null} onClick={() => run("code", `/api/teacher/courses/${courseId}`, { action: "join_code", mode: "clear" }, () => "已關閉綁定。")}>
                關閉綁定
              </button>
            )}
          </div>
        </section>

        <section aria-labelledby="import" className={card}>
          <h2 id="import" className="text-sm font-semibold">匯入名單</h2>
          <p className="mt-1 text-xs text-zinc-500">每行一位：學號,姓名（也可以直接從 Excel 複製兩欄貼上）。已存在的學號會更新姓名，不在這次名單上的學生不會被刪除。</p>
          <label className="mt-3 block">
            <span className="sr-only">名單內容</span>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={6}
              placeholder={"學號,姓名\nB11200001,王小明\nB11200002,陳小華"}
              className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm shadow-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={primary} disabled={busy !== null || !text.trim()} onClick={importRoster}>
              {busy === "import" ? "匯入中…" : "匯入"}
            </button>
            <label className={`${secondary} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-indigo-600`}>
              選擇 CSV 檔
              <input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={readFile} className="sr-only" />
            </label>
          </div>
        </section>
      </div>

      <section aria-labelledby="students" className="space-y-3">
        <h2 id="students" className="text-sm font-semibold">學生</h2>
        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">名單是空的</p>
            <p className="mt-1 text-sm text-zinc-500">先在上面匯入學號和姓名。</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">學號</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">姓名</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">綁定的 Google 帳號</th>
                  <th scope="col" className="px-4 py-2.5 font-medium"><span className="sr-only">動作</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {entries.map((entry) => (
                  <tr key={entry.id} data-testid="roster-row">
                    <td className="px-4 py-3 font-mono tabular-nums">{entry.studentNumber}</td>
                    <td className="px-4 py-3">{entry.name}</td>
                    <td className="px-4 py-3">
                      {entry.boundEmail ? (
                        <>
                          <p>{entry.boundEmail}</p>
                          {entry.boundAt && <p className="text-xs text-zinc-500">{time(entry.boundAt)} 綁定</p>}
                        </>
                      ) : (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">尚未綁定</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {entry.boundEmail ? (
                        <button
                          type="button"
                          className="rounded-md px-2.5 py-1.5 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-60 dark:text-rose-300 dark:hover:bg-rose-500/15"
                          disabled={busy !== null}
                          aria-label={`解除 ${entry.studentNumber} ${entry.name} 的綁定`}
                          onClick={() => run(entry.id, `/api/teacher/courses/${courseId}/roster/${entry.id}`, { action: "unbind" }, () => `已解除 ${entry.studentNumber} 的綁定，學生可以重新綁定。`)}
                        >
                          解除綁定
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="rounded-md px-2.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 disabled:opacity-60 dark:text-zinc-400 dark:hover:bg-zinc-800"
                          disabled={busy !== null}
                          aria-label={`從名單移除 ${entry.studentNumber} ${entry.name}`}
                          onClick={() => run(entry.id, `/api/teacher/courses/${courseId}/roster/${entry.id}`, { action: "remove" }, () => `已從名單移除 ${entry.studentNumber}。`)}
                        >
                          移除
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
