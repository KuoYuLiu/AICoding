/**
 * Replaying how a student typed their code, for the teacher (components/teacher/typing-replay.tsx).
 * The editor saves each change with where it happened (`EditEvent.offset`) and what it put there
 * (`EditEvent.text`); applied in order from what the editor started with
 * (empty, or the problem's starter code) they rebuild the code step by step. Records saved
 * before this existed only have the counts, which still give the typing statistics.
 */

/** Longer inserted text is cut when saved; replay then stops matching the final code. */
export const MAX_REPLAY_TEXT = 10_000;
/** In playback, a pause longer than this is shortened to it. */
export const REPLAY_MAX_GAP_MS = 2_000;
/** Gaps up to this count as typing time for the speed; longer ones are breaks. */
export const ACTIVE_GAP_MS = 60_000;
/** A pause at least this long is listed. */
export const LONG_PAUSE_MS = 3 * 60_000;

export interface StoredEdit {
  createdAt: Date;
  insertedChars: number;
  deletedChars: number;
  kind: string;
  flagged: boolean;
  source: string;
  offset: number | null;
  text: string | null;
}

/** One step of the replay, small for sending to the browser. */
export interface ReplayStep {
  /** ms since the first step. */
  t: number;
  /** Offset, characters deleted there, text inserted there. */
  o: number;
  d: number;
  x: string;
  /** edit, undo, redo or revert (the page put the code back after an anomaly). */
  k: string;
  /** Flagged as likely pasted. */
  f: boolean;
}

export type Replay =
  | { status: "none" }
  /** Some changes were saved before replay existed: the start is unknown. */
  | { status: "partial" }
  | { status: "ok"; startedAt: string; steps: ReplayStep[]; matches: boolean };

export function applyStep(code: string, step: Pick<ReplayStep, "o" | "d" | "x">): string {
  const offset = Math.min(Math.max(0, step.o), code.length);
  return code.slice(0, offset) + step.x + code.slice(offset + step.d);
}

const changesText = (edit: StoredEdit) => edit.insertedChars > 0 || edit.deletedChars > 0;

/** The replay of the editor's changes, checked against the code the student ended with. */
export function buildReplay(edits: StoredEdit[], finalCode: string, starterCode = ""): Replay {
  const editor = edits.filter((edit) => edit.source === "editor" && changesText(edit));
  if (editor.length === 0) return { status: "none" };
  if (editor.some((edit) => edit.offset === null || edit.text === null)) return { status: "partial" };
  const start = editor[0].createdAt.getTime();
  const steps = editor.map((edit): ReplayStep => ({
    t: edit.createdAt.getTime() - start,
    o: edit.offset ?? 0,
    d: edit.deletedChars,
    x: edit.text ?? "",
    k: edit.kind,
    f: edit.flagged,
  }));
  const rebuilt = steps.reduce(applyStep, starterCode);
  return { status: "ok", startedAt: editor[0].createdAt.toISOString(), steps, matches: rebuilt === finalCode };
}

/** Code after every `every` steps, so jumping around the replay does not rebuild from the start. */
export function checkpoints(steps: ReplayStep[], every = 200, starterCode = ""): string[] {
  const list = [starterCode];
  let code = starterCode;
  steps.forEach((step, index) => {
    code = applyStep(code, step);
    if ((index + 1) % every === 0) list.push(code);
  });
  return list;
}

/** Code after the first `count` steps. */
export function codeAt(steps: ReplayStep[], marks: string[], count: number, every = 200): string {
  const mark = Math.min(Math.floor(count / every), marks.length - 1);
  let code = marks[mark];
  for (let index = mark * every; index < count; index += 1) code = applyStep(code, steps[index]);
  return code;
}

/** Playback time: real time, with pauses shortened to REPLAY_MAX_GAP_MS. */
export function playbackTimes(steps: ReplayStep[]): number[] {
  const times: number[] = [];
  steps.forEach((step, index) => {
    times.push(index === 0 ? 0 : times[index - 1] + Math.min(step.t - steps[index - 1].t, REPLAY_MAX_GAP_MS));
  });
  return times;
}

export interface TypingStats {
  /** Changes that typed new text. */
  typingEdits: number;
  typedChars: number;
  /** Changes that only removed text (Backspace, Delete, cutting a selection). */
  deletions: number;
  deletedChars: number;
  undos: number;
  flagged: number;
  /** Typed characters per minute of typing time (gaps up to a minute). */
  charsPerMinute: number | null;
  activeMinutes: number;
  longestPauseMs: number;
  /** Pauses of LONG_PAUSE_MS or more, with when they started (ms since the first change). */
  longPauses: { at: number; ms: number }[];
}

/** Typing statistics from the editor's changes; works for old records too (counts only). */
export function typingStats(edits: StoredEdit[]): TypingStats {
  const editor = edits.filter((edit) => edit.source === "editor" && changesText(edit));
  const typed = editor.filter((edit) => edit.kind === "edit" && edit.insertedChars > 0);
  const deleting = editor.filter((edit) => edit.kind === "edit" && edit.insertedChars === 0 && edit.deletedChars > 0);
  let active = 0;
  let longest = 0;
  const longPauses: { at: number; ms: number }[] = [];
  const start = editor[0]?.createdAt.getTime() ?? 0;
  for (let index = 1; index < editor.length; index += 1) {
    const previous = editor[index - 1].createdAt.getTime();
    const gap = editor[index].createdAt.getTime() - previous;
    if (gap <= ACTIVE_GAP_MS) active += gap;
    longest = Math.max(longest, gap);
    if (gap >= LONG_PAUSE_MS) longPauses.push({ at: previous - start, ms: gap });
  }
  const typedChars = typed.filter((edit) => !edit.flagged).reduce((sum, edit) => sum + edit.insertedChars, 0);
  const activeMinutes = active / 60_000;
  return {
    typingEdits: typed.length,
    typedChars,
    deletions: deleting.length,
    deletedChars: deleting.reduce((sum, edit) => sum + edit.deletedChars, 0),
    undos: editor.filter((edit) => edit.kind === "undo").length,
    flagged: editor.filter((edit) => edit.flagged).length,
    charsPerMinute: activeMinutes >= 0.5 ? Math.round(typedChars / activeMinutes) : null,
    activeMinutes: Math.round(activeMinutes),
    longestPauseMs: longest,
    longPauses,
  };
}
