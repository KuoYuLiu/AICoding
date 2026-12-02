"use client";

import { useState } from "react";
import { DEFAULT_FIELDS, EXPORT_FIELDS, type ExportField, type ExportScope } from "@/lib/export/fields";

type ExportProblem = { id: string; title: string; mode: "HOMEWORK" | "EXAM"; assignmentTitle: string };

const SCOPES: { id: ExportScope; label: string }[] = [
  { id: "all", label: "作業與考試" },
  { id: "HOMEWORK", label: "只有作業" },
  { id: "EXAM", label: "只有考試" },
];

const checkboxClass = "size-4 rounded border-zinc-300 text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-zinc-600";

/** The teacher picks problems and columns, then downloads the course's grades as CSV. */
export function GradeExport({ courseId, problems }: { courseId: string; problems: ExportProblem[] }) {
  const [scope, setScope] = useState<ExportScope>("all");
  const [picked, setPicked] = useState<Set<string>>(new Set(problems.map((problem) => problem.id)));
  const [fields, setFields] = useState<Set<ExportField>>(new Set(DEFAULT_FIELDS));

  const visible = problems.filter((problem) => scope === "all" || problem.mode === scope);
  const chosen = visible.filter((problem) => picked.has(problem.id));
  const orderedFields = EXPORT_FIELDS.map((field) => field.id).filter((id) => fields.has(id));
  const ready = chosen.length > 0 && orderedFields.length > 0;
  const query = new URLSearchParams({ scope, problems: chosen.map((problem) => problem.id).join(","), fields: orderedFields.join(",") });

  function toggle<T>(set: Set<T>, value: T): Set<T> {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  }

  return (
    <section aria-labelledby="grade-export" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 id="grade-export" className="text-sm font-semibold">匯出成績</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">勾選要匯出的題目與欄位，下載 CSV（可用 Excel 開啟）。每位名單學生每題一列，沒作答的也會列出。</p>

      {problems.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">這門課還沒有作業。</p>
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <fieldset>
            <legend className="text-xs font-semibold text-zinc-500">範圍</legend>
            <div className="mt-2 space-y-1.5">
              {SCOPES.map((item) => (
                <label key={item.id} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="export-scope" value={item.id} checked={scope === item.id} onChange={() => setScope(item.id)} className="size-4 text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500/40" />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-xs font-semibold text-zinc-500">題目</legend>
            <div className="mt-2 space-y-1.5">
              {visible.length === 0 && <p className="text-sm text-zinc-500">這個範圍沒有題目。</p>}
              {visible.map((problem) => (
                <label key={problem.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={picked.has(problem.id)} onChange={() => setPicked((current) => toggle(current, problem.id))} className={checkboxClass} />
                  <span>
                    {problem.title}
                    <span className="ml-1 text-xs text-zinc-500">（{problem.assignmentTitle}）</span>
                  </span>
                  {problem.mode === "EXAM" && <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">考試</span>}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-xs font-semibold text-zinc-500">欄位</legend>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {EXPORT_FIELDS.map((field) => (
                <label key={field.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={fields.has(field.id)} onChange={() => setFields((current) => toggle(current, field.id))} className={checkboxClass} />
                  {field.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {problems.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {ready ? (
            <a
              href={`/api/teacher/courses/${courseId}/export?${query.toString()}`}
              data-testid="export-download"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              下載 CSV
            </a>
          ) : (
            <span aria-disabled="true" className="cursor-not-allowed rounded-lg bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-500 dark:bg-zinc-800">
              下載 CSV
            </span>
          )}
          {!ready && <p className="text-sm text-zinc-500">請至少勾選一題與一個欄位。</p>}
          {fields.has("chat") && <p className="text-sm text-amber-700 dark:text-amber-300">AI 對話全文含學生作答內容，檔案請妥善保管。</p>}
        </div>
      )}
    </section>
  );
}
