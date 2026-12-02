"use client";

import { loader } from "@monaco-editor/react";
import type * as MonacoApi from "monaco-editor";
import type { editor } from "monaco-editor";
import { type RefObject, useEffect, useRef, useState } from "react";
import type { EditSample } from "@/lib/attempts/edit-history";

// Self-hosted copy (scripts/copy-monaco.mjs): no third-party CDN on school networks.
loader.config({ paths: { vs: "/monaco/vs" } });

export type BlockedInput = "paste" | "drop";

interface CodeEditorProps {
  /** Read once when the editor mounts (it may remount when the layout changes). */
  initialValue: () => string;
  language: string;
  dark: boolean;
  readOnly?: boolean;
  onChange: (code: string, edits: EditSample[]) => void;
  onBlockedInput: (kind: BlockedInput) => void;
  /** Ctrl/Cmd + Enter. */
  onRunShortcut?: () => void;
}

type Callbacks = Pick<CodeEditorProps, "initialValue" | "onChange" | "onBlockedInput" | "onRunShortcut">;

const OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  automaticLayout: true,
  fontSize: 14,
  lineHeight: 22,
  fontFamily: "var(--font-geist-mono), ui-monospace, Menlo, Consolas, monospace",
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 12, bottom: 12 },
  tabSize: 4,
  insertSpaces: true,
  renderLineHighlight: "line",
  smoothScrolling: true,
  // No pasting or dropping text in: students type their own code.
  contextmenu: false,
  dragAndDrop: false,
  dropIntoEditor: { enabled: false },
  pasteAs: { enabled: false },
  // A plain textarea keeps the paste/drop DOM events below reliable across browsers.
  editContext: false,
  // Beginners learn more from typing than from completions.
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  wordBasedSuggestions: "off",
  inlineSuggest: { enabled: false },
  parameterHints: { enabled: false },
  accessibilitySupport: "auto",
  ariaLabel: "程式編輯器",
};

/** Wires up the paste/drop guards and change reporting; returns what undoes it. */
function attach(instance: editor.IStandaloneCodeEditor, monaco: typeof MonacoApi, callbacks: RefObject<Callbacks>): () => void {
  const node = instance.getDomNode();
  if (!node) return () => undefined;

  const block = (kind: BlockedInput) => (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    callbacks.current.onBlockedInput(kind);
  };
  const blockPaste = block("paste");
  const blockDrop = block("drop");
  const refuseDrag = (event: DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
  };
  const blockInsertFrom = (event: Event) => {
    const inputType = (event as InputEvent).inputType;
    if (inputType === "insertFromPaste" || inputType === "insertFromPasteAsQuotation") blockPaste(event);
    else if (inputType === "insertFromDrop") blockDrop(event);
  };
  const blockContextMenu = (event: Event) => event.preventDefault();

  // Capture phase: runs before Monaco's own handlers.
  node.addEventListener("paste", blockPaste, true);
  node.addEventListener("drop", blockDrop, true);
  node.addEventListener("dragover", refuseDrag, true);
  node.addEventListener("beforeinput", blockInsertFrom, true);
  node.addEventListener("contextmenu", blockContextMenu, true);

  // Keyboard shortcuts never reach the browser's paste.
  instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyV, () => callbacks.current.onBlockedInput("paste"));
  instance.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.Insert, () => callbacks.current.onBlockedInput("paste"));
  instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyV, () =>
    callbacks.current.onBlockedInput("paste"),
  );

  instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => callbacks.current.onRunShortcut?.());

  // Last line of defence: if a paste slips through anyway, undo it.
  const pasteGuard = instance.onDidPaste(() => {
    instance.trigger("paste-guard", "undo", null);
    callbacks.current.onBlockedInput("paste");
  });

  // Set before listening, so loading the saved code is not recorded as an edit.
  instance.getModel()?.setValue(callbacks.current.initialValue());
  const changes = instance.onDidChangeModelContent((event) => {
    const kind = event.isUndoing ? "undo" : event.isRedoing ? "redo" : "edit";
    const at = Date.now();
    const edits = event.changes.map((change) => ({ at, inserted: change.text.length, deleted: change.rangeLength, kind }) as const);
    callbacks.current.onChange(instance.getValue(), edits);
  });

  instance.focus();
  return () => {
    node.removeEventListener("paste", blockPaste, true);
    node.removeEventListener("drop", blockDrop, true);
    node.removeEventListener("dragover", refuseDrag, true);
    node.removeEventListener("beforeinput", blockInsertFrom, true);
    node.removeEventListener("contextmenu", blockContextMenu, true);
    pasteGuard.dispose();
    changes.dispose();
  };
}

/**
 * Monaco with paste, drop and the context menu disabled.
 * Every content change is reported with its inserted/deleted size for the edit history.
 *
 * The editor is created when this component is shown and disposed when it is hidden. Next.js keeps
 * pages the student navigated away from mounted but hidden, and shows them again on the way back;
 * a wrapper that reuses its first editor then hits a disposed one ("InstantiationService has been disposed").
 */
export function CodeEditor({ initialValue, language, dark, readOnly = false, onChange, onBlockedInput, onRunShortcut }: CodeEditorProps) {
  const container = useRef<HTMLDivElement>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof MonacoApi | null>(null);
  const [ready, setReady] = useState(false);
  const callbacks = useRef<Callbacks>({ initialValue, onChange, onBlockedInput, onRunShortcut });
  useEffect(() => {
    callbacks.current = { initialValue, onChange, onBlockedInput, onRunShortcut };
  });
  // Read when the editor is created; later changes go through the effects below.
  const settings = useRef({ dark, readOnly });
  useEffect(() => {
    settings.current = { dark, readOnly };
  });

  useEffect(() => {
    let cancelled = false;
    let teardown: (() => void) | null = null;
    const init = loader.init();
    init
      .then((monaco) => {
        const node = container.current;
        if (cancelled || !node) return;
        const instance = monaco.editor.create(node, { ...OPTIONS, value: "", language, readOnly: settings.current.readOnly, theme: settings.current.dark ? "vs-dark" : "vs" });
        editorRef.current = instance;
        monacoRef.current = monaco;
        const detach = attach(instance, monaco, callbacks);
        teardown = () => {
          detach();
          const model = instance.getModel();
          instance.dispose();
          model?.dispose();
        };
        setReady(true);
      })
      .catch((error: unknown) => {
        // Cancelled when hidden before Monaco finished loading.
        if ((error as { type?: string } | null)?.type !== "cancelation") console.error("Monaco failed to load", error);
      });
    return () => {
      cancelled = true;
      init.cancel?.();
      teardown?.();
      editorRef.current = null;
      setReady(false);
    };
  }, [language]);

  useEffect(() => {
    editorRef.current?.updateOptions({ readOnly });
  }, [readOnly, ready]);
  useEffect(() => {
    monacoRef.current?.editor.setTheme(dark ? "vs-dark" : "vs");
  }, [dark, ready]);

  return (
    <div className="relative h-full w-full">
      {!ready && <div className="absolute inset-0 grid place-items-center text-sm text-zinc-500">編輯器載入中…</div>}
      <div ref={container} className="h-full w-full" />
    </div>
  );
}
