"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { MythicOverview } from "@/lib/companion/settlement";
import { BASE_PROBLEMS, MIN_PLANNED_PROBLEMS } from "@/lib/companion/xp";

const field =
  "w-20 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm tabular-nums outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950";
const secondary =
  "rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";
const primary =
  "rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50";

async function call(courseId: string, method: "PUT" | "POST", body: unknown): Promise<string | null> {
  try {
    const response = await fetch(`/api/teacher/courses/${courseId}/mythic`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) return null;
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    return data.error ?? "儲存失敗，請稍後再試。";
  } catch {
    return "連線中斷，請檢查網路後再試一次。";
  }
}

const Alert = ({ text }: { text: string }) => (
  <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
    {text}
  </p>
);

/** The term's planned number of problems and how much each exam counts. Read-only for assistants and after the settlement. */
export function MythicSettings({ courseId, exams, plannedProblems, editable }: { courseId: string; exams: MythicOverview["exams"]; plannedProblems: number | null; editable: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const planned = String(form.get("planned") ?? "").trim();
    setBusy(true);
    const error = await call(courseId, "PUT", {
      plannedProblems: planned === "" ? null : Number(planned),
      weights: Object.fromEntries(exams.map((exam) => [exam.id, Number(form.get(`weight-${exam.id}`))])),
    });
    setBusy(false);
    setMessage(error ? { error: true, text: error } : { error: false, text: "已儲存" });
    if (!error) router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4" data-testid="mythic-settings">
      <div>
        <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
          本學期預計作業題數
          <input name="planned" type="number" min={MIN_PLANNED_PROBLEMS} max={BASE_PROBLEMS} step={1} defaultValue={plannedProblems ?? ""} placeholder={String(BASE_PROBLEMS)} disabled={!editable} className={field} />題
        </label>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          進化門檻以整學期 {BASE_PROBLEMS} 題設計（成長 1,000、完全體 4,000 經驗值）。題數較少時填在這裡，門檻會等比例降低；已經進化的學生不受影響。
        </p>
      </div>
      {exams.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">各場考試的權重</legend>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">例如期中 4、期末 6。填 0 表示不計入，例如練習用的模擬考。</p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {exams.map((exam) => (
              <label key={exam.id} className="flex items-center gap-2 text-sm">
                {exam.title}
                <input name={`weight-${exam.id}`} type="number" min={0} max={10} step={1} required defaultValue={exam.weight} disabled={!editable} className={field} />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {editable && (
        <div className="flex items-center gap-3">
          <button type="submit" disabled={busy} className={secondary}>
            {busy ? "儲存中…" : "儲存設定"}
          </button>
          {message && !message.error && (
            <span role="status" className="text-sm text-emerald-700 dark:text-emerald-300">
              {message.text}
            </span>
          )}
        </div>
      )}
      {message?.error && <Alert text={message.text} />}
    </form>
  );
}

/** Settles the class after the teacher has read the names once more. */
export function SettleMythic({ courseId, chosen, disabled }: { courseId: string; chosen: { companionId: string; name: string }[]; disabled: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function settle() {
    setBusy(true);
    const problem = await call(courseId, "POST", { action: "settle", expected: chosen.map((item) => item.companionId) });
    setBusy(false);
    setError(problem);
    if (!problem) {
      setConfirming(false);
      router.refresh();
    }
  }

  if (!confirming) {
    return (
      <button type="button" disabled={disabled} onClick={() => setConfirming(true)} className={primary}>
        結算神獸
      </button>
    );
  }
  return (
    <div role="group" aria-label="確認結算" className="w-full rounded-lg border border-indigo-300 bg-indigo-50 p-4 text-sm dark:border-indigo-500/40 dark:bg-indigo-500/10">
      <p className="font-medium">確定結算？以下 {chosen.length} 位學生會成為神獸級完全體：</p>
      <p className="mt-1">{chosen.map((item) => item.name).join("、")}</p>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">每門課只能結算一次，結算後不能收回，也不能再改權重和題數。</p>
      <div className="mt-3 flex gap-2">
        <button type="button" autoFocus disabled={busy} onClick={() => void settle()} className={primary}>
          {busy ? "結算中…" : "確定結算"}
        </button>
        <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={secondary}>
          先不要
        </button>
      </div>
      {error && <Alert text={error} />}
    </div>
  );
}

export function GrantMythic({ courseId, companionId, name }: { courseId: string; companionId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={busy}
        aria-label={`補發神獸給${name}`}
        onClick={async () => {
          setBusy(true);
          const problem = await call(courseId, "POST", { action: "grant", companionId });
          setBusy(false);
          setError(problem);
          if (!problem) router.refresh();
        }}
        className="rounded-lg border border-indigo-300 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-60 dark:border-indigo-500/50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
      >
        補發
      </button>
      {error && <Alert text={error} />}
    </>
  );
}
