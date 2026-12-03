"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { getConceptCatalog } from "@/lib/concepts/catalog";

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";

/**
 * Filters the problem bank by language and knowledge points through the address (?language=…&concept=…),
 * so a filtered list can be bookmarked and works with the back button.
 */
export function BankFilters({
  languages,
  languageId,
  conceptIds,
  shown,
  total,
  conceptCounts,
}: {
  languages: { id: string; name: string; count: number }[];
  languageId: string | null;
  conceptIds: string[];
  shown: number;
  total: number;
  /** How many problems of the chosen language have each knowledge point. */
  conceptCounts: Record<string, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function go(language: string | null, concepts: string[]) {
    const params = new URLSearchParams();
    if (language) params.set("language", language);
    for (const id of concepts) params.append("concept", id);
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  const catalog = languageId ? getConceptCatalog(languageId) : [];
  const filtered = languageId !== null || conceptIds.length > 0;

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
        <p className="pb-2 text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite" data-testid="bank-count">
          {filtered ? `符合 ${shown} 題，共 ${total} 題` : `共 ${total} 題`}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => go(null, [])}
            className="mb-1 rounded-md px-2.5 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
          >
            清除篩選
          </button>
        )}
      </div>
      {languageId ? (
        catalog.length > 0 && (
          <fieldset className="mt-4">
            <legend className="text-sm">
              知識點
              <span className="ml-2 text-xs text-zinc-500">只列出包含所有勾選知識點的題目</span>
            </legend>
            <ul className="mt-2 flex flex-wrap gap-2">
              {catalog.map((concept) => {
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
          </fieldset>
        )
      ) : (
        <p className="mt-3 text-xs text-zinc-500">先選程式語言，就能再依知識點篩選。</p>
      )}
    </section>
  );
}
