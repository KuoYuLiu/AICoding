"use client";

import { useEffect, useRef } from "react";
import {
  automationTraces,
  HUMAN_EVENTS,
  isNativeFunction,
  PROBE_INTERVAL_MS,
  UNTRUSTED_EVENT_DETAIL,
  type IntegrityKind,
} from "@/lib/attempts/integrity";
import { markProbe } from "@/lib/attempts/integrity-probe";

/** Captured when this module loads, before an extension that runs later can replace it. */
const nativeToString = Function.prototype.toString;

/** Browser functions the blocks rely on; an extension that replaces one can switch the blocks off. */
function replacedFunctions(): string[] {
  const checks: [string, unknown][] = [
    ["EventTarget.addEventListener", EventTarget.prototype.addEventListener],
    ["EventTarget.removeEventListener", EventTarget.prototype.removeEventListener],
    ["EventTarget.dispatchEvent", EventTarget.prototype.dispatchEvent],
    ["Event.preventDefault", Event.prototype.preventDefault],
    ["Event.stopPropagation", Event.prototype.stopPropagation],
    ["Event.stopImmediatePropagation", Event.prototype.stopImmediatePropagation],
    ["Event.defaultPrevented", Object.getOwnPropertyDescriptor(Event.prototype, "defaultPrevented")?.get],
    ["Document.hasFocus", Document.prototype.hasFocus],
    ["Document.visibilityState", Object.getOwnPropertyDescriptor(Document.prototype, "visibilityState")?.get],
    ["Function.toString", Function.prototype.toString],
  ];
  return checks.filter(([, fn]) => !isNativeFunction(fn, nativeToString)).map(([name]) => name);
}

function fakeClipboardEvent(type: "paste" | "copy"): ClipboardEvent {
  let clipboardData: DataTransfer | null = null;
  try {
    clipboardData = new DataTransfer();
  } catch {
    // Older Safari: no DataTransfer constructor; the blocks never read the data anyway.
  }
  return markProbe(new ClipboardEvent(type, { bubbles: true, cancelable: true, composed: true, clipboardData }));
}

/** True when the event was refused (as the blocks do), false when something let it through. */
function refused(target: EventTarget, type: "paste" | "copy"): boolean {
  const event = fakeClipboardEvent(type);
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

/** What no longer works; empty when every block is in place. */
function brokenBlocks(noCopy: boolean): string[] {
  const broken: string[] = [];
  // Monaco's hidden textarea; missing while the editor loads.
  const editor = document.querySelector<HTMLTextAreaElement>("[data-integrity=editor] textarea");
  if (editor && !refused(editor, "paste")) broken.push("程式編輯器的禁止貼上失效");
  const chat = document.querySelector<HTMLTextAreaElement>("#assistant-input");
  if (chat && !chat.disabled && !refused(chat, "paste")) broken.push("AI 助理對話框的禁止貼上失效");
  if (noCopy && !refused(document.body, "copy")) broken.push("作答畫面的禁止複製失效");
  const replaced = replacedFunctions();
  if (replaced.length > 0) broken.push(`瀏覽器函式被改寫：${replaced.join("、")}`);
  return broken;
}

function browserTraces(): string[] {
  let globals: string[] = [];
  try {
    globals = [...Object.getOwnPropertyNames(window), ...Object.getOwnPropertyNames(document)];
  } catch {
    // Some properties throw when listed in odd embeddings; the other checks still run.
  }
  return automationTraces({
    webdriver: navigator.webdriver === true,
    userAgent: navigator.userAgent,
    globals,
    rootAttributes: document.documentElement.getAttributeNames(),
  });
}

/**
 * While a student answers, checks every few seconds that the paste and copy blocks still work, and
 * (when `automationCheck`) looks for an automated browser or scripted keyboard and mouse events.
 * Each kind of finding is reported once per page.
 */
export function useIntegrity({
  active,
  noCopy,
  automationCheck,
  onFound,
}: {
  active: boolean;
  noCopy: boolean;
  automationCheck: boolean;
  onFound: (kind: IntegrityKind, detail: string) => void;
}) {
  const report = useRef(onFound);
  useEffect(() => {
    report.current = onFound;
  });

  useEffect(() => {
    if (!active) return;
    // Each kind once per page, with everything found at that moment: one violation, not one per place.
    const reported = new Set<IntegrityKind>();
    const found = (kind: IntegrityKind, details: string[]) => {
      if (details.length === 0 || reported.has(kind)) return;
      reported.add(kind);
      report.current(kind, details.join("；"));
    };

    const check = () => {
      found("tamper", brokenBlocks(noCopy));
      if (automationCheck) found("automation", browserTraces());
    };
    // The first check waits for the editor and the blocks to be set up.
    const first = setTimeout(check, 3_000);
    const interval = setInterval(check, PROBE_INTERVAL_MS);

    // Keys and clicks made by a script (not the person) mean something types or clicks for them.
    const onEvent = (event: Event) => {
      if (event.isTrusted) return;
      found("automation", [`程式觸發的${UNTRUSTED_EVENT_DETAIL[event.type as (typeof HUMAN_EVENTS)[number]] ?? event.type}事件（${event.type}），不是真人操作`]);
    };
    if (automationCheck) for (const type of HUMAN_EVENTS) window.addEventListener(type, onEvent, true);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      if (automationCheck) for (const type of HUMAN_EVENTS) window.removeEventListener(type, onEvent, true);
    };
  }, [active, noCopy, automationCheck]);
}
