"use client";

import { useState, type FormEvent } from "react";
import { PLATFORM_OPTIONS, STUDENT_COUNT_OPTIONS } from "@/lib/trial-requests/parse";

const FIELD =
  "min-h-11 w-full rounded-[10px] border border-[var(--aw-line)] bg-[var(--aw-bg)] px-3 py-2.5 text-[15px] font-normal text-[var(--aw-ink)] placeholder:text-[var(--aw-muted)]";
const LABEL = "flex flex-col gap-1.5 text-sm font-bold text-[var(--aw-ink)]";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

/** The school trial request form; requests are kept for administrators (app/api/trial-requests). */
export function TrialForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/trial-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setStatus({ kind: "error", message: data.error ?? "送出失敗，請稍後再試。" });
        return;
      }
      form.reset();
      setStatus({ kind: "sent" });
    } catch {
      setStatus({ kind: "error", message: "網路連線失敗，請稍後再試。" });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="flex flex-col gap-3 rounded-[20px] border border-[var(--aw-line)] bg-[var(--aw-panel)] p-7">
        <p className="text-lg font-bold text-[var(--aw-ink)]">已收到您的申請，謝謝！</p>
        <p className="text-[15px] leading-relaxed text-[var(--aw-muted)]">我們會用您留下的 Email 與您聯繫，安排說明與試辦。</p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="self-start rounded-[10px] border border-[var(--aw-line)] px-4 py-2 text-sm font-bold text-[var(--aw-ink)] hover:bg-[var(--aw-soft)]"
        >
          再送一份申請
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="relative grid grid-cols-1 gap-4 rounded-[20px] border border-[var(--aw-line)] bg-[var(--aw-panel)] p-6 sm:grid-cols-2 sm:p-7"
    >
      <label className={LABEL}>
        學校名稱
        <input name="school" required maxLength={100} placeholder="例如：○○大學" className={FIELD} />
      </label>
      <label className={LABEL}>
        系所或單位<span className="sr-only">（選填）</span>
        <input name="department" maxLength={100} className={FIELD} />
      </label>
      <label className={LABEL}>
        聯絡人姓名
        <input name="contactName" required maxLength={100} autoComplete="name" className={FIELD} />
      </label>
      <label className={LABEL}>
        職稱<span className="sr-only">（選填）</span>
        <input name="jobTitle" maxLength={100} placeholder="例如：助理教授" className={FIELD} />
      </label>
      <label className={`${LABEL} sm:col-span-2`}>
        學校 Email
        <input name="email" type="email" required maxLength={100} autoComplete="email" className={FIELD} />
      </label>
      <label className={LABEL}>
        想使用的平台
        <select name="platform" defaultValue="coding" className={FIELD}>
          {PLATFORM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className={LABEL}>
        預計學生人數
        <select name="studentCount" defaultValue="under50" className={FIELD}>
          {STUDENT_COUNT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className={`${LABEL} sm:col-span-2`}>
        課程與需求<span className="sr-only">（選填）</span>
        <textarea name="message" rows={3} maxLength={1000} placeholder="例如：大一程式設計，每週一份作業" className={FIELD} />
      </label>
      {/* People never see or fill this; bots that fill every field are dropped (lib/trial-requests/parse.ts). */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          網站
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.kind === "error" && (
        <p role="alert" className="text-sm font-bold text-[var(--aw-coral)] sm:col-span-2">
          {status.message}
        </p>
      )}
      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="min-h-12 rounded-xl bg-[var(--aw-navy)] text-base font-bold text-[#fff6ec] hover:brightness-110 disabled:opacity-70 sm:col-span-2"
      >
        {status.kind === "sending" ? "送出中…" : "送出申請"}
      </button>
      <p className="text-xs leading-relaxed text-[var(--aw-muted)] sm:col-span-2">
        您填寫的資料只用來聯繫試用事宜，不會公開，也不會提供給 AI。
      </p>
    </form>
  );
}
