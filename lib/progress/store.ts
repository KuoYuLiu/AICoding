import { DEFAULT_EXPECTED_MS, overallFraction, type LoadTask } from "./progress";

/**
 * The browser's list of loads under way (page changes, tab switches, data read by a panel). The bar at the top of
 * every page shows while the list has anything in it.
 */
const tasks = new Map<string, LoadTask>();
const listeners = new Set<() => void>();
let version = 0;
let counter = 0;
let busySince = 0;

function changed() {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeLoads(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Changes whenever a load starts, ends or reports progress. */
export function loadsVersion(): number {
  return version;
}

export function hasLoads(): boolean {
  return tasks.size > 0;
}

/** When the current run of loads began (the first load after none). */
export function loadsSince(): number {
  return busySince;
}

export function currentFraction(now = Date.now()): number | null {
  return overallFraction(tasks.values(), now);
}

/** Starts a load and returns its key. Starting a key already running restarts its clock. */
export function startLoad(options: { key?: string; expectedMs?: number } = {}): string {
  const key = options.key ?? `load-${++counter}`;
  if (tasks.size === 0) busySince = Date.now();
  tasks.set(key, { startedAt: Date.now(), expectedMs: options.expectedMs ?? DEFAULT_EXPECTED_MS });
  changed();
  return key;
}

/** A load that knows its size reports the fraction it has. */
export function reportLoad(key: string, fraction: number | null) {
  const task = tasks.get(key);
  if (!task) return;
  task.measured = fraction;
  changed();
}

export function endLoad(key: string) {
  if (tasks.delete(key)) changed();
}
