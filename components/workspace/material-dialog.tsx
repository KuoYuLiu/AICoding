"use client";

import { useEffect, useRef } from "react";
import { MaterialNote } from "@/components/materials/builtin-material-items";
import { HTML_LANG, MATERIAL_TEXT, type ShownMaterial } from "@/lib/materials/localized";

/** Opens a reference material over the solving screen, so reading it never leaves the page. */
export function MaterialDialog({ material, externalLinks, onClose }: { material: ShownMaterial | null; externalLinks: boolean; onClose: () => void }) {
  const language = material?.language ?? "zh";
  const text = MATERIAL_TEXT[language];
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (material && !dialog.open) dialog.showModal();
    if (!material && dialog.open) dialog.close();
  }, [material]);

  return (
    <dialog
      ref={dialogRef}
      data-testid="material-dialog"
      lang={HTML_LANG[language]}
      aria-labelledby="material-dialog-title"
      onClose={onClose}
      className="m-auto max-h-[min(42rem,calc(100dvh-2rem))] w-[min(40rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm open:flex open:flex-col dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      {material && (
        <>
          <header className="flex shrink-0 items-start justify-between gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
            <div className="min-w-0">
              <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">{text.label}</p>
              <h2 id="material-dialog-title" className="text-base font-semibold">
                {material.title}
              </h2>
              <p className="mt-0.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{material.summary}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {text.close}
            </button>
          </header>
          <div className="min-h-0 overflow-y-auto px-5 py-4">
            <MaterialNote material={material} externalLinks={externalLinks} />
          </div>
        </>
      )}
    </dialog>
  );
}
