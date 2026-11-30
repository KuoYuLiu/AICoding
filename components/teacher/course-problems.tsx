"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AssignableProblem } from "@/lib/courses/problems";

/** The teacher picks which problems of the bank this course's students see. */
export function CourseProblems({ courseId, problems }: { courseId: string; problems: AssignableProblem[] }) {
  const router = useRouter();
  const initial = problems.filter((problem) => problem.assigned).map((problem) => problem.id);
  const [selected, setSelected] = useState<Set<string>>(new Set(initial));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const dirty = selected.size !== initial.length || initial.some((id) => !selected.has(id));

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setMessage(null);
  }

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "problems", problemIds: [...selected] }),
      });
      const data = (await response.json().catch(() => ({}))) as { problemIds?: string[]; error?: string };
      if (!response.ok) {
        setMessage({ tone: "error", text: data.error ?? "儲存失敗，請稍後再試。" });
        return;
      }
      setMessage({ tone: "ok", text: `已儲存，學生看得到 ${data.problemIds?.length ?? 0} 題。` });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="course-problems" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 id="course-problems" className="text-sm font-semibold">題目</h2>
      <p className="mt-1 text-xs text-zinc-500">勾選的題目會出現在這門課學生的「我的作業」。取消勾選只會隱藏題目，學生已有的作答與成績都會保留。</p>
      {problems.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">題庫裡還沒有這個語言的題目。</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
          {problems.map((problem) => (
            <li key={problem.id} className="flex items-center justify-between gap-3 py-2.5">
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" checked={selected.has(problem.id)} onChange={() => toggle(problem.id)} className="size-4 rounded border-zinc-300 accent-indigo-600" />
                <span className="font-medium">{problem.title}</span>
              </label>
              <Link href={`/problems/${problem.slug}`} className="shrink-0 rounded-md px-2.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
                預覽
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy || !dirty}
          className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
        >
          {busy ? "儲存中…" : "儲存題目"}
        </button>
        {message && (
          <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm ${message.tone === "error" ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
            {message.text}
          </p>
        )}
      </div>
    </section>
  );
}
