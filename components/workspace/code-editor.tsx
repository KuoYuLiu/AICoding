"use client";

import { loader } from "@monaco-editor/react";
import type * as MonacoApi from "monaco-editor";
import type { editor } from "monaco-editor";
import { type RefObject, useEffect, useRef, useState } from "react";
import type { EditSample } from "@/lib/attempts/edit-history";
import { isProbe } from "@/lib/attempts/integrity-probe";
import { TypingMonitor } from "@/lib/attempts/paste-detect";
import { textChange } from "@/lib/attempts/revert";
import { suggestionsAt } from "@/lib/editor/completions";
import type { CompletionEntry } from "@/lib/languages";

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
  /** Suggestions to offer (Tab accepts); null turns them off, as in an exam that does not allow them. */
  completions?: CompletionEntry[] | null;
  /** Filled with a function that puts the code back to an earlier value (after an anomaly, lib/attempts/revert.ts). */
  restoreRef?: RefObject<((code: string) => void) | null>;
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
  // Suggestions are off unless the assignment allows them (see HINT_OPTIONS); words come from our own provider.
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  wordBasedSuggestions: "off",
  snippetSuggestions: "none",
  inlineSuggest: { enabled: false },
  parameterHints: { enabled: false },
  accessibilitySupport: "auto",
  ariaLabel: "程式編輯器",
};

/** Suggestions as in VS Code, but Tab (not Enter) accepts one, so Enter always starts a new line. */
const HINT_OPTIONS: editor.IEditorOptions = {
  quickSuggestions: { other: "on", comments: "off", strings: "off" },
  quickSuggestionsDelay: 150,
  suggestOnTriggerCharacters: true,
  acceptSuggestionOnEnter: "off",
  tabCompletion: "off",
  suggest: { showWords: false, showSnippets: false, preview: true, filterGraceful: true },
};

const KIND: Record<string, keyof typeof MonacoApi.languages.CompletionItemKind> = {
  keyword: "Keyword",
  function: "Function",
  method: "Method",
  class: "Class",
  module: "Module",
  constant: "Constant",
  variable: "Variable",
};

/** Our suggestions for one language; returns what removes them. */
function registerSuggestions(monaco: typeof MonacoApi, language: string, entries: CompletionEntry[]): MonacoApi.IDisposable {
  return monaco.languages.registerCompletionItemProvider(language, {
    triggerCharacters: ["."],
    provideCompletionItems(model, position) {
      const linePrefix = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      const result = suggestionsAt(entries, linePrefix, model.getValue());
      const range = new monaco.Range(position.lineNumber, position.column - result.replace, position.lineNumber, position.column);
      return {
        suggestions: result.suggestions.map((item, index) => ({
          label: item.label,
          insertText: item.insertText,
          filterText: item.insertText,
          kind: monaco.languages.CompletionItemKind[KIND[item.kind] ?? "Text"],
          detail: item.detail,
          // Keywords and functions of the language first, then the student's own names.
          sortText: String(index).padStart(4, "0"),
          range,
        })),
      };
    },
  });
}

/** Wires up the paste/drop guards and change reporting; returns what undoes it and a way to put the code back. */
function attach(instance: editor.IStandaloneCodeEditor, monaco: typeof MonacoApi, callbacks: RefObject<Callbacks>): { detach: () => void; restore: (code: string) => void } {
  const node = instance.getDomNode();
  if (!node) return { detach: () => undefined, restore: () => undefined };

  const block = (kind: BlockedInput) => (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    // The integrity check's test paste: refused as usual, without telling the student.
    if (!isProbe(event)) callbacks.current.onBlockedInput(kind);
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

  // Text that likely was not typed (an extension lifting the paste block, or typing the clipboard) is
  // flagged in the edit history with what appeared, for the teacher.
  const monitor = new TypingMonitor();

  // Last line of defence: if a paste slips through anyway, record it and undo it.
  const pasteGuard = instance.onDidPaste((event) => {
    const text = instance.getModel()?.getValueInRange(event.range) ?? "";
    const suspect = monitor.push({ at: Date.now(), text, fromClipboard: true });
    if (suspect) callbacks.current.onChange(instance.getValue(), [{ at: Date.now(), inserted: 0, deleted: 0, kind: "edit", suspect: suspect.kind, text: suspect.text }]);
    instance.trigger("paste-guard", "undo", null);
    callbacks.current.onBlockedInput("paste");
  });

  // Set before listening, so loading the saved code is not recorded as an edit.
  instance.getModel()?.setValue(callbacks.current.initialValue());
  // Putting the code back after an anomaly: one change, recorded as the page's ("revert"), not checked
  // for pasting, and with the undo history cleared so Ctrl+Z cannot bring the removed text back.
  let restoring: { before: string } | null = null;
  const restore = (code: string) => {
    const model = instance.getModel();
    if (!model || model.getValue() === code) return;
    const position = instance.getPosition();
    restoring = { before: model.getValue() };
    try {
      model.setValue(code);
    } finally {
      restoring = null;
    }
    if (position) instance.setPosition(model.validatePosition(position));
  };
  const changes = instance.onDidChangeModelContent((event) => {
    if (restoring) {
      const after = instance.getValue();
      const change = textChange(restoring.before, after);
      callbacks.current.onChange(after, [{ at: Date.now(), inserted: change.insert.length, deleted: change.deleted, kind: "revert", offset: change.offset, insert: change.insert }]);
      return;
    }
    const kind = event.isUndoing ? "undo" : event.isRedoing ? "redo" : "edit";
    const at = Date.now();
    // Monaco lists the changes from the end of the code backwards, so they replay in this order.
    // Each a millisecond apart, so the saved order (by time) is the replay order.
    const edits = event.changes.map((change, index): EditSample => {
      const sample: EditSample = { at: at + index, inserted: change.text.length, deleted: change.rangeLength, kind, offset: change.rangeOffset, insert: change.text };
      // Undo and redo bring back what was there before; only new text is checked.
      const suspect = kind === "edit" ? monitor.push({ at, text: change.text }) : null;
      return suspect ? { ...sample, suspect: suspect.kind, text: suspect.text } : sample;
    });
    callbacks.current.onChange(instance.getValue(), edits);
  });

  // Ready to type at once, unless the student is already elsewhere (writing to the assistant, choosing a
  // language): taking the focus then would send the rest of their typing into the code.
  if (!document.activeElement || document.activeElement === document.body) instance.focus();
  const detach = () => {
    node.removeEventListener("paste", blockPaste, true);
    node.removeEventListener("drop", blockDrop, true);
    node.removeEventListener("dragover", refuseDrag, true);
    node.removeEventListener("beforeinput", blockInsertFrom, true);
    node.removeEventListener("contextmenu", blockContextMenu, true);
    pasteGuard.dispose();
    changes.dispose();
  };
  return { detach, restore };
}

/**
 * Monaco with paste, drop and the context menu disabled.
 * Every content change is reported with its inserted/deleted size for the edit history.
 *
 * The editor is created when this component is shown and disposed when it is hidden. Next.js keeps
 * pages the student navigated away from mounted but hidden, and shows them again on the way back;
 * a wrapper that reuses its first editor then hits a disposed one ("InstantiationService has been disposed").
 */
export function CodeEditor({ initialValue, language, dark, readOnly = false, onChange, onBlockedInput, onRunShortcut, completions = null, restoreRef }: CodeEditorProps) {
  const container = useRef<HTMLDivElement>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof MonacoApi | null>(null);
  const [ready, setReady] = useState(false);
  const callbacks = useRef<Callbacks>({ initialValue, onChange, onBlockedInput, onRunShortcut });
  useEffect(() => {
    callbacks.current = { initialValue, onChange, onBlockedInput, onRunShortcut };
  });
  // Read when the editor is created; later changes go through the effects below.
  const settings = useRef({ dark, readOnly, completions, restoreRef });
  useEffect(() => {
    settings.current = { dark, readOnly, completions, restoreRef };
  });

  useEffect(() => {
    let cancelled = false;
    let teardown: (() => void) | null = null;
    const init = loader.init();
    init
      .then((monaco) => {
        const node = container.current;
        if (cancelled || !node) return;
        const hints = settings.current.completions;
        const instance = monaco.editor.create(node, {
          ...OPTIONS,
          ...(hints ? HINT_OPTIONS : {}),
          value: "",
          language,
          readOnly: settings.current.readOnly,
          theme: settings.current.dark ? "vs-dark" : "vs",
        });
        editorRef.current = instance;
        monacoRef.current = monaco;
        const { detach, restore } = attach(instance, monaco, callbacks);
        const target = settings.current.restoreRef;
        if (target) target.current = restore;
        const provider = hints ? registerSuggestions(monaco, language, hints) : null;
        teardown = () => {
          if (target?.current === restore) target.current = null;
          provider?.dispose();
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
      <div ref={container} data-integrity="editor" className="h-full w-full" />
    </div>
  );
}
