/**
 * Putting the student's work back to how it was before something suspicious happened (text that was
 * likely pasted, leaving the solving screen, an integrity finding). The browser keeps a short history
 * of the code (and of the assistant's message box) and goes back to the last state before the moment
 * the anomaly started.
 */
import { BURST_WINDOW_MS, type SuspectKind } from "./paste-detect";

/** How far back the history reaches; older states are dropped (the oldest one kept stays as the floor). */
export const HISTORY_KEEP_MS = 10 * 60_000;
/** At most this many states are kept. */
export const HISTORY_MAX = 2_000;

/** A short history of a text's values, each with the time it took that value. */
export class SnapshotHistory {
  private states: { at: number; value: string }[];

  constructor(initial: string, at = 0) {
    this.states = [{ at, value: initial }];
  }

  /** The text took `value` at `at` (ms since epoch). Times never go backwards. */
  push(at: number, value: string): void {
    const last = this.states[this.states.length - 1];
    if (last.value === value) return;
    this.states.push({ at: Math.max(at, last.at), value });
    // Drop old states, but keep the newest one older than the window: it is what the window starts from.
    const cutoff = at - HISTORY_KEEP_MS;
    let drop = 0;
    while (drop < this.states.length - 1 && this.states[drop + 1].at <= cutoff) drop += 1;
    if (this.states.length - drop > HISTORY_MAX) drop = this.states.length - HISTORY_MAX;
    if (drop > 0) this.states = this.states.slice(drop);
  }

  /** The text as it was at `at`: the last value it took at or before then (the oldest kept if none). */
  valueAt(at: number): string {
    for (let index = this.states.length - 1; index >= 0; index -= 1) {
      if (this.states[index].at <= at) return this.states[index].value;
    }
    return this.states[0].value;
  }

  get latest(): string {
    return this.states[this.states.length - 1].value;
  }
}

/**
 * When the anomaly started, so the work goes back to just before it: a burst of fast "typing" began up
 * to BURST_WINDOW_MS before it was noticed; a paste, a large insertion, leaving the screen or an
 * integrity finding happened at the moment it was noticed. Push the change that was noticed only after
 * reading `valueAt`, so "at the moment" means the state before it.
 */
export function anomalyStart(at: number, suspect?: SuspectKind): number {
  return suspect === "burst" ? at - BURST_WINDOW_MS : at;
}

/** The smallest single change that turns `before` into `after` (for the edit history and the replay). */
export function textChange(before: string, after: string): { offset: number; deleted: number; insert: string } {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start++;
  let end = 0;
  while (end < before.length - start && end < after.length - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  return { offset: start, deleted: before.length - start - end, insert: after.slice(start, after.length - end) };
}
