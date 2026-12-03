"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CourseStaffView } from "@/lib/accounts/course-staff";

const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const ROLE_TEXT = { ADMIN: "系統管理者", TEACHER: "教師", TA: "助教", STUDENT: "學生" } as const;

/** The course's teacher adds or removes assistants. */
export function CourseStaff({ courseId, staff, assistants }: { courseId: string; staff: CourseStaffView[]; assistants: { email: string; name: string | null }[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function send(key: string, body: unknown, success: string) {
    setBusy(key);
    setMessage(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/staff`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (response.ok) {
        setMessage({ tone: "ok", text: success });
        if (key === "add") setEmail("");
        router.refresh();
      } else setMessage({ tone: "error", text: data.error ?? "操作失敗，請稍後再試。" });
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    }
    setBusy(null);
  }

  return (
    <section aria-labelledby="course-staff" className={card}>
      <h2 id="course-staff" className="text-sm font-semibold">助教</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        助教可以查看這門課、審核與確認成績、匯出成績，不能修改課程或公佈成績。帳號要先由系統管理者在「帳號管理」建立。
      </p>
      <form
        className="mt-4 flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send("add", { action: "add", email }, "已加入助教。");
        }}
      >
        <label className="flex min-w-64 flex-1 flex-col gap-1 text-sm">
          <span className="font-medium">助教的 Google 帳號</span>
          <input
            type="email"
            required
            list="assistant-accounts"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ta@gmail.com"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <datalist id="assistant-accounts">
            {assistants.map((account) => (
              <option key={account.email} value={account.email}>
                {account.name ?? ""}
              </option>
            ))}
          </datalist>
        </label>
        <button type="submit" disabled={busy !== null} className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60">
          {busy === "add" ? "加入中…" : "加入助教"}
        </button>
      </form>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-3 text-sm ${message.tone === "error" ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
          {message.text}
        </p>
      )}
      {staff.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">這門課還沒有助教。</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800" data-testid="course-staff-list">
          {staff.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
              <span>
                <span className="font-medium">{member.name ?? member.email}</span>
                <span className="ml-2 text-zinc-500">{member.email}</span>
                {member.role !== "TA" && <span className="ml-2 text-xs text-zinc-500">（{ROLE_TEXT[member.role]}帳號）</span>}
              </span>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void send(`remove-${member.userId}`, { action: "remove", userId: member.userId }, "已移除助教。")}
                className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {busy === `remove-${member.userId}` ? "移除中…" : "移除"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
