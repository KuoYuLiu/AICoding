"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import type { MaterialKindName, MaterialView } from "@/lib/courses/materials";

const LIMITS = { textChars: 30_000, pdfMb: 4 };

type Message = { tone: "ok" | "error"; text: string };

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

/** The teacher adds notes and links that students see and the AI assistant uses when guiding. */
export function CourseMaterials({ courseId, materials }: { courseId: string; materials: MaterialView[] }) {
  const router = useRouter();
  const ids = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<MaterialKindName>("TEXT");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState<"save" | "file" | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  function reset() {
    setTitle("");
    setUrl("");
    setContent("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function readFile(file: File) {
    setMessage(null);
    if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
    const name = file.name.toLowerCase();
    if (name.endsWith(".txt") || name.endsWith(".md")) {
      const text = await file.text();
      setContent(text.slice(0, LIMITS.textChars));
      if (text.length > LIMITS.textChars) setMessage({ tone: "error", text: `檔案超過 ${LIMITS.textChars.toLocaleString("en-US")} 字，只讀入前面部分，請分成幾份上傳。` });
      return;
    }
    if (!name.endsWith(".pdf")) {
      setMessage({ tone: "error", text: "只支援 .txt、.md 或 .pdf 檔。" });
      return;
    }
    if (file.size > LIMITS.pdfMb * 1024 * 1024) {
      setMessage({ tone: "error", text: `PDF 最大 ${LIMITS.pdfMb} MB，請分割檔案或改用貼上文字。` });
      return;
    }
    setBusy("file");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch(`/api/teacher/courses/${courseId}/materials/extract`, { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { text?: string; pages?: number; truncated?: boolean; error?: string };
      if (!response.ok || data.text === undefined) {
        setMessage({ tone: "error", text: data.error ?? "無法讀取這個檔案。" });
        return;
      }
      setContent(data.text);
      setMessage({
        tone: data.truncated ? "error" : "ok",
        text: data.truncated
          ? `已讀入 ${data.pages} 頁，但超過 ${LIMITS.textChars.toLocaleString("en-US")} 字，只保留前面部分。`
          : `已讀入 ${data.pages} 頁文字，請確認內容後按「新增」。`,
      });
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    } finally {
      setBusy(null);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy("save");
    setMessage(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/materials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, title, url: kind === "LINK" ? url : undefined, content }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setMessage({ tone: "error", text: data.error ?? "儲存失敗，請稍後再試。" });
        return;
      }
      setMessage({ tone: "ok", text: `已新增「${title.trim()}」。` });
      reset();
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    } finally {
      setBusy(null);
    }
  }

  async function remove(material: MaterialView) {
    setConfirming(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/materials/${material.id}`, { method: "DELETE" });
      if (!response.ok) {
        setMessage({ tone: "error", text: "刪除失敗，請重新整理後再試。" });
        return;
      }
      setMessage({ tone: "ok", text: `已刪除「${material.title}」。` });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "連線中斷，請檢查網路後再試一次。" });
    }
  }

  return (
    <section aria-labelledby="course-materials" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 id="course-materials" className="text-sm font-semibold">參考資料</h2>
      <p className="mt-1 text-xs text-zinc-500">
        學生在解題畫面看得到這些資料；AI 助理引導時會參考講義內容，並提醒學生回去看。AI 看不到連結裡的影片或網頁，請在說明寫下重點。
      </p>

      {materials.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">還沒有參考資料。</p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800" aria-label="已上傳的參考資料">
          {materials.map((material) => (
            <li key={material.id} className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm">
                  <KindBadge kind={material.kind} />
                  <span className="truncate font-medium">{material.title}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  {material.kind === "LINK" ? material.url : `${material.content.length.toLocaleString("en-US")} 字`}
                </p>
              </div>
              {confirming === material.id ? (
                <span className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => remove(material)} className="rounded-md bg-rose-600 px-2.5 py-1.5 text-sm font-medium text-white hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600">
                    確定刪除
                  </button>
                  <button type="button" onClick={() => setConfirming(null)} className="rounded-md px-2.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
                    取消
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(material.id)}
                  aria-label={`刪除「${material.title}」`}
                  className="shrink-0 rounded-md px-2.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  刪除
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={save} className="mt-5 space-y-3 rounded-lg border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
        <fieldset>
          <legend className="text-sm font-medium">新增資料</legend>
          <div className="mt-2 inline-flex rounded-lg bg-zinc-100 p-0.5 text-sm dark:bg-zinc-800">
            {(
              [
                ["TEXT", "講義文字"],
                ["LINK", "影片或網頁連結"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className={`cursor-pointer rounded-md px-3 py-1.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500/40 ${kind === value ? "bg-white font-medium shadow-sm dark:bg-zinc-950" : "text-zinc-600 dark:text-zinc-400"}`}>
                <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => { setKind(value); setMessage(null); }} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${ids}-title`} className="text-sm font-medium">標題</label>
          <input id={`${ids}-title`} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} placeholder={kind === "LINK" ? "例如：影片－for 迴圈入門" : "例如：第 4 週講義－迴圈"} className={inputClass} />
        </div>

        {kind === "TEXT" ? (
          <>
            <div>
              <label htmlFor={`${ids}-file`} className="text-sm font-medium">從檔案讀入（選填）</label>
              <input
                id={`${ids}-file`}
                ref={fileInput}
                type="file"
                accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf"
                disabled={busy !== null}
                onChange={(event) => { const file = event.target.files?.[0]; if (file) void readFile(file); }}
                className="mt-1 block w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100 dark:text-zinc-400 dark:file:bg-indigo-500/15 dark:file:text-indigo-300"
              />
              <p className="mt-1 text-xs text-zinc-500">支援 .txt、.md、.pdf（{LIMITS.pdfMb} MB 以內，掃描檔讀不到文字）。檔案不會保存，只保存讀出的文字。</p>
            </div>
            <div>
              <label htmlFor={`${ids}-content`} className="text-sm font-medium">講義內容</label>
              <textarea id={`${ids}-content`} value={content} onChange={(event) => setContent(event.target.value)} rows={8} maxLength={LIMITS.textChars} placeholder="貼上講義文字，或用上方按鈕從檔案讀入" className={`${inputClass} font-mono text-[13px]`} />
              <p className="mt-1 text-right text-xs tabular-nums text-zinc-500">{content.length.toLocaleString("en-US")} / {LIMITS.textChars.toLocaleString("en-US")}</p>
            </div>
          </>
        ) : (
          <>
            <div>
              <label htmlFor={`${ids}-url`} className="text-sm font-medium">網址</label>
              <input id={`${ids}-url`} type="url" inputMode="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className={inputClass} />
            </div>
            <div>
              <label htmlFor={`${ids}-description`} className="text-sm font-medium">說明（給學生與 AI 看）</label>
              <textarea id={`${ids}-description`} value={content} onChange={(event) => setContent(event.target.value)} rows={3} maxLength={2000} placeholder="例如：10 分鐘介紹 for 迴圈與累加變數，第 3 分鐘開始講 range。" className={inputClass} />
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy !== null}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
          >
            {busy === "save" ? "新增中…" : busy === "file" ? "讀取檔案中…" : "新增"}
          </button>
          {message && (
            <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm ${message.tone === "error" ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
              {message.text}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

export function KindBadge({ kind }: { kind: MaterialKindName }) {
  return kind === "LINK" ? (
    <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[11px] font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">連結</span>
  ) : (
    <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">講義</span>
  );
}
