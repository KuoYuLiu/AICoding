"use client";

import { useEffect, useRef, useState } from "react";
import { ProblemBody } from "@/components/workspace/problem-pane";
import type { PublicProblem } from "@/lib/problems/public";

export interface PreviewTarget {
  slug: string;
  title: string;
}

type Loaded = { status: "error"; message: string } | { status: "ready"; problem: PublicProblem };
type LoadState = { status: "loading" } | Loaded;

/**
 * Shows a problem's statement and samples in a dialog, so a teacher picking problems for an
 * assignment can read one without leaving the form or opening the full workspace.
 * Uses the public problem API, so hidden tests and the reference solution never reach it.
 */
export function ProblemPreviewDialog({ target, onClose }: { target: PreviewTarget | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Keyed by request, so opening another problem shows "loading" without resetting state in an effect.
  const [loaded, setLoaded] = useState<{ key: string; result: Loaded } | null>(null);
  const [retry, setRetry] = useState(0);
  const slug = target?.slug ?? null;
  const key = `${slug}#${retry}`;
  const state: LoadState = loaded && loaded.key === key ? loaded.result : { status: "loading" };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (slug && !dialog.open) dialog.showModal();
    if (!slug && dialog.open) dialog.close();
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    const requestKey = `${slug}#${retry}`;
    const setState = (result: Loaded) => setLoaded({ key: requestKey, result });
    fetch(`/api/problems/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as PublicProblem & { error?: string };
        if (cancelled) return;
        if (!response.ok) setState({ status: "error", message: data.error ?? "讀取題目失敗，請稍後再試。" });
        else setState({ status: "ready", problem: data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", message: "連線中斷，請檢查網路後再試一次。" });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, retry]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="problem-preview-title"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      className="m-auto max-h-[min(40rem,calc(100dvh-2rem))] w-[min(44rem,calc(100%-2rem))] flex-col rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm open:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
        <div className="min-w-0">
          <p className="text-xs font-medium text-zinc-500">題目預覽</p>
          <h2 id="problem-preview-title" className="truncate text-lg font-semibold tracking-tight">
            {target?.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          關閉
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5" aria-busy={state.status === "loading"}>
        {state.status === "loading" && <p className="mt-5 text-sm text-zinc-500">讀取題目中…</p>}
        {state.status === "error" && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
              {state.message}
            </p>
            <button
              type="button"
              onClick={() => setRetry((count) => count + 1)}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              重試
            </button>
          </div>
        )}
        {state.status === "ready" && <ProblemBody problem={state.problem} />}
      </div>
    </dialog>
  );
}
