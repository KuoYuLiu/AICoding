"use client";

/** Prints the report; browsers offer 「另存為 PDF」 in the same dialog. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 print:hidden dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      列印／存成 PDF
    </button>
  );
}
