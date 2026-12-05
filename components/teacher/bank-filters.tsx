"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { getConceptUnits, type UnitId } from "@/lib/concepts/catalog";
import { BANK_SORT_LABELS, BANK_SORTS, type BankSort } from "@/lib/problems/bank-sort";
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from "@/lib/problems/difficulty";

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

/**
 * Filters and orders the problem bank through the address (?language=…&unit=…&concept=…&difficulty=…&sort=…),
 * so a filtered list can be bookmarked and works with the back button.
 */
export function BankFilters({
  languages,
  languageId,
  unitId,
  conceptIds,
  difficulty,
  sort,
  shown,
  total,
  conceptCounts,
  unitCounts,
  difficultyCounts,
}: {
  languages: { id: string; name: string; count: number }[];
  languageId: string | null;
  unitId: UnitId | null;
  conceptIds: string[];
  difficulty: number | "unset" | null;
  sort: BankSort;
  /** Problems per star count ("unset" for none), within the chosen language. */
  difficultyCounts: Record<string, number>;
  shown: number;
  total: number;
  /** How many problems of the chosen language have each knowledge point. */
  conceptCounts: Record<string, number>;
  /** How many problems of the chosen language have their main knowledge point in each unit. */
  unitCounts: Record<string, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function go(language: string | null, concepts: string[], stars: number | "unset" | null = difficulty, order: BankSort = sort, unit: UnitId | null = language === languageId ? unitId : null) {
    const params = new URLSearchParams();
    if (language) params.set("language", language);
    if (language && unit) params.set("unit", unit);
    for (const id of concepts) params.append("concept", id);
    if (stars !== null) params.set("difficulty", String(stars));
    // Knowledge point order is the default, so it stays out of the address.
    if (order !== "concept") params.set("sort", order);
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  const units = languageId ? getConceptUnits(languageId) : [];
  const shownUnits = unitId ? units.filter((unit) => unit.id === unitId) : units;
  const filtered = languageId !== null || conceptIds.length > 0 || difficulty !== null;

  return (
    <section aria-labelledby="bank-filter" aria-busy={pending} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 id="bank-filter" className="sr-only">篩選題目</h2>
      <div className="flex flex-wrap items-end gap-4">
        <label className="w-full text-sm sm:w-56">
          程式語言
          <select value={languageId ?? ""} onChange={(event) => go(event.target.value || null, [])} className={field}>
            <option value="">全部語言（{total}）</option>
            {languages.map((language) => (
              <option key={language.id} value={language.id}>
                {language.name}（{language.count}）
              </option>
            ))}
          </select>
        </label>
        {units.length > 0 && (
          <label className="w-full text-sm sm:w-48">
            單元
            <select
              value={unitId ?? ""}
              onChange={(event) => {
                const unit = (event.target.value || null) as UnitId | null;
                const keep = unit ? conceptIds.filter((id) => units.find((item) => item.id === unit)?.concepts.some((concept) => concept.id === id)) : conceptIds;
                go(languageId, keep, difficulty, sort, unit);
              }}
              className={field}
              data-testid="bank-unit"
            >
              <option value="">全部單元</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}（{unitCounts[unit.id] ?? 0}）
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="w-full text-sm sm:w-48">
          難易度
          <select
            value={difficulty === null ? "" : String(difficulty)}
            onChange={(event) => {
              const value = event.target.value;
              go(languageId, conceptIds, value === "" ? null : value === "unset" ? "unset" : Number(value));
            }}
            className={field}
          >
            <option value="">全部難易度</option>
            {DIFFICULTY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {"★".repeat(level)} {DIFFICULTY_LABELS[level]}（{difficultyCounts[level] ?? 0}）
              </option>
            ))}
            <option value="unset">未設定（{difficultyCounts.unset ?? 0}）</option>
          </select>
        </label>
        <label className="w-full text-sm sm:w-44">
          排序
          <select value={sort} onChange={(event) => go(languageId, conceptIds, difficulty, event.target.value as BankSort)} className={field} data-testid="bank-sort">
            {BANK_SORTS.map((value) => (
              <option key={value} value={value}>
                依{BANK_SORT_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <p className="pb-2 text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite" data-testid="bank-count">
          {filtered ? `符合 ${shown} 題，共 ${total} 題` : `共 ${total} 題`}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => go(null, [], null, sort, null)}
            className="mb-1 rounded-md px-2.5 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
          >
            清除篩選
          </button>
        )}
      </div>
      {languageId ? (
        shownUnits.length > 0 && (
          <fieldset className="mt-4">
            <legend className="text-sm">
              知識點
              <span className="ml-2 text-xs text-zinc-500">只列出包含所有勾選知識點的題目{unitId ? "" : "；先選單元可以只看該單元"}</span>
            </legend>
            <div className="mt-2 space-y-2">
              {shownUnits.map((unit) => (
                <div key={unit.id} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3" data-testid={`bank-unit-${unit.id}`}>
                  {!unitId && <p className="shrink-0 pt-1 text-xs font-medium text-zinc-500 sm:w-28">{unit.name}</p>}
                  <ul className="flex flex-wrap gap-2">
                    {unit.concepts.map((concept) => {
                      const checked = conceptIds.includes(concept.id);
                      const count = conceptCounts[concept.id] ?? 0;
                      return (
                        <li key={concept.id}>
                          <label
                            title={concept.description}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 ${
                              checked
                                ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-100"
                                : count === 0
                                  ? "border-dashed border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500"
                                  : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => go(languageId, checked ? conceptIds.filter((id) => id !== concept.id) : [...conceptIds, concept.id])}
                              className="sr-only"
                            />
                            <span aria-hidden className="text-xs">{checked ? "✓" : ""}</span>
                            {concept.name}
                            <span className="text-xs text-zinc-500">{count}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </fieldset>
        )
      ) : (
        <p className="mt-3 text-xs text-zinc-500">先選程式語言，就能再依單元與知識點篩選。</p>
      )}
    </section>
  );
}
