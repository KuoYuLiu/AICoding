"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Two-step delete for a problem the teacher wrote and nobody uses yet. */
export function DeleteProblemButton({ problemId, title }: { problemId: string; title: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setError(null);
    const response = await fetch(`/api/teacher/problems/${problemId}`, { method: "DELETE" }).catch(() => null);
    if (response?.ok) {
      router.refresh();
      return;
    }
    const data = (await response?.json().catch(() => ({}))) as { error?: string } | undefined;
    setError(data?.error ?? "刪除失敗");
    setConfirming(false);
  }

  const button = "rounded-md px-2.5 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
  return (
    <span className="inline-flex items-center gap-1">
      {confirming ? (
        <>
          <button type="button" onClick={() => void remove()} className={`${button} bg-rose-600 text-white hover:bg-rose-500`} aria-label={`確定刪除「${title}」`}>
            確定刪除
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={`${button} text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800`}>
            取消
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className={`${button} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10`} aria-label={`刪除「${title}」`}>
          刪除
        </button>
      )}
      {error && <span role="alert" className="text-xs text-rose-600">{error}</span>}
    </span>
  );
}
