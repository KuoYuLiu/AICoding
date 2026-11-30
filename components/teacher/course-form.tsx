"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

export interface CourseFormValues {
  name: string;
  term: string | null;
  languageId: string;
}

/** Opens a new course, or edits one when `courseId` is given. */
export function CourseForm({ courseId, initial, languages }: { courseId?: string; initial?: CourseFormValues; languages: { id: string; name: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = { name: form.get("name"), term: form.get("term"), languageId: form.get("languageId") };
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(courseId ? `/api/teacher/courses/${courseId}` : "/api/teacher/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseId ? { action: "update", ...values } : values),
      });
      const data = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!response.ok) {
        setMessage({ tone: "error", text: data.error ?? "儲存失敗，請稍後再試。" });
        return;
      }
      if (courseId) {
        setMessage({ tone: "ok", text: "已儲存。" });
        router.refresh();
      } else if (data.id) {
        router.push(`/teacher/courses/${data.id}`);
      }
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
      <label className="block text-sm font-medium">
        課程名稱
        <input name="name" required maxLength={80} defaultValue={initial?.name} placeholder="例如：程式設計（一）" className={field} />
      </label>
      <label className="block text-sm font-medium">
        學期
        <input name="term" maxLength={20} defaultValue={initial?.term ?? ""} placeholder="例如：115-1" className={field} />
      </label>
      <label className="block text-sm font-medium">
        程式語言
        <select name="languageId" defaultValue={initial?.languageId ?? languages[0]?.id} className={field}>
          {languages.map((language) => (
            <option key={language.id} value={language.id}>
              {language.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
      >
        {busy ? "儲存中…" : courseId ? "儲存" : "開設課程"}
      </button>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm sm:col-span-4 ${message.tone === "error" ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
