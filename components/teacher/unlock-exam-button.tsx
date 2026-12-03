"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Reopens a locked exam attempt after asking once more. */
export function UnlockExamButton({ attemptId, courseId }: { attemptId: string; courseId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function unlock() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/teacher/attempts/${attemptId}/unlock`, { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "解鎖失敗，請稍後再試。");
        return;
      }
      router.push(`/teacher/courses/${courseId}?tab=review`);
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>學生可以繼續作答，離開次數歸零；0 分紀錄保留為舊版本。</span>
          <button type="button" onClick={() => void unlock()} disabled={busy} className="rounded-lg bg-amber-600 px-3 py-1.5 font-medium text-white hover:bg-amber-500 disabled:opacity-60">
            {busy ? "解鎖中…" : "確定解鎖"}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-lg px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
            取消
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="rounded-lg border border-amber-400 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10">
          解鎖，讓學生繼續作答
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
