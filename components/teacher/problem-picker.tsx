"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { DifficultyStars } from "@/components/difficulty-stars";
import type { PreviewTarget } from "@/components/teacher/problem-preview-dialog";
import { getConceptCatalog, getConceptUnits } from "@/lib/concepts/catalog";
import type { BankChoice } from "@/lib/courses/assignments";
import { filterBank, isNarrowed, moveProblem, NO_FILTER, type BankFilter } from "@/lib/courses/problem-picker";
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from "@/lib/problems/difficulty";

const select =
  "rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200";
const pane = "flex min-h-0 flex-col rounded-lg border border-zinc-200 dark:border-zinc-800";
const paneHead = "flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 text-sm font-semibold dark:border-zinc-800";
const smallButton =
  "shrink-0 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-40 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800";

/**
 * Picks an assignment's problems in two panes: the bank (search and filters, a checkbox per problem) and the
 * picked problems in assignment order, which can be moved up or down and removed. Stacked on narrow screens.
 */
export function ProblemPicker({
  languageId,
  bank,
  value,
  onChange,
  assignmentId,
  assignmentTitle,
  onPreview,
}: {
  languageId: string;
  bank: BankChoice[];
  /** Picked problem ids, in assignment order. */
  value: string[];
  onChange: (value: string[]) => void;
  /** The assignment being edited; null for a new one. */
  assignmentId: string | null;
  /** The title of another assignment of the course, for problems already placed there. */
  assignmentTitle: (id: string | null) => string | undefined;
  onPreview: (target: PreviewTarget) => void;
}) {
  const ids = useId();
  const [filter, setFilter] = useState<BankFilter>(NO_FILTER);
  const update = (patch: Partial<BankFilter>) => setFilter((current) => ({ ...current, ...patch }));
  const usedConcepts = new Set(bank.flatMap((problem) => problem.concepts.map((concept) => concept.id)));
  const units = getConceptUnits(languageId).filter((unit) => unit.concepts.some((concept) => usedConcepts.has(concept.id)));
  const catalog = getConceptCatalog(languageId);
  const unitOf = new Map(catalog.map((concept) => [concept.id, concept.unit as string]));
  const conceptChoices = catalog.filter((concept) => usedConcepts.has(concept.id) && (filter.unit === "" || concept.unit === filter.unit));
  const visible = filterBank(bank, filter, unitOf);
  const narrowed = isNarrowed(filter);
  const byId = new Map(bank.map((problem) => [problem.id, problem]));
  const picked = new Set(value);
  const toggle = (id: string) => onChange(picked.has(id) ? value.filter((item) => item !== id) : [...value, id]);

  if (bank.length === 0) {
    return (
      <fieldset>
        <legend className="text-sm font-semibold">題目</legend>
        <p className="mt-2 text-sm text-zinc-500">
          題庫裡還沒有這個語言的題目。到
          <Link href="/teacher/problems" className="mx-1 text-indigo-600 underline dark:text-indigo-400">
            題庫
          </Link>
          新增。
        </p>
      </fieldset>
    );
  }

  return (
    <fieldset>
      <legend className="text-sm font-semibold">
        題目
        <span className="ml-2 text-xs font-normal text-zinc-500">已選 {value.length} 題</span>
      </legend>
      <div className="mt-2 grid gap-3 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby={`${ids}-bank`} className={pane} data-testid="picker-bank">
          <h3 id={`${ids}-bank`} className={paneHead}>
            題庫
            <span className="text-xs font-normal text-zinc-500" data-testid="picker-count">
              {narrowed ? `符合 ${visible.length} 題，共 ${bank.length} 題` : `共 ${bank.length} 題`}
            </span>
          </h3>
          <div className="space-y-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
            <label className="block text-xs text-zinc-500">
              <span className="sr-only">搜尋題目</span>
              <input
                type="search"
                value={filter.query}
                onChange={(event) => update({ query: event.target.value })}
                placeholder="搜尋題目名稱"
                aria-label="搜尋題目"
                className="block w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-800 outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              {units.length > 1 && (
                <label className="flex items-center gap-2">
                  單元
                  <select
                    value={filter.unit}
                    onChange={(event) => {
                      const unit = event.target.value;
                      update({ unit, concepts: unit ? filter.concepts.filter((id) => unitOf.get(id) === unit) : filter.concepts });
                    }}
                    className={select}
                    data-testid="picker-unit"
                  >
                    <option value="">全部</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-2">
                難易度
                <select value={filter.difficulty} onChange={(event) => update({ difficulty: event.target.value })} className={select}>
                  <option value="">全部</option>
                  {DIFFICULTY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {"★".repeat(level)} {DIFFICULTY_LABELS[level]}
                    </option>
                  ))}
                  <option value="unset">未設定</option>
                </select>
              </label>
              {narrowed && (
                <button type="button" onClick={() => setFilter(NO_FILTER)} className={smallButton}>
                  清除篩選
                </button>
              )}
            </div>
            {conceptChoices.length > 0 && (
              <div className="text-xs text-zinc-500">
                <p id={`${ids}-concepts`}>
                  依知識點篩選（列出包含所有勾選知識點的題目{filter.unit === "" && units.length > 1 ? "；先選單元可以只看該單元的知識點" : ""}）
                </p>
                <ul aria-labelledby={`${ids}-concepts`} className="mt-1.5 flex max-h-24 flex-wrap gap-1.5 overflow-auto">
                  {conceptChoices.map((concept) => {
                    const checked = filter.concepts.includes(concept.id);
                    return (
                      <li key={concept.id}>
                        <label
                          title={concept.description}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 ${
                            checked
                              ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-100"
                              : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => update({ concepts: checked ? filter.concepts.filter((id) => id !== concept.id) : [...filter.concepts, concept.id] })}
                            className="sr-only"
                            aria-label={`篩選知識點：${concept.name}`}
                          />
                          {checked && <span aria-hidden>✓</span>}
                          {concept.name}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          {visible.length === 0 ? (
            <p className="px-3 py-4 text-sm text-zinc-500">沒有符合篩選的題目。</p>
          ) : (
            <ul className="max-h-[28rem] divide-y divide-zinc-100 overflow-auto dark:divide-zinc-800">
              {visible.map((problem) => {
                const elsewhere = problem.assignmentId !== null && problem.assignmentId !== assignmentId ? assignmentTitle(problem.assignmentId) : undefined;
                const checked = picked.has(problem.id);
                return (
                  <li key={problem.id} className={`flex items-center justify-between gap-3 px-3 py-2 ${checked ? "bg-indigo-50/60 dark:bg-indigo-500/10" : ""}`}>
                    <label className={`flex min-w-0 items-center gap-3 text-sm ${elsewhere ? "text-zinc-400" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={elsewhere !== undefined}
                        onChange={() => toggle(problem.id)}
                        className="size-4 shrink-0 rounded border-zinc-300 accent-indigo-600"
                      />
                      <span className="min-w-0">
                        <span className="font-medium">{problem.title}</span>
                        {problem.difficulty !== null && (
                          <span className="ml-2">
                            <DifficultyStars value={problem.difficulty} size="xs" />
                          </span>
                        )}
                        {elsewhere && <span className="ml-2 text-xs">已在「{elsewhere}」</span>}
                        {problem.concepts.length > 0 && <span className="mt-0.5 block truncate text-xs text-zinc-500">{problem.concepts.map((concept) => concept.name).join("、")}</span>}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onPreview({ slug: problem.slug, title: problem.title })}
                      className={smallButton}
                      aria-label={`預覽「${problem.title}」`}
                    >
                      預覽
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby={`${ids}-picked`} className={`${pane} lg:sticky lg:top-4 lg:self-start`} data-testid="picker-selected">
          <h3 id={`${ids}-picked`} className={paneHead}>
            已選題目
            <span className="text-xs font-normal text-zinc-500">{value.length} 題，依這個順序給學生</span>
          </h3>
          {value.length === 0 ? (
            <p className="px-3 py-4 text-sm text-zinc-500">還沒有選題目。在左邊的題庫勾選要出的題目。</p>
          ) : (
            <ol className="max-h-[28rem] divide-y divide-zinc-100 overflow-auto dark:divide-zinc-800">
              {value.map((id, index) => {
                const problem = byId.get(id);
                const title = problem?.title ?? "（題目已不在題庫）";
                return (
                  <li key={id} data-testid="picked-problem" className="flex items-center gap-2 px-3 py-2 text-sm">
                    <span className="w-6 shrink-0 text-right text-xs text-zinc-500 tabular-nums">{index + 1}.</span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{title}</span>
                      {problem?.difficulty != null && (
                        <span className="ml-2">
                          <DifficultyStars value={problem.difficulty} size="xs" />
                        </span>
                      )}
                    </span>
                    <button type="button" onClick={() => onChange(moveProblem(value, id, -1))} disabled={index === 0} className={smallButton} aria-label={`上移「${title}」`}>
                      ↑
                    </button>
                    <button type="button" onClick={() => onChange(moveProblem(value, id, 1))} disabled={index === value.length - 1} className={smallButton} aria-label={`下移「${title}」`}>
                      ↓
                    </button>
                    <button type="button" onClick={() => onChange(value.filter((item) => item !== id))} className={`${smallButton} text-rose-700 dark:text-rose-300`} aria-label={`移除「${title}」`}>
                      移除
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          {assignmentId && <p className="border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800">移除的題目會移出這門課，學生已有的作答與成績都會保留。</p>}
        </section>
      </div>
    </fieldset>
  );
}
