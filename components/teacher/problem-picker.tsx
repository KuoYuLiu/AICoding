"use client";

import Link from "next/link";
import { useId, useState, type DragEvent } from "react";
import { DifficultyStars } from "@/components/difficulty-stars";
import type { PreviewTarget } from "@/components/teacher/problem-preview-dialog";
import { getConceptCatalog, getConceptUnits } from "@/lib/concepts/catalog";
import type { BankChoice } from "@/lib/courses/assignments";
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from "@/lib/problems/difficulty";
import { EMPTY_PICKER_FILTER, filterBank, isNarrowed, moveId, placeId, toggleId, type PickerFilter } from "@/lib/problems/picker";

const SELECT_CLASS =
  "rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200";
const SMALL_BUTTON =
  "shrink-0 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800";

type Column = "bank" | "picked";

/**
 * Two columns: the bank (search and filters) on the left, the picked problems in order on the right.
 * Drag a problem across (or use 加入／移除), drag within the right column to reorder.
 * A picked problem leaves the bank list; the right column always lists every picked one, whatever the filter.
 */
export function ProblemPicker({
  bank,
  languageId,
  assignmentId,
  value,
  onChange,
  titleOf,
  onPreview,
}: {
  bank: BankChoice[];
  languageId: string;
  assignmentId: string | null;
  value: string[];
  onChange: (value: string[]) => void;
  titleOf: (assignmentId: string | null) => string | undefined;
  onPreview: (target: PreviewTarget) => void;
}) {
  const ids = useId();
  const [filter, setFilter] = useState<PickerFilter>(EMPTY_PICKER_FILTER);
  const update = (patch: Partial<PickerFilter>) => setFilter((current) => ({ ...current, ...patch }));
  const usedConcepts = new Set(bank.flatMap((problem) => problem.concepts.map((concept) => concept.id)));
  const units = getConceptUnits(languageId).filter((unit) => unit.concepts.some((concept) => usedConcepts.has(concept.id)));
  const unitOf = new Map(getConceptCatalog(languageId).map((concept) => [concept.id, concept.unit as string]));
  const conceptChoices = getConceptCatalog(languageId).filter((concept) => usedConcepts.has(concept.id) && (filter.unit === "" || concept.unit === filter.unit));
  const visible = filterBank(bank, filter, unitOf);
  const narrowed = isNarrowed(filter);
  const byId = new Map(bank.map((problem) => [problem.id, problem]));
  const picked = new Set(value);
  // Picked problems leave the bank list, so a problem shows up in one column only.
  const available = visible.filter((problem) => !picked.has(problem.id));

  // Native drag and drop: bank → picked adds, picked → bank removes, within picked reorders.
  const [drag, setDrag] = useState<{ id: string; from: Column } | null>(null);
  const [over, setOver] = useState<Column | null>(null);
  const [before, setBefore] = useState<string | null>(null);
  function startDrag(event: DragEvent, id: string, from: Column) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
    setDrag({ id, from });
  }
  function endDrag() {
    setDrag(null);
    setOver(null);
    setBefore(null);
  }
  /** Lets the column take the drop; a drop onto the column it came from only counts for reordering picked problems. */
  function allowDrop(event: DragEvent, column: Column): boolean {
    if (!drag || (column === "bank" && drag.from === "bank")) return false;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (over !== column) setOver(column);
    return true;
  }
  function leave(event: DragEvent, column: Column) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    if (over === column) setOver(null);
    if (column === "picked") setBefore(null);
  }
  function dropOnPicked(event: DragEvent, beforeId: string | null) {
    if (!drag) return;
    event.preventDefault();
    event.stopPropagation();
    onChange(placeId(value, drag.id, beforeId));
    endDrag();
  }
  function dropOnBank(event: DragEvent) {
    if (!drag || drag.from !== "picked") return;
    event.preventDefault();
    onChange(value.filter((other) => other !== drag.id));
    endDrag();
  }

  return (
    <fieldset>
      <legend className="text-sm font-semibold">
        題目
        <span className="ml-2 text-xs font-normal text-zinc-500">已選 {value.length} 題</span>
      </legend>
      {bank.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-500">
          題庫裡還沒有這個語言的題目。到
          <Link href="/teacher/problems" className="mx-1 text-indigo-600 underline dark:text-indigo-400">
            題庫
          </Link>
          新增。
        </p>
      ) : (
        <div className="mt-2 grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section
            aria-labelledby={`${ids}-bank`}
            className={`flex min-w-0 flex-col rounded-lg border transition ${
              over === "bank" ? "border-rose-400 ring-2 ring-rose-400/30" : "border-zinc-200 dark:border-zinc-800"
            }`}
            onDragOver={(event) => allowDrop(event, "bank")}
            onDragLeave={(event) => leave(event, "bank")}
            onDrop={dropOnBank}
            data-testid="picker-bank"
          >
            <div className="space-y-2 border-b border-zinc-200 p-3 dark:border-zinc-800">
              <h3 id={`${ids}-bank`} className="text-sm font-semibold">
                題庫
                <span className="ml-2 text-xs font-normal text-zinc-500" data-testid="picker-count">
                  {narrowed ? `符合 ${visible.length} 題，共 ${bank.length} 題` : `共 ${bank.length} 題`}
                </span>
              </h3>
              <input
                type="search"
                value={filter.query}
                onChange={(event) => update({ query: event.target.value })}
                placeholder="搜尋題目名稱或知識點"
                aria-label="搜尋題庫"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                data-testid="picker-search"
              />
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
                      className={SELECT_CLASS}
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
                  <select value={filter.difficulty} onChange={(event) => update({ difficulty: event.target.value })} className={SELECT_CLASS}>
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
                  <button type="button" onClick={() => setFilter(EMPTY_PICKER_FILTER)} className={`${SMALL_BUTTON} text-indigo-700 dark:text-indigo-300`}>
                    清除篩選
                  </button>
                )}
              </div>
              {conceptChoices.length > 0 && (
                <div className="text-xs text-zinc-500">
                  <p id={`${ids}-concepts`}>
                    依知識點篩選（列出包含所有勾選知識點的題目{filter.unit === "" && units.length > 1 ? "；先選單元可以只看該單元的知識點" : ""}）
                  </p>
                  <ul aria-labelledby={`${ids}-concepts`} className="mt-1.5 flex max-h-28 flex-wrap gap-1.5 overflow-auto">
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
                              onChange={() => update({ concepts: toggleId(filter.concepts, concept.id) })}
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
            {available.length === 0 ? (
              <p className="p-3 text-sm text-zinc-500">{visible.length === 0 ? "沒有符合篩選的題目。" : "符合篩選的題目都已選入右邊。"}</p>
            ) : (
              <ul className="max-h-[28rem] divide-y divide-zinc-100 overflow-auto dark:divide-zinc-800">
                {available.map((problem) => {
                  const elsewhere = problem.assignmentId !== null && problem.assignmentId !== assignmentId ? titleOf(problem.assignmentId) : undefined;
                  return (
                    <li
                      key={problem.id}
                      draggable={elsewhere === undefined}
                      onDragStart={(event) => startDrag(event, problem.id, "bank")}
                      onDragEnd={endDrag}
                      className={`flex items-center justify-between gap-3 px-3 py-2 ${elsewhere ? "text-zinc-400" : "cursor-grab active:cursor-grabbing"} ${
                        drag?.id === problem.id ? "opacity-40" : ""
                      }`}
                      data-testid="picker-bank-item"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-sm">
                        {elsewhere === undefined && (
                          <span aria-hidden className="shrink-0 select-none text-zinc-400">
                            ⠿
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="font-medium">{problem.title}</span>
                          {problem.difficulty !== null && (
                            <span className="ml-2">
                              <DifficultyStars value={problem.difficulty} size="xs" />
                            </span>
                          )}
                          {elsewhere && <span className="ml-2 text-xs">已在「{elsewhere}」</span>}
                          {problem.concepts.length > 0 && (
                            <span className="mt-0.5 block truncate text-xs text-zinc-500">{problem.concepts.map((concept) => concept.name).join("、")}</span>
                          )}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        <button type="button" onClick={() => onPreview({ slug: problem.slug, title: problem.title })} className={SMALL_BUTTON} aria-label={`預覽「${problem.title}」`}>
                          預覽
                        </button>
                        {elsewhere === undefined && (
                          <button
                            type="button"
                            onClick={() => onChange([...value, problem.id])}
                            className={`${SMALL_BUTTON} font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10`}
                            aria-label={`加入「${problem.title}」`}
                          >
                            加入 →
                          </button>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section
            aria-labelledby={`${ids}-picked`}
            className={`flex min-w-0 flex-col rounded-lg border transition ${
              over === "picked" ? "border-indigo-500 ring-2 ring-indigo-500/30" : "border-zinc-200 dark:border-zinc-800"
            }`}
            onDragOver={(event) => allowDrop(event, "picked")}
            onDragLeave={(event) => leave(event, "picked")}
            onDrop={(event) => dropOnPicked(event, null)}
            data-testid="picker-selected"
          >
            <div className="flex items-center justify-between gap-2 border-b border-zinc-200 p-3 dark:border-zinc-800">
              <h3 id={`${ids}-picked`} className="text-sm font-semibold">
                已選題目
                <span className="ml-2 text-xs font-normal text-zinc-500">{value.length} 題，學生看到的順序</span>
              </h3>
              {value.length > 0 && (
                <button type="button" onClick={() => onChange([])} className={SMALL_BUTTON}>
                  全部移除
                </button>
              )}
            </div>
            {value.length === 0 ? (
              <p className="flex flex-1 items-center justify-center p-6 text-center text-sm text-zinc-500">
                把左邊的題目拖曳到這裡，或按「加入」。
              </p>
            ) : (
              <ol className="max-h-[28rem] flex-1 divide-y divide-zinc-100 overflow-auto dark:divide-zinc-800">
                {value.map((id, index) => {
                  const problem = byId.get(id);
                  const title = problem?.title ?? "（題目已不在題庫）";
                  return (
                    <li
                      key={id}
                      draggable
                      onDragStart={(event) => startDrag(event, id, "picked")}
                      onDragEnd={endDrag}
                      onDragOver={(event) => {
                        if (allowDrop(event, "picked")) setBefore(id);
                      }}
                      onDrop={(event) => dropOnPicked(event, id)}
                      className={`flex cursor-grab items-center gap-2 px-3 py-2 text-sm active:cursor-grabbing ${drag?.id === id ? "opacity-40" : ""} ${
                        before === id && drag?.id !== id ? "shadow-[inset_0_2px_0_0_rgb(99_102_241)]" : ""
                      }`}
                      data-testid="picker-selected-item"
                    >
                      <span aria-hidden className="shrink-0 select-none text-zinc-400">
                        ⠿
                      </span>
                      <span className="w-5 shrink-0 text-right text-xs tabular-nums text-zinc-500">{index + 1}.</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-medium">{title}</span>
                        {problem?.difficulty != null && (
                          <span className="ml-2">
                            <DifficultyStars value={problem.difficulty} size="xs" />
                          </span>
                        )}
                      </span>
                      <button type="button" onClick={() => onChange(moveId(value, id, -1))} disabled={index === 0} className={SMALL_BUTTON} aria-label={`把「${title}」往上移`}>
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange(moveId(value, id, 1))}
                        disabled={index === value.length - 1}
                        className={SMALL_BUTTON}
                        aria-label={`把「${title}」往下移`}
                      >
                        ↓
                      </button>
                      {problem && (
                        <button type="button" onClick={() => onPreview({ slug: problem.slug, title: problem.title })} className={SMALL_BUTTON} aria-label={`預覽「${title}」`}>
                          預覽
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onChange(value.filter((other) => other !== id))}
                        className={`${SMALL_BUTTON} text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10`}
                        aria-label={`移除「${title}」`}
                      >
                        ← 移除
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>
      )}
      {assignmentId && <p className="mt-2 text-xs text-zinc-500">移除題目會把它移出這門課，學生已有的作答與成績都會保留。</p>}
    </fieldset>
  );
}
