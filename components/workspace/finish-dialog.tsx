"use client";

import { useEffect, useRef, useState } from "react";
import type { FinishCheck } from "@/lib/attempts/finish-check";

interface FinishDialogProps {
  open: boolean;
  /** Where the attempt stands on 提交測試 (lib/attempts/finish-check.ts). */
  check: FinishCheck;
  /** Whether the latest submission passed every hidden test (it is what finishing goes by, even when outdated). */
  lastPassed: boolean;
  attemptId: string;
  onClose: () => void;
  onFinished: () => void;
  /** Closes the dialog and runs 提交測試 on the current code. */
  onSubmitNow: () => void;
  /** A self-study review problem: not graded on its own, it counts toward the original problem. */
  review?: boolean;
  /** Reflection questions not answered yet (lib/attempts/finish-check.ts); warned about once the tests passed. */
  reflectionLeft?: number;
}

interface DialogText {
  title: string;
  body: string[];
  confirm: string;
}

function dialogText(check: FinishCheck, lastPassed: boolean, review: boolean, reflectionLeft: number): DialogText {
  // What finishing now records: the latest submission decides, whatever the editor holds.
  const willPass = lastPassed && check !== "none";
  const incomplete = review
    ? "沒有完成的複習題，原來那一題的「語法理解」與「學習反饋」最多只能拿到「發展中」。離開後就不能再回來做這一題。"
    : "現在結束會以「未完成」送交評分，「學習反饋」面向記 1 分，其他面向照常評分。結束後就不能再修改，也不開放重做。";
  switch (check) {
    case "running":
      return { title: "提交測試還在進行中", body: ["請等測試結果出來，再決定要不要結束作答。"], confirm: review ? "仍要離開" : "仍要結束" };
    case "none":
      return {
        title: review ? "複習題還沒做提交測試" : "這題還沒做提交測試",
        body: ["只按「執行」不算完成，要按「提交測試」用隱藏測資檢查，全部通過才算完成。", incomplete],
        confirm: review ? "仍要離開" : "仍要結束",
      };
    case "outdated":
      return {
        title: "程式改過後還沒重新提交",
        body: willPass
          ? ["上一次提交測試全部通過，但之後又改了程式。結束時看的是上一次提交的結果，建議先重新提交，確認改過的程式仍然全部通過。"]
          : ["上一次提交測試沒有全部通過，之後改過的程式還沒提交。建議先提交測試看看改過的程式能不能通過。", incomplete],
        confirm: willPass ? (review ? "完成複習" : "結束並送交") : review ? "仍要離開" : "仍要結束",
      };
    case "failed":
      return review
        ? { title: "複習題還沒通過，確定要離開嗎？", body: [incomplete], confirm: "仍要離開" }
        : { title: "測資還沒全部通過，確定要結束嗎？", body: [incomplete], confirm: "仍要結束" };
    case "passed":
      if (!review && reflectionLeft > 0)
        return {
          title: `還有 ${reflectionLeft} 個回顧問題沒回答`,
          body: [
            "AI 助理的回顧問題會計入「學習反饋」分數，沒回答的問題會讓這個面向分數比較低。",
            "確定要現在結束嗎？結束後就不能再和 AI 助理對話。",
          ],
          confirm: "結束並送交",
        };
      return review
        ? { title: "完成複習，回到原來的題目？", body: ["複習的過程會一起算進原來那一題的「語法理解」與「學習反饋」。"], confirm: "完成複習" }
        : {
            title: "結束作答並送交評分？",
            body: ["結束後就不能再修改程式或和 AI 助理對話。AI 會依五個面向評量你的解題過程，老師確認後才會公佈成績。"],
            confirm: "結束並送交",
          };
  }
}

/**
 * Confirms ending the attempt. Ending locks the editor and sends the work to grading; before that it warns
 * when 提交測試 was not done (or not redone after an edit), since finishing goes by the latest submission.
 */
export function FinishDialog({ open, check, lastPassed, attemptId, onClose, onFinished, onSubmitNow, review = false, reflectionLeft = 0 }: FinishDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = dialogText(check, lastPassed, review, reflectionLeft);
  const reflecting = check === "passed" && !review && reflectionLeft > 0;
  const ok = check === "passed" && !reflecting;
  // Offer to submit first whenever the current code has no submission result yet.
  const offerSubmit = check === "none" || check === "outdated";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/attempts/${attemptId}/finish`, { method: "POST" });
      if (!response.ok && response.status !== 409) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "送出失敗，請稍後再試。");
        return;
      }
      onFinished();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="finish-title"
      aria-describedby="finish-body"
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="p-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className={`grid size-10 shrink-0 place-items-center rounded-full text-lg ${
              ok ? "bg-emerald-50 dark:bg-emerald-500/15" : "bg-amber-50 dark:bg-amber-500/15"
            }`}
          >
            {ok ? "✓" : "!"}
          </span>
          <div>
            <h2 id="finish-title" className="text-base font-semibold">
              {text.title}
            </h2>
            <div id="finish-body" className="mt-2 space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {text.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          {reflecting ? "回去回答" : "繼續作答"}
        </button>
        <button
          type="button"
          onClick={() => void confirm()}
          disabled={busy || check === "running"}
          className={
            offerSubmit
              ? "flex items-center gap-2 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/40 dark:bg-zinc-800 dark:text-rose-300 dark:hover:bg-rose-500/10"
              : `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-white shadow-sm transition disabled:opacity-60 ${
                  ok ? "bg-indigo-600 hover:bg-indigo-500" : "bg-rose-600 hover:bg-rose-500"
                }`
          }
        >
          {busy && <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
          {text.confirm}
        </button>
        {offerSubmit && (
          <button
            type="button"
            onClick={onSubmitNow}
            disabled={busy}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
          >
            先提交測試
          </button>
        )}
      </div>
    </dialog>
  );
}
