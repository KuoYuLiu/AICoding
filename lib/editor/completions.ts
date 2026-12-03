import type { CompletionEntry } from "@/lib/languages";

/**
 * Editor suggestions without a language server: the language's keywords and common functions
 * (config/languages/*.json) plus names already in the student's code. Only single names are
 * offered, never multi-line snippets, so an accepted suggestion stays a small edit.
 */
export interface Suggestion {
  label: string;
  /** Text that replaces the typed part. */
  insertText: string;
  kind: string;
  detail?: string;
}

export interface SuggestionResult {
  suggestions: Suggestion[];
  /** How many characters before the cursor the suggestion replaces. */
  replace: number;
}

/** Longest name offered from the student's own code. */
const MAX_WORD = 30;

/** Names in the code (variables, functions), except the one being typed. */
export function wordsInCode(code: string, typing: string): string[] {
  const words = new Set(code.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? []);
  words.delete(typing);
  return [...words].filter((word) => word.length >= 2 && word.length <= MAX_WORD);
}

/**
 * What to suggest for the text before the cursor on its line. After a dot (`Console.`), only the
 * dotted names that continue it; otherwise every keyword, function and name in the code.
 */
export function suggestionsAt(entries: CompletionEntry[], linePrefix: string, code: string): SuggestionResult {
  const typed = /([A-Za-z_#][\w.]*)$/.exec(linePrefix)?.[1] ?? "";
  const dot = typed.lastIndexOf(".");
  if (dot >= 0) {
    const owner = typed.slice(0, dot + 1);
    const suggestions = entries
      .filter((entry) => entry.label.startsWith(owner) && entry.label.length > owner.length)
      .map((entry) => ({ label: entry.label, insertText: entry.label.slice(owner.length), kind: entry.kind, detail: entry.detail }));
    return { suggestions, replace: typed.length - owner.length };
  }
  const known = new Set(entries.map((entry) => entry.label));
  const own = wordsInCode(code, typed)
    .filter((word) => !known.has(word))
    .map((word) => ({ label: word, insertText: word, kind: "variable", detail: "你的程式裡的名稱" }));
  const suggestions = [...entries.map((entry) => ({ label: entry.label, insertText: entry.label, kind: entry.kind, detail: entry.detail })), ...own];
  return { suggestions, replace: typed.length };
}
