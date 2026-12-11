/**
 * How far along a load is, as a fraction from 0 to 1. A load knows its size when the server says how many bytes it
 * sends; otherwise its expected time is estimated from how much it reads (rows, problems), and the bar creeps toward
 * the end without reaching it, so it keeps moving while the page waits and never claims to be done early.
 */

/** Nothing measured yet: the bar still starts a little in so the click shows at once. */
export const START_FRACTION = 0.08;
/** A load with no known size stops here until it is done. */
export const ESTIMATE_CEILING = 0.94;

/** Expected time of a page or tab load with no size hint, in milliseconds. */
export const DEFAULT_EXPECTED_MS = 1_200;
const BASE_MS = 800;
const PER_ITEM_MS = 4;
const MAX_EXPECTED_MS = 20_000;

/** Expected time for a load that reads about `items` rows (attempts, problems, students). */
export function expectedMsForItems(items: number | undefined): number {
  if (items === undefined || !Number.isFinite(items) || items <= 0) return DEFAULT_EXPECTED_MS;
  return Math.min(MAX_EXPECTED_MS, BASE_MS + PER_ITEM_MS * items);
}

/**
 * The estimated fraction after `elapsedMs` of a load expected to take `expectedMs`: about 80% at the expected time,
 * then slower and slower, never past {@link ESTIMATE_CEILING}.
 */
export function estimatedFraction(elapsedMs: number, expectedMs: number): number {
  const ratio = Math.max(0, elapsedMs) / Math.max(1, expectedMs);
  const curve = 1 - Math.exp(-1.7 * ratio);
  return START_FRACTION + (ESTIMATE_CEILING - START_FRACTION) * curve;
}

/** The fraction from bytes received out of a known total, kept inside the bar so it shows before the last byte. */
export function byteFraction(received: number, total: number): number | null {
  if (!Number.isFinite(total) || total <= 0) return null;
  const ratio = Math.min(1, Math.max(0, received) / total);
  return START_FRACTION + (0.98 - START_FRACTION) * ratio;
}

export interface LoadTask {
  startedAt: number;
  expectedMs: number;
  /** Set when the load knows its size (bytes received out of the total). */
  measured?: number | null;
}

/** One task's fraction at `now`: measured when it can be, estimated otherwise. */
export function taskFraction(task: LoadTask, now: number): number {
  if (typeof task.measured === "number") return task.measured;
  return estimatedFraction(now - task.startedAt, task.expectedMs);
}

/** The bar for several loads at once follows the slowest, so it never runs ahead of what is still loading. */
export function overallFraction(tasks: Iterable<LoadTask>, now: number): number | null {
  let lowest: number | null = null;
  for (const task of tasks) {
    const fraction = taskFraction(task, now);
    lowest = lowest === null ? fraction : Math.min(lowest, fraction);
  }
  return lowest;
}

/** Whole percent for the label, never 100 while something is still loading. */
export function percentLabel(fraction: number): number {
  return Math.min(99, Math.max(1, Math.round(fraction * 100)));
}

/** The header the API sends with the uncompressed size of a JSON body, so the browser can show real progress. */
export const BODY_BYTES_HEADER = "X-Body-Bytes";

/** A JSON response that says its own size; Content-Length cannot, because the host may compress the body. */
export function jsonWithSize(data: unknown, init?: ResponseInit): Response {
  const body = JSON.stringify(data);
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  headers.set(BODY_BYTES_HEADER, String(new TextEncoder().encode(body).byteLength));
  return new Response(body, { ...init, headers });
}

/**
 * Decides whether a click on a link starts a page load in this tab: a plain left click on a link to another page of
 * this site. A hash on the same page, a new tab, a download or another site is not a load.
 */
export function isPageLoadClick(
  link: { href: string; target?: string | null; download?: boolean },
  click: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean },
  current: string,
): boolean {
  if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return false;
  if (link.download || (link.target && link.target !== "_self")) return false;
  let to: URL;
  let from: URL;
  try {
    from = new URL(current);
    to = new URL(link.href, from);
  } catch {
    return false;
  }
  if (to.origin !== from.origin) return false;
  return to.pathname !== from.pathname || to.search !== from.search;
}
