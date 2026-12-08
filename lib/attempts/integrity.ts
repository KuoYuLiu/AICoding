/**
 * Integrity checks run in the student's browser while answering (components/workspace/use-integrity.ts):
 *
 * - `tamper`: the paste/copy blocks no longer work (a browser extension stopped our listeners) or the
 *   browser functions they rely on were replaced.
 * - `automation`: the page is driven by an automated browser or an agent (WebDriver, Playwright,
 *   Puppeteer traces, or keyboard/mouse events not made by a person).
 *
 * Both run in the browser and can be got around; they make it harder and leave a record, not a proof.
 * Agents that drive a normal browser through the debugger protocol send events the browser counts as
 * real; text they type quickly is still caught by the paste detector (lib/attempts/paste-detect.ts).
 */

export const INTEGRITY_KINDS = ["tamper", "automation"] as const;
export type IntegrityKind = (typeof INTEGRITY_KINDS)[number];

/** Stored with the event for the teacher (ExamEvent.detail). */
export const DETAIL_CHARS = 300;

/** How often the browser checks that the paste/copy blocks still work. */
export const PROBE_INTERVAL_MS = 15_000;

export interface IntegrityReport {
  kind: IntegrityKind;
  detail: string;
}

/** Validates what the browser reports. */
export function parseIntegrityReport(body: unknown): IntegrityReport | null {
  if (typeof body !== "object" || body === null) return null;
  const { kind, detail } = body as Record<string, unknown>;
  if (!INTEGRITY_KINDS.includes(kind as IntegrityKind)) return null;
  if (typeof detail !== "string" || !detail.trim()) return null;
  return { kind: kind as IntegrityKind, detail: detail.trim().slice(0, DETAIL_CHARS) };
}

/** Globals that automation drivers leave in the page. */
const DRIVER_GLOBALS: readonly RegExp[] = [
  /^\$?cdc_/, // ChromeDriver
  /^\$?wdc_/,
  /^__playwright/,
  /^__pw_/,
  /^__puppeteer/,
  /^puppeteer_/,
  /^__selenium/,
  /^__webdriver/,
  /^__driver_/,
  /^__fxdriver/,
  /^_selenium$/,
  /^_Selenium_IDE_Recorder$/,
  /^callSelenium$/,
  /^callPhantom$/,
  /^_phantom$/,
  /^__nightmare$/,
  /^domAutomation(Controller)?$/,
  /^__lastWatirAlert$/,
];

/** Attributes some drivers put on <html>. */
const DRIVER_ATTRIBUTES: readonly string[] = ["webdriver", "selenium", "driver"];

export interface BrowserTraces {
  webdriver: boolean;
  userAgent: string;
  /** Names of the page's global properties (window and document). */
  globals: readonly string[];
  /** Attribute names on <html>. */
  rootAttributes: readonly string[];
}

/** What gives the page away as automated, in words for the teacher; empty when nothing does. */
export function automationTraces(traces: BrowserTraces): string[] {
  const found: string[] = [];
  if (traces.webdriver) found.push("navigator.webdriver 為 true（瀏覽器由自動化程式控制）");
  if (/HeadlessChrome|PhantomJS/.test(traces.userAgent)) found.push(`瀏覽器識別字串像自動化工具：${traces.userAgent.slice(0, 120)}`);
  const globals = traces.globals.filter((name) => DRIVER_GLOBALS.some((pattern) => pattern.test(name)));
  if (globals.length > 0) found.push(`頁面上有自動化工具留下的變數：${globals.slice(0, 5).join("、")}`);
  const attributes = traces.rootAttributes.filter((name) => DRIVER_ATTRIBUTES.includes(name.toLowerCase()));
  if (attributes.length > 0) found.push(`頁面上有自動化工具加的屬性：${attributes.join("、")}`);
  return found;
}

/** Events a person makes; a script that fires them (isTrusted false) is typing or clicking for them. */
export const HUMAN_EVENTS = ["keydown", "keyup", "beforeinput", "mousedown", "mouseup", "click", "pointerdown", "touchstart"] as const;

export const UNTRUSTED_EVENT_DETAIL: Record<(typeof HUMAN_EVENTS)[number], string> = {
  keydown: "按鍵",
  keyup: "按鍵",
  beforeinput: "輸入文字",
  mousedown: "滑鼠點擊",
  mouseup: "滑鼠點擊",
  click: "點擊",
  pointerdown: "點擊",
  touchstart: "觸控",
};

/** True when a function is still the browser's own (not replaced by an extension or script). */
export function isNativeFunction(fn: unknown, toString: (this: unknown) => string = Function.prototype.toString): boolean {
  if (typeof fn !== "function") return false;
  try {
    return /\{\s*\[native code\]\s*\}\s*$/.test(toString.call(fn));
  } catch {
    return false;
  }
}

export const INTEGRITY_LABELS: Record<IntegrityKind, string> = {
  tamper: "防複製貼上的保護被移除或改寫（可能是瀏覽器外掛）",
  automation: "偵測到自動化瀏覽器或代理 AI 操作（不是真人輸入）",
};

/**
 * The automation check is always on, except in the end-to-end tests: Playwright itself is an
 * automated browser. Never set INTEGRITY_AUTOMATION_CHECK=off in a real deployment.
 */
export function automationCheckEnabled(env: Record<string, string | undefined>): boolean {
  return env.INTEGRITY_AUTOMATION_CHECK !== "off";
}
