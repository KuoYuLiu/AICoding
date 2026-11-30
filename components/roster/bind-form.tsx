"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const input =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

/** First sign-in: the student links this Google account to their roster entry. */
export function BindForm({ email, open }: { email: string; open: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/roster/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joinCode: form.get("joinCode"), studentNumber: form.get("studentNumber"), name: form.get("name") }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "綁定失敗，請稍後再試。");
        return;
      }
      router.refresh();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="bind-title" className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
      <h1 id="bind-title" className="text-xl font-semibold tracking-tight">
        綁定學號
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        第一次登入請輸入課程代碼、學號和姓名，把這個 Google 帳號（<span className="font-medium text-zinc-800 dark:text-zinc-200">{email}</span>）綁定到修課名單。綁定後不能自己更改。
      </p>
      {open ? (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            課程代碼
            <input name="joinCode" required autoComplete="off" autoCapitalize="characters" className={`${input} uppercase tracking-widest`} />
            <span className="mt-1 block text-xs font-normal text-zinc-500">老師在課堂上公布的 6 碼代碼。</span>
          </label>
          <label className="block text-sm font-medium">
            學號
            <input name="studentNumber" required autoComplete="off" className={input} />
          </label>
          <label className="block text-sm font-medium">
            姓名
            <input name="name" required autoComplete="name" className={input} />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
          >
            {busy ? "綁定中…" : "綁定"}
          </button>
          <p className="text-xs text-zinc-500">登入的帳號不對嗎？請按右上角「登出」，再用正確的 Google 帳號登入。</p>
        </form>
      ) : (
        <p role="status" className="mt-6 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
          老師還沒開放綁定。請等老師公布課程代碼後，重新整理這個頁面。
        </p>
      )}
    </section>
  );
}
