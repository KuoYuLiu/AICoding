"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Lets the teacher show the learning reports to students (for example when the course ends), or take them back. */
export function PublishReports({ courseId, publishedAt }: { courseId: string; publishedAt: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const published = publishedAt !== null;

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/reports`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !published }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "更新失敗，請稍後再試。");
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
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900" data-testid="publish-reports">
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium">{published ? "學生已看得到自己的學習報告" : "學生還看不到學習報告"}</p>
        <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
          {published
            ? `${new Date(publishedAt).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false })} 公佈。學生的報告只列出已公佈的成績。`
            : "通常在課程結束時公佈。公佈後每位學生可以看到自己的知識點地圖、AI 觀察與作答歷程（只含已公佈的成績）。"}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={busy}
        className={`rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-60 ${
          published
            ? "border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-500"
        }`}
      >
        {busy ? "更新中…" : published ? "收回學習報告" : "公佈學習報告給學生"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
