"use client";

import { useEffect, useState } from "react";
import { DEFAULT_EXPECTED_MS, estimatedFraction, percentLabel } from "@/lib/progress/progress";
import { endLoad, startLoad } from "@/lib/progress/store";

/**
 * A progress bar in place of content that is loading. With `fraction` it shows the measured progress; without it,
 * an estimate from `expectedMs` (longer for more data). `track` also keeps the bar at the top of the page going while
 * this is on screen, for a page's loading screen that shows after the address already changed.
 */
export function LoadingProgress({
  label = "載入中",
  detail,
  fraction,
  expectedMs = DEFAULT_EXPECTED_MS,
  track = false,
  className = "",
}: {
  label?: string;
  detail?: string;
  fraction?: number | null;
  expectedMs?: number;
  track?: boolean;
  className?: string;
}) {
  // Time on screen, counted in the browser: the page may be rendered ahead on the server.
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = performance.now();
    const tick = setInterval(() => setElapsed(performance.now() - startedAt), 150);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!track) return;
    const key = startLoad({ expectedMs });
    return () => endLoad(key);
  }, [track, expectedMs]);

  const shown = typeof fraction === "number" ? fraction : estimatedFraction(elapsed, expectedMs);
  const percent = percentLabel(shown);
  return (
    <div role="status" aria-busy="true" data-testid="loading-progress" className={`mx-auto w-full max-w-sm ${className}`}>
      <div className="flex items-baseline justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-400">
        <span>
          {label}…{detail && <span className="ml-1 text-xs text-zinc-500">{detail}</span>}
        </span>
        <span className="text-xs tabular-nums text-zinc-500">{percent}%</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full rounded-full bg-indigo-600 transition-[width] duration-200 ease-out dark:bg-indigo-400" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** A page's loading screen: the bar in the middle of the page, and the top bar kept going until the page arrives. */
export function PageLoading({ label = "頁面載入中" }: { label?: string }) {
  return (
    <div className="px-4 py-24">
      <LoadingProgress label={label} track />
    </div>
  );
}
