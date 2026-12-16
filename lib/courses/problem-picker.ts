import type { BankChoice } from "./assignments";

/** What the teacher typed and picked to narrow the bank while choosing an assignment's problems. */
export interface BankFilter {
  /** Matches the title or slug, ignoring case and spaces around it. */
  query: string;
  /** A unit id; empty: all. A unit keeps problems whose main knowledge point is in it. */
  unit: string;
  /** Knowledge point ids the problem must all have. */
  concepts: string[];
  /** "1"–"5", "unset" or empty for all. */
  difficulty: string;
}

export const NO_FILTER: BankFilter = { query: "", unit: "", concepts: [], difficulty: "" };

export function isNarrowed(filter: BankFilter): boolean {
  return filter.query.trim() !== "" || filter.unit !== "" || filter.concepts.length > 0 || filter.difficulty !== "";
}

/** The bank problems that pass the filter, in the bank's order. `unitOf` maps a knowledge point id to its unit. */
export function filterBank(bank: BankChoice[], filter: BankFilter, unitOf: Map<string, string>): BankChoice[] {
  const query = filter.query.trim().toLowerCase();
  return bank.filter(
    (problem) =>
      (query === "" || problem.title.toLowerCase().includes(query) || problem.slug.toLowerCase().includes(query)) &&
      (filter.unit === "" || unitOf.get(problem.primaryConceptId ?? "") === filter.unit) &&
      filter.concepts.every((id) => problem.concepts.some((concept) => concept.id === id)) &&
      (filter.difficulty === "" || (filter.difficulty === "unset" ? problem.difficulty === null : problem.difficulty === Number(filter.difficulty))),
  );
}

/** Moves one picked problem up (-1) or down (+1); the list is unchanged at either end or for an unknown id. */
export function moveProblem(ids: string[], id: string, delta: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
