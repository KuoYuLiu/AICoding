"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { detectConcepts, getConceptCatalog } from "@/lib/concepts/catalog";
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS, isDifficulty } from "@/lib/problems/difficulty";
import { starterFromStatement } from "@/lib/problems/starter-code";
import { formatStatement } from "@/lib/problems/statement-format";

type Case = { input: string; output: string };

export interface ProblemFormValues {
  title: string;
  languageId: string;
  statement: string;
  variationHint: string | null;
  referenceSolution: string;
  /** What the student's editor starts with; null: taken from the statement. */
  starterCode: string | null;
  samples: Case[];
  hidden: Case[];
  /** Knowledge points (config/concepts ids). */
  concepts: string[];
  /** 1–5 stars; null: not set. */
  difficulty: number | null;
}

type VerifyResult = { name: string; hidden: boolean; passed: boolean; status: string; stdout: string; stderr: string };

const LIMITS = { samples: 10, hidden: 30 };
const STATUS_LABELS: Record<string, string> = {
  ok: "答案不符",
  compile_error: "編譯錯誤",
  runtime_error: "執行錯誤",
  time_limit: "超過時間",
  memory_limit: "超過記憶體",
  internal_error: "執行服務錯誤",
};

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";
const mono = `${field} font-mono text-[13px] leading-relaxed`;
const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const smallButton =
  "rounded-md px-2.5 py-1 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50";

const EMPTY: ProblemFormValues = {
  title: "",
  languageId: "",
  statement: "",
  variationHint: null,
  referenceSolution: "",
  starterCode: null,
  samples: [{ input: "", output: "" }],
  hidden: [{ input: "", output: "" }],
  concepts: [],
  difficulty: null,
};

function CaseList({ label, kind, cases, max, onChange }: { label: string; kind: "sample" | "secret"; cases: Case[]; max: number; onChange: (cases: Case[]) => void }) {
  const id = useId();
  const update = (index: number, patch: Partial<Case>) => onChange(cases.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">
        {label}
        <span className="ml-2 text-xs font-normal text-zinc-500">
          {cases.length} / {max} 筆
        </span>
      </legend>
      {cases.map((item, index) => {
        const name = `${label} ${index + 1}`;
        return (
          <div key={index} data-testid={`${kind}-case`} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-500">{name}</p>
              <button
                type="button"
                onClick={() => onChange(cases.filter((_, i) => i !== index))}
                disabled={cases.length <= 1}
                className={`${smallButton} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10`}
                aria-label={`刪除${name}`}
              >
                刪除
              </button>
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="text-sm" htmlFor={`${id}-${index}-in`}>
                輸入
                <textarea id={`${id}-${index}-in`} rows={3} value={item.input} onChange={(event) => update(index, { input: event.target.value })} className={mono} aria-label={`${name}輸入`} />
              </label>
              <label className="text-sm" htmlFor={`${id}-${index}-out`}>
                預期輸出
                <textarea id={`${id}-${index}-out`} rows={3} value={item.output} onChange={(event) => update(index, { output: event.target.value })} className={mono} aria-label={`${name}預期輸出`} />
              </label>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...cases, { input: "", output: "" }])}
        disabled={cases.length >= max}
        className={`${smallButton} border border-dashed border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`}
      >
        ＋ 新增{label}
      </button>
    </fieldset>
  );
}

/** Reads a DOMjudge problem package (.zip) on the server and fills the form with it. Nothing is saved yet. */
function ZipImport({ onDraft }: { onDraft: (draft: Omit<ProblemFormValues, "concepts" | "difficulty">) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "error"; text: string; notes: string[] } | null>(null);

  async function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/teacher/problems/import", { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as { draft?: Omit<ProblemFormValues, "concepts" | "difficulty">; notes?: string[]; error?: string };
      if (!response.ok || !data.draft) {
        setResult({ tone: "error", text: data.error ?? "無法讀取這個壓縮檔。", notes: [] });
        return;
      }
      onDraft(data.draft);
      setResult({ tone: "ok", text: `已讀入「${data.draft.title}」：範例 ${data.draft.samples.length} 筆、隱藏 ${data.draft.hidden.length} 筆。請檢查下面的內容，再按「驗證並新增到題庫」。`, notes: data.notes ?? [] });
    } catch {
      setResult({ tone: "error", text: "連線失敗，請稍後再試。", notes: [] });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section aria-labelledby="problem-import" className={card}>
      <h2 id="problem-import" className="text-sm font-semibold">從 DOMjudge 題目檔匯入（選用）</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        上傳 DOMjudge／ICPC 題目格式的 zip（problem.yaml 或 domjudge-problem.ini、題目說明、data/sample、data/secret、submissions/accepted），會自動填入下面的表單。壓縮檔不會保存，存檔前一樣會用參考解答跑過所有測資。
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className={`${smallButton} cursor-pointer border border-zinc-300 bg-white px-3 py-2 text-zinc-800 hover:bg-zinc-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800`}>
          {busy ? "讀取中…" : "選擇 zip 檔"}
          <input ref={input} type="file" accept=".zip,application/zip" onChange={read} disabled={busy} className="sr-only" aria-label="DOMjudge 題目 zip 檔" />
        </label>
        <span className="text-xs text-zinc-500">最大 10 MB</span>
      </div>
      {result && (
        <div role={result.tone === "error" ? "alert" : "status"} className={`mt-3 rounded-lg px-4 py-3 text-sm ${result.tone === "error" ? "bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200" : "bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200"}`}>
          <p>{result.text}</p>
          {result.notes.length > 0 && (
            <ul data-testid="import-notes" className="mt-2 list-disc space-y-1 pl-5 text-amber-900 dark:text-amber-200">
              {result.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

/** 1–5 stars as a radio group: arrow keys move, a click on the chosen star again clears it. */
function DifficultyPicker({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) {
  const name = useId();
  return (
    <fieldset className="mt-4">
      <legend className="text-sm">難易度（選填）</legend>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <div className="flex items-center">
          {DIFFICULTY_LEVELS.map((level) => {
            const filled = value !== null && level <= value;
            return (
              <label
                key={level}
                title={`${level} 顆星：${DIFFICULTY_LABELS[level]}`}
                className="cursor-pointer rounded-md px-0.5 text-2xl leading-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-indigo-600"
              >
                <input
                  type="radio"
                  name={name}
                  value={level}
                  checked={value === level}
                  onChange={() => onChange(level)}
                  onClick={() => value === level && onChange(null)}
                  className="sr-only"
                  aria-label={`${level} 顆星（${DIFFICULTY_LABELS[level]}）`}
                />
                <span aria-hidden className={filled ? "text-amber-500 dark:text-amber-400" : "text-zinc-300 hover:text-amber-300 dark:text-zinc-600 dark:hover:text-amber-500/70"}>
                  ★
                </span>
              </label>
            );
          })}
        </div>
        <span className="text-sm text-zinc-600 dark:text-zinc-400" data-testid="difficulty-value">
          {value === null ? "未設定" : `${value} 顆星・${isDifficulty(value) ? DIFFICULTY_LABELS[value] : ""}`}
        </span>
        {value !== null && (
          <button type="button" onClick={() => onChange(null)} className={`${smallButton} text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800`}>
            清除
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-zinc-500">1 入門・2 基礎・3 中等・4 進階・5 挑戰。題庫和建作業挑題時會顯示，也能依難易度篩選。</p>
    </fieldset>
  );
}

/**
 * Knowledge points of the chosen language. Until the teacher changes a box, the boxes follow what the
 * reference solution uses; after that the teacher's choice is kept (and saved as is).
 */
function ConceptPicker({ languageId, languageName, selected, auto, onToggle, onAuto }: { languageId: string; languageName: string; selected: string[]; auto: boolean; onToggle: (id: string) => void; onAuto: () => void }) {
  const catalog = getConceptCatalog(languageId);
  return (
    <section aria-labelledby="problem-concepts" className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="problem-concepts" className="text-sm font-semibold">
            知識點
            <span className="ml-2 text-xs font-normal text-zinc-500">已選 {selected.length} 個</span>
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {languageName} 的知識點表。學習地圖、AI 助理的觀念診斷和題庫篩選都會用到。
          </p>
        </div>
        <button
          type="button"
          onClick={onAuto}
          disabled={auto}
          className={`${smallButton} border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`}
        >
          依參考解答重新辨識
        </button>
      </div>
      <p data-testid="concepts-mode" aria-live="polite" className={`mt-3 rounded-lg px-3 py-2 text-xs ${auto ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}>
        {auto ? "自動：依參考解答辨識，修改參考解答會跟著更新。勾選或取消任何一項就改成你自己選的。" : "手動：儲存你勾選的知識點。沒有勾選任何一項時，儲存時會依參考解答自動辨識。"}
      </p>
      {catalog.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">這個語言還沒有知識點表。</p>
      ) : (
        <fieldset className="mt-3">
          <legend className="sr-only">知識點</legend>
          <ul className="flex flex-wrap gap-2">
            {catalog.map((concept) => {
              const checked = selected.includes(concept.id);
              return (
                <li key={concept.id}>
                  <label
                    title={concept.description}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 ${
                      checked
                        ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-100"
                        : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => onToggle(concept.id)} className="sr-only" />
                    <span aria-hidden className="text-xs">{checked ? "✓" : "＋"}</span>
                    {concept.name}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
    </section>
  );
}

/**
 * Adds a problem to the shared bank, or edits one when `problemId` is given. The server runs the
 * reference solution on every case and saves only when all pass; failures are listed here.
 */
export function ProblemForm({ problemId, initial, languages, attempts = 0 }: { problemId?: string; initial?: ProblemFormValues; languages: { id: string; name: string }[]; attempts?: number }) {
  const router = useRouter();
  const [values, setValues] = useState<ProblemFormValues>(initial ?? { ...EMPTY, languageId: languages[0]?.id ?? "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formatNote, setFormatNote] = useState<string | null>(null);
  const [results, setResults] = useState<VerifyResult[] | null>(null);
  // New problems (and saved ones without knowledge points) follow the reference solution until the teacher picks.
  const [autoConcepts, setAutoConcepts] = useState(!initial || initial.concepts.length === 0);
  const set = <K extends keyof ProblemFormValues>(key: K, value: ProblemFormValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const concepts = autoConcepts ? detectConcepts(values.languageId, values.referenceSolution) : values.concepts;
  const languageName = languages.find((language) => language.id === values.languageId)?.name ?? "";

  const starterCode = values.starterCode ?? starterFromStatement(values.statement, values.languageId);

  function toggleConcept(id: string) {
    const next = concepts.includes(id) ? concepts.filter((item) => item !== id) : [...concepts, id];
    const order = getConceptCatalog(values.languageId).map((concept) => concept.id);
    setAutoConcepts(false);
    set("concepts", order.filter((item) => next.includes(item)));
  }

  function changeLanguage(languageId: string) {
    // Keep the chosen knowledge points the new language also has (most ids are shared across catalogs).
    const known = new Set(getConceptCatalog(languageId).map((concept) => concept.id));
    setValues((current) => ({ ...current, languageId, concepts: current.concepts.filter((id) => known.has(id)) }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResults(null);
    try {
      const response = await fetch(problemId ? `/api/teacher/problems/${problemId}` : "/api/teacher/problems", {
        method: problemId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, concepts }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; results?: VerifyResult[] };
      if (!response.ok) {
        setError(data.error ?? "儲存失敗，請稍後再試");
        setResults(data.results ?? null);
        return;
      }
      router.push(`/teacher/problems?saved=${problemId ? "updated" : "created"}`);
      router.refresh();
    } catch {
      setError("連線失敗，請稍後再試");
    } finally {
      setBusy(false);
    }
  }

  const failing = results?.filter((result) => !result.passed) ?? [];

  return (
    <form onSubmit={submit} className="space-y-6" aria-busy={busy}>
      {!problemId && (
        <ZipImport
          onDraft={(draft) => {
            setAutoConcepts(true);
            setValues({ ...draft, starterCode: null, concepts: [], difficulty: null, languageId: languages.some((language) => language.id === draft.languageId) ? draft.languageId : (languages[0]?.id ?? "") });
            setError(null);
            setResults(null);
          }}
        />
      )}

      {attempts > 0 && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
          已有 {attempts} 份作答。修改後新的執行與提交會用新的測資，之前的結果和成績不會重算。
        </p>
      )}

      <section aria-labelledby="problem-basics" className={card}>
        <h2 id="problem-basics" className="text-sm font-semibold">題目內容</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_12rem]">
          <label className="text-sm">
            題目名稱
            <input value={values.title} onChange={(event) => set("title", event.target.value)} maxLength={80} required className={field} placeholder="例如：計算平均分數" />
          </label>
          <label className="text-sm">
            程式語言
            <select value={values.languageId} onChange={(event) => changeLanguage(event.target.value)} className={field}>
              {languages.map((language) => (
                <option key={language.id} value={language.id}>
                  {language.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-4 block text-sm">
          題目說明（Markdown）
          <textarea
            value={values.statement}
            onChange={(event) => set("statement", event.target.value)}
            rows={10}
            required
            className={field}
            placeholder={"## 題目敘述\n說明題目要做什麼。\n\n## 解題限制\n1 ≤ n ≤ 100000\n\n## 輸入說明\n一個正整數 n\n\n## 輸出說明\n…"}
          />
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          <button
            type="button"
            onClick={() => {
              const formatted = formatStatement(values.statement, values.title);
              setFormatNote(formatted === values.statement.trim() ? "沒有找到可以整理的段落（例如 Input、Output、輸入、輸出）。" : "已整理成「題目敘述、解題限制、輸入說明、輸出說明」等段落，範例已移除（範例測資另外顯示）。請檢查後再儲存。");
              set("statement", formatted);
            }}
            className="rounded-lg border border-zinc-300 px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            整理成分段格式
          </button>
          <span aria-live="polite" data-testid="statement-format-note">
            {formatNote}
          </span>
        </div>
        <DifficultyPicker value={values.difficulty} onChange={(difficulty) => set("difficulty", difficulty)} />
        <label className="mt-4 block text-sm">
          變化題提示（選填）
          <input value={values.variationHint ?? ""} onChange={(event) => set("variationHint", event.target.value || null)} maxLength={300} className={field} placeholder="學習反饋階段 AI 會用它出一個小變化，例如：只加總偶數" />
        </label>
      </section>

      <section aria-labelledby="problem-starter" className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="problem-starter" className="text-sm font-semibold">預設程式碼（選填）</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">學生打開題目時，程式編輯區會先放好這段程式。留空就是空白的編輯區。</p>
          </div>
          <button
            type="button"
            onClick={() => set("starterCode", null)}
            disabled={values.starterCode === null}
            className={`${smallButton} border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`}
          >
            依題目說明重新帶入
          </button>
        </div>
        <p data-testid="starter-mode" aria-live="polite" className={`mt-3 rounded-lg px-3 py-2 text-xs ${values.starterCode === null ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}>
          {values.starterCode !== null
            ? "手動：儲存你填的內容，不再跟著題目說明更新。"
            : starterCode
              ? "自動：取自題目說明裡的程式碼，修改說明會跟著更新。直接編輯下面的內容就改成你自己寫的。"
              : "自動：題目說明裡沒有找到程式碼。在說明中用 ``` 框起來的程式碼會自動帶入，也可以直接寫在下面。"}
        </p>
        <textarea value={starterCode} onChange={(event) => set("starterCode", event.target.value)} rows={6} maxLength={5000} spellCheck={false} aria-label="預設程式碼" className={`${mono} mt-3`} />
      </section>

      <section aria-labelledby="problem-tests" className={card}>
        <h2 id="problem-tests" className="text-sm font-semibold">測資</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">範例測資學生看得到；隱藏測資只回傳通過與否，學生看不到內容，也不會送給 AI。</p>
        <div className="mt-4 space-y-6">
          <CaseList label="範例測資" kind="sample" cases={values.samples} max={LIMITS.samples} onChange={(cases) => set("samples", cases)} />
          <CaseList label="隱藏測資" kind="secret" cases={values.hidden} max={LIMITS.hidden} onChange={(cases) => set("hidden", cases)} />
        </div>
      </section>

      <section aria-labelledby="problem-solution" className={card}>
        <h2 id="problem-solution" className="text-sm font-semibold">參考解答</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">儲存前會用參考解答跑過所有測資，全部通過才會存進題庫。學生和 AI 助理都看不到參考解答。</p>
        <textarea
          value={values.referenceSolution}
          onChange={(event) => set("referenceSolution", event.target.value)}
          rows={10}
          required
          spellCheck={false}
          aria-label="參考解答程式碼"
          className={`${mono} mt-3`}
        />
      </section>

      <ConceptPicker
        languageId={values.languageId}
        languageName={languageName}
        selected={concepts}
        auto={autoConcepts}
        onToggle={toggleConcept}
        onAuto={() => setAutoConcepts(true)}
      />

      {(error || results) && (
        <section aria-labelledby="verify-result" role="alert" className={`${card} border-rose-200 dark:border-rose-500/40`}>
          <h2 id="verify-result" className="text-sm font-semibold text-rose-700 dark:text-rose-300">{error}</h2>
          {failing.length > 0 && (
            <ul className="mt-3 space-y-3 text-sm">
              {failing.map((result) => (
                <li key={result.name} data-testid="verify-failure" className="rounded-lg bg-rose-50 p-3 dark:bg-rose-500/10">
                  <p className="font-medium">
                    {result.hidden ? "隱藏" : "範例"}測資 {Number(result.name.split("-")[1])}：{STATUS_LABELS[result.status] ?? result.status}
                  </p>
                  {(result.stdout || result.stderr) && (
                    <pre className="mt-2 max-h-40 overflow-auto rounded bg-white p-2 font-mono text-xs whitespace-pre-wrap dark:bg-zinc-950">{result.stderr || result.stdout}</pre>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
        >
          {busy ? "正在用參考解答跑測資…" : problemId ? "驗證並儲存" : "驗證並新增到題庫"}
        </button>
        <Link href="/teacher/problems" className="rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
          取消
        </Link>
      </div>
    </form>
  );
}
