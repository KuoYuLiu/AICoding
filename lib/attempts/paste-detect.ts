/**
 * Spots text that was most likely not typed by hand: the browser blocks pasting, but an extension can
 * lift that block or "type" the clipboard for the student. Runs in the browser on every insertion into
 * the editor or the assistant's message box; what it flags is saved for the teacher (and counted in exams).
 */

/**
 * A single insertion with more visible characters than this (outside undo/redo) is flagged. Spaces,
 * tabs and line breaks are not counted: pressing Enter after "{" makes the editor insert a line break
 * and two lines of indentation at once, which is 38 characters four blocks deep.
 */
export const LARGE_INSERT_CHARS = 30;
/** Typing bursts: more than BURST_CHARS characters, one or two at a time, within BURST_WINDOW_MS. */
export const BURST_WINDOW_MS = 2_000;
export const BURST_CHARS = 60;
/** How much of the flagged text is kept for the teacher. */
export const SNIPPET_CHARS = 200;

export type SuspectKind = "paste" | "large" | "burst";

export interface Suspect {
  kind: SuspectKind;
  /** The text that appeared, cut to SNIPPET_CHARS. */
  text: string;
  /** Its full length. */
  chars: number;
}

export interface Insertion {
  /** ms since epoch */
  at: number;
  text: string;
  /** The browser said it came from the clipboard or a drop (InputEvent.inputType insertFromPaste/Drop). */
  fromClipboard?: boolean;
}

/** Characters other than spaces, tabs and line breaks. */
export const visibleLength = (text: string): number => text.replace(/\s/g, "").length;

const snippet = (text: string): Suspect["text"] => text.slice(0, SNIPPET_CHARS);

/** Remembers recent keystrokes to tell typing from text appearing at a speed no hand types at. */
export class TypingMonitor {
  private recent: { at: number; text: string }[] = [];

  push({ at, text, fromClipboard = false }: Insertion): Suspect | null {
    if (text.length === 0) return null;
    if (fromClipboard && text.trim().length > 0) {
      this.recent = [];
      return { kind: "paste", text: snippet(text), chars: text.length };
    }
    if (visibleLength(text) > LARGE_INSERT_CHARS) {
      this.recent = [];
      return { kind: "large", text: snippet(text), chars: text.length };
    }
    // Word completions and input-method commits arrive as a few characters at once: neither typing nor pasting.
    if (text.length > 2) return null;
    this.recent = [...this.recent.filter((item) => at - item.at < BURST_WINDOW_MS), { at, text }];
    const burst = this.recent.map((item) => item.text).join("");
    // Holding a key down repeats one character quickly; that is not pasting.
    if (burst.length > BURST_CHARS && new Set(burst.replace(/\s/g, "")).size > 3) {
      this.recent = [];
      return { kind: "burst", text: snippet(burst), chars: burst.length };
    }
    return null;
  }
}

/** What was inserted between two values of a text box (the changed middle part). */
export function insertedText(before: string, after: string): string {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start++;
  let end = 0;
  while (end < before.length - start && end < after.length - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  return after.slice(start, after.length - end);
}

export const SUSPECT_LABELS: Record<SuspectKind, string> = {
  paste: "貼上或拖放",
  large: "大段文字瞬間出現",
  burst: "輸入速度不像手打",
};
