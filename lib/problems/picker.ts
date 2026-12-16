/** Pure helpers for the two-column problem picker in the assignment form. */

export interface PickerProblem {
  id: string;
  slug: string;
  title: string;
  concepts: { id: string; name: string }[];
  primaryConceptId: string | null;
  difficulty: number | null;
}

export interface PickerFilter {
  /** Unit id, or "" for every unit. A unit keeps problems whose main knowledge point is in it. */
  unit: string;
  /** Knowledge points the problem must all have. */
  concepts: string[];
  /** "1"–"5", "unset", or "" for any. */
  difficulty: string;
  /** Free text matched against the title, slug and knowledge point names. */
  query: string;
}

export const EMPTY_PICKER_FILTER: PickerFilter = { unit: "", concepts: [], difficulty: "", query: "" };

export function isNarrowed(filter: PickerFilter): boolean {
  return filter.unit !== "" || filter.concepts.length > 0 || filter.difficulty !== "" || filter.query.trim() !== "";
}

function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}

export function filterBank<T extends PickerProblem>(bank: T[], filter: PickerFilter, unitOf: ReadonlyMap<string, string>): T[] {
  const words = normalize(filter.query).split(/\s+/).filter(Boolean);
  return bank.filter((problem) => {
    if (filter.unit !== "" && unitOf.get(problem.primaryConceptId ?? "") !== filter.unit) return false;
    if (!filter.concepts.every((id) => problem.concepts.some((concept) => concept.id === id))) return false;
    if (filter.difficulty !== "") {
      if (filter.difficulty === "unset" ? problem.difficulty !== null : problem.difficulty !== Number(filter.difficulty)) return false;
    }
    if (words.length > 0) {
      const haystack = normalize([problem.title, problem.slug, ...problem.concepts.map((concept) => concept.name)].join(" "));
      if (!words.every((word) => haystack.includes(word))) return false;
    }
    return true;
  });
}

/** Moves one id up (delta -1) or down (delta 1) in the picked order; out-of-range moves leave it as it is. */
export function moveId(ids: string[], id: string, delta: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id];
}

/**
 * Puts `id` right before `beforeId` (or at the end when null), adding it if it is not picked yet
 * and moving it if it is. Dropping it on itself leaves the order as it is.
 */
export function placeId(ids: string[], id: string, beforeId: string | null): string[] {
  if (id === beforeId) return ids;
  const rest = ids.filter((other) => other !== id);
  const at = beforeId === null ? -1 : rest.indexOf(beforeId);
  if (at < 0) return [...rest, id];
  return [...rest.slice(0, at), id, ...rest.slice(at)];
}
