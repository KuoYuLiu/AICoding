import { getConceptCatalog, unitName } from "@/lib/concepts/catalog";
import { listLanguages } from "@/lib/languages";
import { DIFFICULTY_LABELS, type Difficulty } from "./difficulty";

/**
 * How the problem bank is ordered (?sort=…):
 * - concept (default): by main knowledge point, in the order of config/concepts/<language>.json;
 * - difficulty: 1 to 5 stars, problems without stars last;
 * - newest: the most recently added first.
 */
export const BANK_SORTS = ["concept", "difficulty", "newest"] as const;
export type BankSort = (typeof BANK_SORTS)[number];

export const BANK_SORT_LABELS: Record<BankSort, string> = { concept: "知識點順序", difficulty: "難易度", newest: "最新加入" };

export function parseBankSort(value: string | string[] | undefined): BankSort {
  return BANK_SORTS.find((sort) => sort === value) ?? "concept";
}

export interface SortableProblem {
  slug: string;
  title: string;
  languageId: string;
  /** The problem's main knowledge point (the first in problem.json, or the earliest in the catalog), if any. */
  primaryConceptId: string | null;
  difficulty: Difficulty | null;
  /** ISO time the problem was added. */
  createdAt: string;
}

export interface BankGroup<T> {
  key: string;
  /** Heading for the group; null when the list is not grouped (newest first). */
  label: string | null;
  problems: T[];
}

const NONE = Number.MAX_SAFE_INTEGER;

function languageRank(): Map<string, number> {
  return new Map(listLanguages().map((language, index) => [language.id, index]));
}

function conceptRank(languageId: string, conceptId: string | null): number {
  if (!conceptId) return NONE;
  const index = getConceptCatalog(languageId).findIndex((concept) => concept.id === conceptId);
  return index === -1 ? NONE : index;
}

// "py-lists-02" before "py-lists-10"; titles break ties.
const collator = new Intl.Collator("zh-Hant", { numeric: true });
function byName(a: SortableProblem, b: SortableProblem): number {
  return collator.compare(a.slug, b.slug) || collator.compare(a.title, b.title);
}

function stars(problem: SortableProblem): number {
  return problem.difficulty ?? NONE;
}

/** Sorts a copy of the list and groups it under headings (knowledge point or stars). */
export function groupBank<T extends SortableProblem>(problems: T[], sort: BankSort, options: { languageChosen: boolean }): BankGroup<T>[] {
  const languages = languageRank();
  const lang = (problem: SortableProblem) => languages.get(problem.languageId) ?? NONE;
  const concept = (problem: SortableProblem) => conceptRank(problem.languageId, problem.primaryConceptId);

  if (sort === "newest") {
    const sorted = [...problems].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || byName(a, b));
    return sorted.length > 0 ? [{ key: "all", label: null, problems: sorted }] : [];
  }

  const sorted = [...problems].sort((a, b) =>
    sort === "concept"
      ? lang(a) - lang(b) || concept(a) - concept(b) || stars(a) - stars(b) || byName(a, b)
      : stars(a) - stars(b) || lang(a) - lang(b) || concept(a) - concept(b) || byName(a, b),
  );

  const groups: BankGroup<T>[] = [];
  for (const problem of sorted) {
    const { key, label } = sort === "concept" ? conceptGroup(problem, options.languageChosen) : difficultyGroup(problem);
    const last = groups.at(-1);
    if (last && last.key === key) last.problems.push(problem);
    else groups.push({ key, label, problems: [problem] });
  }
  return groups;
}

function conceptGroup(problem: SortableProblem, languageChosen: boolean): { key: string; label: string } {
  const language = listLanguages().find((item) => item.id === problem.languageId)?.name ?? problem.languageId;
  const concept = problem.primaryConceptId ? getConceptCatalog(problem.languageId).find((item) => item.id === problem.primaryConceptId) : undefined;
  const name = concept?.name ?? "未設定知識點";
  const unit = concept ? unitName(concept.unit) : undefined;
  return { key: `${problem.languageId}:${concept?.id ?? "-"}`, label: languageChosen ? (unit ? `${unit} › ${name}` : name) : `${language} · ${name}` };
}

function difficultyGroup(problem: SortableProblem): { key: string; label: string } {
  if (problem.difficulty === null) return { key: "unset", label: "未設定難易度" };
  return { key: String(problem.difficulty), label: `${"★".repeat(problem.difficulty)} ${DIFFICULTY_LABELS[problem.difficulty]}` };
}

/** The main knowledge point: the first stored one the catalog knows (problem.json lists the main one first). */
export function primaryConcept(languageId: string, stored: string[]): string | null {
  const known = new Set(getConceptCatalog(languageId).map((concept) => concept.id));
  return stored.find((id) => known.has(id)) ?? null;
}
