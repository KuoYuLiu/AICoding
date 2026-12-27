"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessageView } from "@/lib/ai/chat-constants";
import type { LatestRunViews, RunKind, RunView } from "@/lib/attempts/run";

export interface RunnerState extends LatestRunViews {
  running: RunKind | null;
  error: { kind: RunKind; message: string } | null;
  /** The code was edited after this result: it is for an older version of the program. */
  outdated: Record<RunKind, boolean>;
}

const KINDS: readonly RunKind[] = ["run", "submit", "terminal"];

/** Same program apart from trailing spaces and line endings. */
function sameCode(a: string, b: string): boolean {
  const normalize = (text: string) => text.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd();
  return normalize(a) === normalize(b);
}

const isOutdated = (view: RunView | null, code: string) => Boolean(view && view.code !== undefined && !sameCode(view.code, code));

const outdatedOf = (views: LatestRunViews, code: string): Record<RunKind, boolean> => ({
  run: isOutdated(views.run, code),
  submit: isOutdated(views.submit, code),
  terminal: isOutdated(views.terminal, code),
});

export function useRunner(
  attemptId: string,
  initial: LatestRunViews,
  /** The code in the editor when the page opened. */
  initialCode: string,
  /** Called when a submission passes everything and the assistant opens the reflection stage. */
  onReflection?: (message: ChatMessageView) => void,
  /** Called with every submission's result. */
  onSubmitted?: (counts: { passed: number; total: number }) => void,
) {
  const [state, setState] = useState<RunnerState>(() => ({
    ...initial,
    running: null,
    error: null,
    outdated: outdatedOf(initial, initialCode),
  }));
  const busy = useRef(false);
  const views = useRef<LatestRunViews>({ run: initial.run, submit: initial.submit, terminal: initial.terminal });
  useEffect(() => {
    views.current = { run: state.run, submit: state.submit, terminal: state.terminal };
  }, [state.run, state.submit, state.terminal]);

  /** Call on every edit: marks results that no longer match the code (no re-render when nothing changes). */
  const codeChanged = useCallback((code: string) => {
    const outdated = outdatedOf(views.current, code);
    setState((current) => (KINDS.every((kind) => current.outdated[kind] === outdated[kind]) ? current : { ...current, outdated }));
  }, []);

  const execute = useCallback(
    /** `stdin`: the terminal's input; ignored for the other kinds. */
    async (kind: RunKind, code: string, stdin = "") => {
      // Ignore clicks while a run is in progress.
      if (busy.current) return;
      busy.current = true;
      setState((current) => ({ ...current, running: kind, error: null }));

      try {
        const response = await fetch(`/api/attempts/${attemptId}/${kind}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(kind === "terminal" ? { code, stdin } : { code }),
        });
        const data = (await response.json().catch(() => ({}))) as (RunView & { reflection?: ChatMessageView }) | { error?: string };
        if (!response.ok || !("kind" in data)) {
          const message = "error" in data && data.error ? data.error : "執行失敗，請稍後再試。";
          setState((current) => ({ ...current, running: null, error: { kind, message } }));
          return;
        }
        const { reflection, ...view } = data;
        // The result is for the code that was sent; edits made while it ran show up on the next keystroke.
        const result = { ...(view as RunView), code };
        views.current = { ...views.current, [kind]: result };
        setState((current) => ({ ...current, [kind]: result, running: null, error: null, outdated: { ...current.outdated, [kind]: false } }));
        if (reflection) onReflection?.(reflection);
        if (result.kind === "submit") onSubmitted?.({ passed: result.passed, total: result.total });
      } catch {
        setState((current) => ({ ...current, running: null, error: { kind, message: "連線中斷，請檢查網路後再試一次。" } }));
      } finally {
        busy.current = false;
      }
    },
    [attemptId, onReflection, onSubmitted],
  );

  return { state, execute, codeChanged };
}
