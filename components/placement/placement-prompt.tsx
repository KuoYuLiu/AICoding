"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** On the student home page: invites a student who has not taken the course language's placement test yet. */
export function PlacementPrompt({ courseId, languageName }: { courseId: string; languageName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function skip() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/courses/${courseId}/placement`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "skip" }) });
      if (!response.ok) {
        setError("略過失敗，請再試一次。");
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
    <div data-testid="placement-prompt" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-sm font-semibold text-indigo-950 dark:text-indigo-100">先做 {languageName} 起點檢測（約 5 分鐘）</p>
        <p className="mt-0.5 text-xs text-indigo-900/80 dark:text-indigo-200/80">不用寫程式，也不影響成績。AI 助理會依你的程度調整說明的詳細程度，少繞遠路。</p>
        {error && (
          <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Link
          href={`/courses/${courseId}/placement`}
          className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          開始檢測
        </Link>
        <button
          type="button"
          disabled={busy}
          onClick={skip}
          className="rounded-lg border border-indigo-300 px-3.5 py-2 text-sm font-medium text-indigo-800 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-60 dark:border-indigo-500/50 dark:text-indigo-200 dark:hover:bg-indigo-500/15"
        >
          略過
        </button>
      </div>
    </div>
  );
}
