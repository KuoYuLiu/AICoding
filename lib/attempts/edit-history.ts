import { LARGE_INSERT_CHARS, SNIPPET_CHARS, visibleLength, type SuspectKind } from "./paste-detect";
import { MAX_REPLAY_TEXT } from "./replay";

export { LARGE_INSERT_CHARS };
export const MAX_CODE_CHARS = 50_000;
export const MAX_EDITS_PER_SAVE = 1_000;

/** `revert`: the page put the code back to before an anomaly (lib/attempts/revert.ts), not the student. */
export type EditKind = "edit" | "undo" | "redo" | "revert";

export interface EditSample {
  /** Client time in ms since epoch. */
  at: number;
  inserted: number;
  deleted: number;
  kind: EditKind;
  /** Set by the browser's paste detector (lib/attempts/paste-detect.ts) when this text was likely not typed. */
  suspect?: SuspectKind;
  /** The flagged text (at most SNIPPET_CHARS), only with `suspect`. */
  text?: string;
  /** For replaying the typing (lib/attempts/replay.ts): where in the code the change happened… */
  offset?: number;
  /** …and the text it put there (at most MAX_REPLAY_TEXT). */
  insert?: string;
}

export interface AutosavePayload {
  code: string;
  edits: EditSample[];
}

/**
 * Large insertions count only their visible characters when the whole inserted text came with the
 * edit (the editor's own indentation after Enter is whitespace); otherwise their full size.
 */
export function isFlaggedEdit(edit: Pick<EditSample, "inserted" | "kind" | "suspect" | "insert">): boolean {
  if (edit.kind !== "edit") return false;
  if (edit.suspect !== undefined) return true;
  const size = edit.insert !== undefined && edit.insert.length === edit.inserted ? visibleLength(edit.insert) : edit.inserted;
  return size > LARGE_INSERT_CHARS;
}

const SUSPECT_KINDS: readonly string[] = ["paste", "large", "burst"];

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

function parseEdit(value: unknown): EditSample | null {
  if (typeof value !== "object" || value === null) return null;
  const { at, inserted, deleted, kind, suspect, text, offset, insert } = value as Record<string, unknown>;
  if (typeof at !== "number" || !Number.isFinite(at)) return null;
  if (!isCount(inserted) || !isCount(deleted)) return null;
  if (kind !== "edit" && kind !== "undo" && kind !== "redo" && kind !== "revert") return null;
  if (offset !== undefined && !isCount(offset)) return null;
  if (insert !== undefined && typeof insert !== "string") return null;
  // Both or neither: a position without its text cannot be replayed.
  const replay = isCount(offset) && typeof insert === "string" ? { offset, insert: insert.slice(0, MAX_REPLAY_TEXT) } : {};
  if (suspect === undefined) return { at, inserted, deleted, kind, ...replay };
  if (typeof suspect !== "string" || !SUSPECT_KINDS.includes(suspect)) return null;
  if (text !== undefined && typeof text !== "string") return null;
  return { at, inserted, deleted, kind, suspect: suspect as SuspectKind, ...(typeof text === "string" ? { text: text.slice(0, SNIPPET_CHARS) } : {}), ...replay };
}

/** Validates an untrusted autosave request body. Returns null when it is malformed or too large. */
export function parseAutosavePayload(body: unknown): AutosavePayload | null {
  if (typeof body !== "object" || body === null) return null;
  const { code, edits } = body as Record<string, unknown>;
  if (typeof code !== "string" || code.length > MAX_CODE_CHARS) return null;
  if (!Array.isArray(edits) || edits.length > MAX_EDITS_PER_SAVE) return null;
  const parsed = edits.map(parseEdit);
  if (parsed.some((edit) => edit === null)) return null;
  return { code, edits: parsed as EditSample[] };
}

/** Client clocks drift; keep event times within the last day and never in the future. */
export function clampEditTime(at: number, now: number): Date {
  const dayMs = 24 * 60 * 60 * 1000;
  return new Date(Math.min(now, Math.max(now - dayMs, at)));
}
