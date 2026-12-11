"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { isPageLoadClick, percentLabel } from "@/lib/progress/progress";
import { currentFraction, endLoad, hasLoads, loadsSince, loadsVersion, startLoad, subscribeLoads } from "@/lib/progress/store";

const NAVIGATION = "navigation";
/** A page change that never finishes (a server error page, a lost connection) stops the bar after this long. */
const NAVIGATION_GIVE_UP_MS = 30_000;
/** The percent label shows only on a load slow enough to need it. */
const LABEL_AFTER_MS = 700;

/**
 * The thin bar at the top of every page while something loads: a page change, a course tab, a list read from the
 * server. It follows the bytes when the size is known and an estimate from the amount of data otherwise, and shows
 * a percent label when the load is slow, so a long wait does not look like the site froze.
 */
export function TopProgress() {
  const pathname = usePathname();
  const params = useSearchParams();
  const location = `${pathname}?${params.toString()}`;
  useSyncExternalStore(subscribeLoads, loadsVersion, () => 0);
  const active = useSyncExternalStore(subscribeLoads, hasLoads, () => false);
  const [now, setNow] = useState(0);
  const [wasActive, setWasActive] = useState(false);
  const [finishing, setFinishing] = useState(false);
  // When the last load ends, the bar runs to the end and fades out.
  if (active !== wasActive) {
    setWasActive(active);
    setFinishing(!active);
  }

  // A click on a link to another page starts the bar before the server answers.
  useEffect(() => {
    let giveUp: ReturnType<typeof setTimeout> | undefined;
    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if (!isPageLoadClick({ href: link.href, target: link.getAttribute("target"), download: link.hasAttribute("download") }, event, window.location.href)) return;
      startLoad({ key: NAVIGATION });
      clearTimeout(giveUp);
      giveUp = setTimeout(() => endLoad(NAVIGATION), NAVIGATION_GIVE_UP_MS);
    }
    // Capture phase: Next.js links cancel the browser's own navigation in their handler, which runs later.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(giveUp);
    };
  }, []);

  // The new page is on screen once the address changes; its own loading screen keeps the bar going if it streams.
  useEffect(() => {
    endLoad(NAVIGATION);
  }, [location]);

  useEffect(() => {
    if (!active) return;
    const tick = setInterval(() => setNow(Date.now()), 120);
    return () => clearInterval(tick);
  }, [active]);

  useEffect(() => {
    if (!finishing) return;
    const hide = setTimeout(() => setFinishing(false), 350);
    return () => clearTimeout(hide);
  }, [finishing]);

  if (!active && !finishing) return null;
  const fraction = currentFraction(Math.max(now, loadsSince())) ?? 1;
  const showLabel = active && now - loadsSince() >= LABEL_AFTER_MS;
  const percent = finishing ? 100 : percentLabel(fraction);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100]" data-testid="top-progress">
      <div
        role="progressbar"
        aria-label="頁面載入進度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-[3px] w-full bg-transparent"
      >
        <div
          className={`h-full bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.6)] transition-[width,opacity] duration-200 ease-out dark:bg-indigo-400 ${finishing ? "opacity-0 delay-150" : "opacity-100"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showLabel && (
        <p
          aria-live="polite"
          data-testid="top-progress-label"
          className="absolute top-16 right-3 rounded-full border border-zinc-200 bg-white/95 px-2.5 py-1 text-xs font-medium tabular-nums text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-200"
        >
          載入中 {percent}%
        </p>
      )}
    </div>
  );
}
