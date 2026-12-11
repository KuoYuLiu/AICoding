"use client";

import { useId } from "react";

export interface ReferenceChoice {
  id: string;
  title: string;
}

/**
 * 作業參考教材: the built-in materials listed for the assignment. It starts with the knowledge points of
 * the picked problems (none for an exam); the teacher can take some out or add others. `auto` follows
 * the picked problems, `added` and `removed` are the teacher's changes on top of it.
 */
export function ReferencePicker({
  choices,
  auto,
  added,
  removed,
  onChange,
}: {
  /** Every built-in material of the course's language, in catalog order. */
  choices: ReferenceChoice[];
  auto: string[];
  added: string[];
  removed: string[];
  onChange: (next: { added: string[]; removed: string[] }) => void;
}) {
  const ids = useId();
  const chosen = effectiveReferences(choices, auto, added, removed);
  const titleOf = new Map(choices.map((choice) => [choice.id, choice.title]));
  const addable = choices.filter((choice) => !chosen.includes(choice.id));

  function remove(id: string) {
    onChange(auto.includes(id) ? { added, removed: [...removed, id] } : { added: added.filter((item) => item !== id), removed });
  }
  function add(id: string) {
    if (!id) return;
    onChange(auto.includes(id) ? { added, removed: removed.filter((item) => item !== id) } : { added: [...added, id], removed });
  }

  return (
    <fieldset data-testid="reference-picker">
      <legend className="text-sm font-semibold">
        參考教材
        <span className="ml-2 text-xs font-normal text-zinc-500">已列 {chosen.length} 份</span>
      </legend>
      <p className="mt-1 text-xs text-zinc-500">
        平台預設教材依知識點整理（重點講義＋官方文件連結），學生在作答畫面與課程頁看得到，AI 助理引導時也會在適當時機附上連結。預設列出所選題目的知識點{auto.length === 0 && chosen.length === 0 ? "（考試預設不列）" : ""}。
      </p>
      {chosen.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {chosen.map((id) => (
            <li key={id} data-testid="reference-chip" className="flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 py-0.5 pr-1 pl-3 text-sm dark:border-zinc-700 dark:bg-zinc-800">
              <span>{titleOf.get(id)}</span>
              <button
                type="button"
                onClick={() => remove(id)}
                aria-label={`移除參考教材「${titleOf.get(id)}」`}
                className="grid size-6 place-items-center rounded-full text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
              >
                <span aria-hidden>×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {addable.length > 0 && (
        <label className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
          <span id={`${ids}-add`}>加入其他知識點的教材</span>
          <select
            aria-labelledby={`${ids}-add`}
            value=""
            onChange={(event) => add(event.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="">選擇教材…</option>
            {addable.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.title}
              </option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}

/** The listed references: the automatic ones plus the teacher's additions, minus removals, in catalog order. */
export function effectiveReferences(choices: ReferenceChoice[], auto: string[], added: string[], removed: string[]): string[] {
  const wanted = new Set([...auto, ...added].filter((id) => !removed.includes(id)));
  return choices.map((choice) => choice.id).filter((id) => wanted.has(id));
}

/** Splits saved references into additions and removals relative to the automatic ones. */
export function splitReferences(auto: string[], saved: string[]): { added: string[]; removed: string[] } {
  return { added: saved.filter((id) => !auto.includes(id)), removed: auto.filter((id) => !saved.includes(id)) };
}
