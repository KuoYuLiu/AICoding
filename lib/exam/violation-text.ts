/** What the student is told when a violation is counted (components/workspace/exam-guard.tsx). */

/** Leaving the screen, likely-pasted text, and the integrity checks: the kinds that count (LEAVE_KINDS). */
export type WarningKind = "hidden" | "blur" | "fullscreen_exit" | "paste" | "tamper" | "automation";

export const WARNING_TITLES: Record<WarningKind, (noun: string) => string> = {
  hidden: (noun) => `你離開了${noun}畫面`,
  blur: (noun) => `你離開了${noun}畫面`,
  fullscreen_exit: () => "你離開了全螢幕",
  paste: () => "偵測到疑似貼上的文字",
  tamper: () => "偵測到禁止複製貼上的功能被關閉",
  automation: () => "偵測到自動化程式在操作",
};

/** The warning's text: what was counted, what was put back, and how many violations are left before the lock. */
export function warningText({ kind, leaveCount, leaveLimit, reverted, noun }: { kind: WarningKind; leaveCount: number; leaveLimit: number; reverted: boolean; noun: string }): string {
  const remaining = Math.max(0, leaveLimit - leaveCount);
  const back = reverted
    ? kind === "paste"
      ? "疑似貼上的內容已移除，回到出現前的狀態。"
      : "程式已回到異常發生前的狀態。"
    : "";
  const stay = kind === "hidden" || kind === "blur" || kind === "fullscreen_exit" ? `${noun}畫面要一直保持在最前面。` : kind === "tamper" ? "請停用瀏覽器外掛後重新整理。" : "";
  const left = remaining > 0 ? `還可違規 ${remaining} 次；達到 ${leaveLimit} 次時本題會鎖定，不能再作答與提交，並以 0 分計。` : "";
  return `已記錄第 ${leaveCount} 次違規（上限 ${leaveLimit} 次）。${back}${stay}${left}`;
}

