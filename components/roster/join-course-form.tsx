"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const input =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

/**
 * The student joins a course: the join code picks the course, student number and name the roster entry.
 * A student who has bound a number already (identity) types the code alone; the fields come back only
 * when they choose to join under another number or name.
 */
export function JoinCourseForm({ email, first, identity }: { email: string; first: boolean; identity?: { studentNumber: string; name: string } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(!identity);
  const codeOnly = Boolean(identity) && !manual;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/roster/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(codeOnly ? { joinCode: form.get("joinCode") } : { joinCode: form.get("joinCode"), studentNumber: form.get("studentNumber"), name: form.get("name") }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "加入失敗，請稍後再試。");
        return;
      }
      // First the companion, then the placement test of the course language (each page skips itself when already done).
      const membership = (await response.json().catch(() => ({}))) as { courseId?: string };
      if (membership.courseId) router.push(`/courses/${membership.courseId}/companion?from=join`);
      else router.refresh();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-medium">
        課程代碼
        <input name="joinCode" required autoComplete="off" autoCapitalize="characters" className={`${input} uppercase tracking-widest`} />
        <span className="mt-1 block text-xs font-normal text-zinc-500">老師在課堂上公布的 6 碼代碼。</span>
      </label>
      {codeOnly && identity ? (
        <p data-testid="join-identity" className="rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
          以學號 <span className="font-medium text-zinc-900 dark:text-zinc-100">{identity.studentNumber}</span>、姓名{" "}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{identity.name}</span> 加入，不用再輸入。
        </p>
      ) : (
        <>
          <label className="block text-sm font-medium">
            學號
            <input name="studentNumber" required autoComplete="off" className={input} />
          </label>
          <label className="block text-sm font-medium">
            姓名
            <input name="name" required autoComplete="name" className={input} />
          </label>
        </>
      )}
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
        {busy ? "加入中…" : "加入課程"}
      </button>
      {identity && (
        <button
          type="button"
          onClick={() => {
            setManual(!manual);
            setError(null);
          }}
          className="text-sm text-indigo-700 underline-offset-2 outline-none hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-300"
        >
          {manual ? "改回只輸入課程代碼" : "這門課名單上的學號或姓名不同？改用學號和姓名加入"}
        </button>
      )}
    </form>
  );

  if (!first) {
    return (
      <details className="group rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <summary className="cursor-pointer rounded-xl px-5 py-3 text-sm font-medium text-indigo-700 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-300">
          加入其他課程
        </summary>
        <div className="max-w-md px-5 pb-5">
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">名單上有你學號和姓名的課程會自動出現。課程沒出現時，輸入老師公布的課程代碼加入。</p>
          {form}
        </div>
      </details>
    );
  }

  return (
    <section aria-labelledby="join-title" className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
      <h1 id="join-title" className="text-xl font-semibold tracking-tight">
        加入課程
      </h1>
      <p className="mt-2 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        請輸入課程代碼、學號和姓名，把這個 Google 帳號（<span className="font-medium text-zinc-800 dark:text-zinc-200">{email}</span>）綁定到課程名單。綁定後不能自己更改；之後其他課程的名單上有你的學號和姓名，也會自動加入。
      </p>
      {form}
      <p className="mt-4 text-xs text-zinc-500">登入的帳號不對嗎？請按右上角「登出」，再用正確的 Google 帳號登入。</p>
    </section>
  );
}
