"use client";

import { formatTaipeiShort } from "@/lib/format/time";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { WARNING_TITLES, warningText, type WarningKind } from "@/lib/exam/violation-text";

export type { WarningKind };

type LeaveKind = Extract<WarningKind, "hidden" | "blur" | "fullscreen_exit">;

/** Client-side debounce; the server debounces too. */
const DEBOUNCE_MS = 2_000;

async function enterFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch {
    // Some browsers (iOS Safari) have no full screen; leaving the tab is still detected.
  }
}

/**
 * Exam mode for one attempt: the student starts in full screen, and every time they switch tab or
 * window or leave full screen the server records it. At the limit the attempt is locked with 0 points.
 */
const formatEnd = formatTaipeiShort;

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** A violation found outside this guard (likely-pasted text, an integrity check), to warn about here. */
export interface ViolationNotice {
  /** Changes for every new notice. */
  id: number;
  kind: WarningKind;
  /** What the server counted; missing when it has not answered (yet). */
  leaveCount?: number;
  /** The code (or message box) was put back to before the anomaly. */
  reverted: boolean;
}

/**
 * `isExam` false: homework where the teacher limited leaving the screen; the same rules, homework words.
 * `onLeave`: the student left the screen; returns whether the code was put back to before (lib/attempts/revert.ts).
 * `onLocked`: the attempt reached the limit (the page shows the lock and reloads).
 */
export function ExamGuard({
  attemptId,
  leaveLimit,
  endsAt,
  initialLeaveCount,
  isExam = true,
  notice = null,
  onLeave,
  onLocked,
}: {
  attemptId: string;
  leaveLimit: number;
  endsAt: string | null;
  initialLeaveCount: number;
  isExam?: boolean;
  notice?: ViolationNotice | null;
  onLeave?: () => boolean;
  onLocked?: () => void;
}) {
  const noun = isExam ? "考試" : "作答";
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [leaveCount, setLeaveCount] = useState(initialLeaveCount);
  // Counted elsewhere (pasting, the integrity checks) and shown after a refresh.
  const [seenInitial, setSeenInitial] = useState(initialLeaveCount);
  if (initialLeaveCount !== seenInitial) {
    setSeenInitial(initialLeaveCount);
    setLeaveCount((current) => Math.max(current, initialLeaveCount));
  }
  const [warning, setWarning] = useState<{ kind: WarningKind; reverted: boolean } | null>(null);
  // A violation found elsewhere: warn here, with the count the server gave.
  const [seenNotice, setSeenNotice] = useState<number | null>(null);
  if (notice && notice.id !== seenNotice) {
    setSeenNotice(notice.id);
    if (typeof notice.leaveCount === "number") setLeaveCount((current) => Math.max(current, notice.leaveCount ?? 0));
    setWarning({ kind: notice.kind, reverted: notice.reverted });
  }
  const lastReport = useRef(0);
  const active = useRef(false);
  const returnButton = useRef<HTMLButtonElement>(null);
  const [now, setNow] = useState<number | null>(null);
  const callbacks = useRef({ onLeave, onLocked });
  useEffect(() => {
    callbacks.current = { onLeave, onLocked };
  });

  // Count down to the end time; from then on the page reloads every few seconds until the server
  // (whose clock decides) has finished the attempt and this guard goes away.
  useEffect(() => {
    if (!endsAt) return;
    const end = new Date(endsAt).getTime();
    let lastRefresh = 0;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= end && current - lastRefresh >= 5_000) {
        lastRefresh = current;
        active.current = false;
        router.refresh();
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endsAt, router]);
  const remainingTime = endsAt && now !== null ? new Date(endsAt).getTime() - now : null;

  const report = useCallback(
    async (kind: LeaveKind) => {
      if (!active.current) return;
      const now = Date.now();
      if (now - lastReport.current < DEBOUNCE_MS) return;
      lastReport.current = now;
      const reverted = callbacks.current.onLeave?.() ?? false;
      setWarning({ kind, reverted });
      try {
        const response = await fetch(`/api/attempts/${attemptId}/leave`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind }),
        });
        const data = (await response.json().catch(() => ({}))) as { leaveCount?: number; locked?: boolean };
        if (typeof data.leaveCount === "number") setLeaveCount(data.leaveCount);
        if (data.locked) {
          active.current = false;
          setWarning(null);
          callbacks.current.onLocked?.();
          router.refresh();
        }
      } catch {
        // Offline: the warning still shows; the server counts what reaches it.
      }
    },
    [attemptId, router],
  );

  useEffect(() => {
    if (!started) return;
    active.current = true;
    // One leave per time away: the events below and the check every second all mark it, so
    // a switch that fires several of them (or none: some window managers send no blur) counts once.
    let away = false;
    const leaveOnce = (kind: LeaveKind) => {
      if (away) return;
      away = true;
      void report(kind);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leaveOnce("hidden");
    };
    const onBlur = () => leaveOnce("blur");
    const onFocus = () => {
      away = false;
    };
    // The exam page must stay in front: another window on top takes the focus away from it.
    const watchFocus = setInterval(() => {
      if (document.visibilityState === "hidden") leaveOnce("hidden");
      else if (!document.hasFocus()) leaveOnce("blur");
      else away = false;
    }, 1_000);
    const onFullscreen = () => {
      if (!document.fullscreenElement) void report("fullscreen_exit");
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      active.current = false;
      clearInterval(watchFocus);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreen);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [started, report]);

  useEffect(() => {
    if (warning) returnButton.current?.focus();
  }, [warning]);

  if (!started) {
    return (
      <div role="dialog" aria-modal="true" aria-labelledby="exam-start-title" className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900">
          <p className="text-xs font-semibold tracking-wide text-amber-700 dark:text-amber-300">{isExam ? "考試模式" : "作答限制"}</p>
          <h2 id="exam-start-title" className="mt-1 text-lg font-semibold">開始前請先閱讀</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            <li>作答會以全螢幕進行，只能使用這個畫面的編輯器與 AI 助理。</li>
            <li>{noun}畫面要一直保持在最前面：切換分頁、切到其他視窗、被其他視窗蓋住或離開全螢幕，都算違規一次；用外掛等方式貼上文字、關閉禁止複製貼上，或用自動化程式（代理 AI）操作，也各算一次。</li>
            <li>
              最多可違規 <strong>{leaveLimit}</strong> 次。每次違規會跳出警示，程式回到異常發生前的狀態（疑似貼上的內容會被移除）；達到上限時本題鎖定，不能再作答與提交，並以 0 分計。
            </li>
            {endsAt && (
              <li>
                {isExam ? "考試" : "作業"}在 <strong>{formatEnd(endsAt)}</strong> {isExam ? "結束" : "截止"}，時間到會自動送出，依當時提交的結果評分。
              </li>
            )}
            {leaveCount > 0 && (
              <li>
                你已違規 <strong data-testid="exam-leave-count">{leaveCount}</strong> 次，還可違規 {Math.max(0, leaveLimit - leaveCount)} 次。
              </li>
            )}
          </ul>
          <button
            type="button"
            autoFocus
            onClick={() => {
              void enterFullscreen();
              setStarted(true);
            }}
            className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {leaveCount > 0 ? `繼續${noun}` : `開始${noun}`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="pointer-events-none fixed bottom-3 left-3 z-40 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900 shadow dark:bg-amber-500/20 dark:text-amber-200" data-testid="exam-badge">
        {isExam ? "考試模式" : "作答限制"} · 違規 {leaveCount} / {leaveLimit} 次
        {remainingTime !== null && <span data-testid="exam-remaining"> · 剩 {formatRemaining(remainingTime)}</span>}
      </div>
      {warning && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="exam-warning-title" aria-describedby="exam-warning-text" data-testid="violation-warning" className="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900">
            <h2 id="exam-warning-title" className="text-lg font-semibold text-rose-700 dark:text-rose-300">
              {WARNING_TITLES[warning.kind](noun)}
            </h2>
            <p id="exam-warning-text" className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {warningText({ kind: warning.kind, leaveCount, leaveLimit, reverted: warning.reverted, noun })}
            </p>
            <button
              ref={returnButton}
              type="button"
              onClick={() => {
                void enterFullscreen();
                setWarning(null);
              }}
              className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {`我知道了，回到${noun}`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
