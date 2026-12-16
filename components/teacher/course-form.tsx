"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { PROMPT_LABEL, PROMPT_MAX_CHARS, PROMPT_PLACEHOLDERS, REQUIRED_PLACEHOLDERS, type PromptKind } from "@/lib/ai/prompt-placeholders";

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

export interface CourseFormValues {
  name: string;
  term: string | null;
  languageId: string;
  /** null: the default prompt. */
  assistantPrompt: string | null;
  graderPrompt: string | null;
  /** Self-study: the assistant may teach and gives review problems; exams never use it. */
  selfStudy: boolean;
}

export interface DefaultPrompts {
  assistant: string;
  grader: string;
}

const HELP: Record<PromptKind, string> = {
  assistant: "學生在解題畫面和 AI 助理對話時使用。平台安全規則（不給完整解答、不洩漏隱藏測資等）會自動附在最後，不能被覆蓋。",
  grader: "學生結束作答後，AI 評分員依這段 prompt 和平台的五面向尺規評分。評分輸出格式與平台評分規則會自動附在最後。",
};

/** One editable prompt, prefilled with the default, with a way back to it. */
function PromptField({ kind, value, defaultValue, onChange }: { kind: PromptKind; value: string; defaultValue: string; onChange: (value: string) => void }) {
  const id = useId();
  const custom = value.trim() !== defaultValue.trim();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {PROMPT_LABEL[kind]}
          <span data-testid={`${kind}-prompt-state`} className={`ml-2 rounded-full px-2 py-0.5 text-xs font-normal ${custom ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"}`}>
            {custom ? "已自訂" : "使用預設"}
          </span>
        </label>
        <button
          type="button"
          disabled={!custom}
          onClick={() => onChange(defaultValue)}
          className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          還原預設
        </button>
      </div>
      <p id={`${id}-help`} className="text-xs text-zinc-600 dark:text-zinc-400">
        {HELP[kind]}
      </p>
      <textarea
        id={id}
        name={`${kind}Prompt`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={PROMPT_MAX_CHARS}
        rows={14}
        spellCheck={false}
        aria-describedby={`${id}-help ${id}-vars`}
        className={`${field} font-mono text-xs leading-relaxed`}
      />
      <details id={`${id}-vars`} className="text-xs text-zinc-600 dark:text-zinc-400">
        <summary className="cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-indigo-600">可用的變數（系統執行時自動填入）</summary>
        <ul className="mt-1 grid gap-x-4 gap-y-0.5 sm:grid-cols-2">
          {Object.entries(PROMPT_PLACEHOLDERS[kind]).map(([name, meaning]) => (
            <li key={name}>
              <code className="font-mono">{`{{${name}}}`}</code>：{meaning}
              {REQUIRED_PLACEHOLDERS[kind].includes(name) && <span className="text-rose-700 dark:text-rose-300">（必須保留）</span>}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

/** Opens a new course, or edits one when `courseId` is given. */
export function CourseForm({
  courseId,
  initial,
  languages,
  defaultPrompts,
}: {
  courseId?: string;
  initial?: CourseFormValues;
  languages: { id: string; name: string }[];
  /** The default prompts for each language id. */
  defaultPrompts: Record<string, DefaultPrompts>;
}) {
  const router = useRouter();
  const [languageId, setLanguageId] = useState(initial?.languageId ?? languages[0]?.id ?? "");
  const defaults = defaultPrompts[languageId] ?? { assistant: "", grader: "" };
  const [assistantPrompt, setAssistantPrompt] = useState(initial?.assistantPrompt ?? defaults.assistant);
  const [graderPrompt, setGraderPrompt] = useState(initial?.graderPrompt ?? defaults.grader);
  const [languageNote, setLanguageNote] = useState<string | null>(null);
  const customised = Boolean(initial?.assistantPrompt || initial?.graderPrompt);

  /** A prompt still at the old language's default follows the new language; one the teacher edited stays. */
  function changeLanguage(next: string) {
    const before = defaultPrompts[languageId];
    const after = defaultPrompts[next];
    setLanguageId(next);
    if (!before || !after) return;
    const kept: string[] = [];
    if (assistantPrompt.trim() === before.assistant.trim()) setAssistantPrompt(after.assistant);
    else kept.push(PROMPT_LABEL.assistant);
    if (graderPrompt.trim() === before.grader.trim()) setGraderPrompt(after.grader);
    else kept.push(PROMPT_LABEL.grader);
    const name = languages.find((language) => language.id === next)?.name ?? next;
    setLanguageNote(
      kept.length === 0
        ? `預設 prompt 已換成 ${name} 版本。`
        : `${kept.join("和")}是自訂的，沒有更動；要改用 ${name} 的預設，請按「還原預設」。`,
    );
  }
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = { name: form.get("name"), term: form.get("term"), languageId, assistantPrompt, graderPrompt, selfStudy: form.get("selfStudy") === "on" };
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
        <select name="languageId" value={languageId} onChange={(event) => changeLanguage(event.target.value)} className={field}>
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
      <label className="flex items-start gap-3 rounded-xl border border-zinc-200 p-4 text-sm sm:col-span-4 dark:border-zinc-800">
        <input
          type="checkbox"
          name="selfStudy"
          defaultChecked={initial?.selfStudy ?? false}
          aria-describedby="self-study-help"
          className="mt-0.5 size-4 shrink-0 rounded border-zinc-300 accent-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        />
        <span>
          <span className="font-medium">新作業預設開啟自學模式</span>
          <span id="self-study-help" className="mt-1 block text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            每份作業在建立或編輯作業時各自決定要不要開自學模式，這裡只決定新作業的勾選框預設勾不勾，改這個設定不會影響已經建立的作業。自學模式下 AI 助理除了提問引導也負責教學：先確認解題重點、講解並示範與題目無關的範例，講解後仍卡住會出一題較簡單的複習題（題庫沒有合適的由 AI 出題並驗證測資，標「AI 出題・待審」）。考試不套用。
          </span>
        </span>
      </label>
      <details open={customised} className="rounded-xl border border-zinc-200 p-4 sm:col-span-4 dark:border-zinc-800">
        <summary className="cursor-pointer text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          AI 助理與 AI 評分的 prompt（選用，預設已填好）
        </summary>
        <div className="mt-4 space-y-6">
          <p className="text-xs text-zinc-600 dark:text-zinc-400">預設 prompt 依上面選的程式語言自動切換；改過的 prompt 不會被換掉。</p>
          {languageNote && (
            <p role="status" data-testid="prompt-language-note" className="rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
              {languageNote}
            </p>
          )}
          <PromptField kind="assistant" value={assistantPrompt} defaultValue={defaults.assistant} onChange={setAssistantPrompt} />
          <PromptField kind="grader" value={graderPrompt} defaultValue={defaults.grader} onChange={setGraderPrompt} />
        </div>
      </details>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm sm:col-span-4 ${message.tone === "error" ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
