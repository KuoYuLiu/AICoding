"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition, type KeyboardEvent, type ReactNode } from "react";

export interface CourseTab {
  id: string;
  label: string;
  /** Short note next to the label, such as a count. */
  badge?: string;
  /**
   * The panel. Undefined when the page only read the data of another tab: the panel then shows what it
   * showed last time, or a loading note until the page sends it.
   */
  content?: ReactNode;
}

type Panels = Record<string, ReactNode>;

function withContent(panels: Panels, tabs: CourseTab[]): Panels {
  const next = { ...panels };
  for (const tab of tabs) if (tab.content !== undefined) next[tab.id] = tab.content;
  return next;
}

/**
 * The course page's sections as tabs. The chosen tab is kept in ?tab= so a reload or a saved
 * link opens the same tab, and the page reads only that tab's data. Panels already shown stay
 * mounted, so typing in one survives switching.
 */
export function CourseTabs({ tabs }: { tabs: CourseTab[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const requested = params.get("tab");
  const active = tabs.some((tab) => tab.id === requested) ? requested : tabs[0]?.id;
  const [, startTransition] = useTransition();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [seenTabs, setSeenTabs] = useState(tabs);
  const [panels, setPanels] = useState<Panels>(() => withContent({}, tabs));
  let shown = panels;
  if (seenTabs !== tabs) {
    shown = withContent(panels, tabs);
    setSeenTabs(tabs);
    setPanels(shown);
  }

  function select(id: string, focus = false) {
    const next = new URLSearchParams(params.toString());
    next.set("tab", id);
    // The address changes right away (so the tab shows as chosen and a reload keeps it), then the page
    // reads the newly chosen tab's data.
    window.history.replaceState(null, "", `${pathname}?${next.toString()}`);
    startTransition(() => router.refresh());
    if (focus) buttons.current[tabs.findIndex((tab) => tab.id === id)]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const target = event.key === "ArrowRight" ? (index === last ? 0 : index + 1) : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1) : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (target === null) return;
    event.preventDefault();
    select(tabs[target].id, true);
  }

  return (
    <div>
      <div role="tablist" aria-label="課程內容" className="-mx-4 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 sm:mx-0 sm:px-0 dark:border-zinc-800">
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition outline-none focus-visible:rounded-t-md focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
                selected
                  ? "border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                  : "border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
              {tab.badge && <span className="ml-1.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-xs tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{tab.badge}</span>}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => {
        const content = tab.id in shown ? shown[tab.id] : undefined;
        return (
          <div key={tab.id} role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} hidden={tab.id !== active} className="pt-6">
            {content === undefined ? (
              tab.id === active && <p role="status" aria-busy="true" className="py-10 text-center text-sm text-zinc-500">
                載入中…
              </p>
            ) : (
              content
            )}
          </div>
        );
      })}
    </div>
  );
}
