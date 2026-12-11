"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { LoadingProgress } from "@/components/ui/loading-progress";
import { GradeStatusBadge } from "@/components/ui/grade-status-badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { fetchJsonWithProgress } from "@/lib/progress/fetch";
import { expectedMsForItems } from "@/lib/progress/progress";
import type { QueueCount, QueueGroup, QueueItem } from "@/lib/grading/review";
import { filterByReviewStatus, groupByProblem, isWaitingStatus, parseOpenProblems, parseReviewStatus, REVIEW_STATUS_TABS, reviewStatusCounts, type ReviewStatusTab } from "@/lib/grading/review-status";

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

/** The URL parameter keeping one assignment's chosen status tab, so coming back from an attempt opens the same tab. */
function statusParam(groupId: string | null): string {
  return `status-${groupId ?? "removed"}`;
}

/** The URL parameter keeping which problems are unfolded in one assignment. */
function openParam(groupId: string | null): string {
  return `open-${groupId ?? "removed"}`;
}

type Rows = QueueItem[] | "error";

/**
 * One assignment or exam on a course's review list, with its own grade status tabs above the table.
 * It opens on「AI 已評」so the teacher goes straight to grades waiting for review. Attempts are split by problem,
 * each folded until the teacher opens it, so a large assignment stays a short list of problems. The page sends
 * only counts; a problem's attempts are read from the server when it is opened.
 */
export function ReviewGroup({ courseId, group }: { courseId: string; group: QueueGroup<QueueCount> }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const param = statusParam(group.id);
  const [status, setStatus] = useState<ReviewStatusTab>(() => {
    const chosen = params.get(param);
    if (chosen) return parseReviewStatus(chosen);
    // Opens on what the teacher has to look at next; an assignment with nothing AI graded opens on everything.
    return group.items.some((item) => item.gradeStatus === "AI_GRADED") ? "ai-graded" : "all";
  });
  const tabs = reviewStatusCounts(group.items, status);
  const problems = groupByProblem(filterByReviewStatus(group.items, status));
  // Every problem starts folded; the ones the teacher opens stay open in the URL, so coming back from an attempt keeps them.
  const [open, setOpen] = useState<Set<string>>(() => parseOpenProblems(params.get(openParam(group.id))));
  const allOpen = problems.length > 0 && problems.every((problem) => open.has(problem.problemId));
  const [rows, setRows] = useState<Record<string, Rows>>({});
  // How much of each opened problem's attempts has arrived, when the server says the size.
  const [progress, setProgress] = useState<Record<string, number | null>>({});
  const requested = useRef(new Set<string>());
  const generation = useRef(0);

  // The rows belong to the counts the page has now. When the server sends new counts (the teacher confirmed a grade
  // and came back, or reopened this tab) or the list is shown again, the opened problems are read again, so an
  // attempt whose status changed moves to its new tab. Answers to an older read are dropped.
  useEffect(() => {
    generation.current += 1;
    requested.current.clear();
  }, [group]);

  // Reads each opened problem's attempts; the old rows stay on screen until the new ones arrive.
  useEffect(() => {
    const current = generation.current;
    for (const problemId of open) {
      if (requested.current.has(problemId)) continue;
      requested.current.add(problemId);
      const size = group.items.filter((item) => item.problemId === problemId).reduce((sum, item) => sum + item.count, 0);
      fetchJsonWithProgress<{ items: QueueItem[] }>(`/api/teacher/courses/${courseId}/review?problemId=${encodeURIComponent(problemId)}`, {
        init: { cache: "no-store" },
        expectedMs: expectedMsForItems(size),
        onProgress: (fraction) => {
          if (current === generation.current) setProgress((all) => ({ ...all, [problemId]: fraction }));
        },
      })
        .then((data) => {
          if (current === generation.current) setRows((rows) => ({ ...rows, [problemId]: data.items }));
        })
        .catch(() => {
          if (current !== generation.current) return;
          requested.current.delete(problemId);
          setRows((rows) => ({ ...rows, [problemId]: "error" }));
        });
    }
  }, [open, courseId, group]);

  function retry(problemId: string) {
    setRows((current) => {
      const next = { ...current };
      delete next[problemId];
      return next;
    });
    // A new set object runs the effect again for the problem that failed.
    setOpen((current) => new Set(current));
  }
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const key = group.id ?? "removed";
  const headingId = `review-group-${key}`;
  const panelId = `review-panel-${key}`;

  // Kept in the URL without asking the server again: the rows are all here already.
  function writeParam(name: string, value: string) {
    const search = new URLSearchParams(window.location.search);
    if (value) search.set(name, value);
    else search.delete(name);
    const query = search.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }

  function setOpenProblems(ids: string[]) {
    setOpen(new Set(ids));
    writeParam(openParam(group.id), ids.join(","));
  }

  function toggle(problemId: string) {
    const next = new Set(open);
    if (next.has(problemId)) next.delete(problemId);
    else next.add(problemId);
    setOpenProblems([...next]);
  }

  function select(next: ReviewStatusTab, focus = false) {
    setStatus(next);
    writeParam(param, next);
    if (focus) buttons.current[tabs.findIndex((tab) => tab.id === next)]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const target = event.key === "ArrowRight" ? (index === last ? 0 : index + 1) : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1) : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (target === null) return;
    event.preventDefault();
    select(tabs[target].id, true);
  }

  const statusLabel = REVIEW_STATUS_TABS.find((tab) => tab.id === status)?.label ?? "全部";

  return (
    <section aria-labelledby={headingId} data-testid="review-group" className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id={headingId} className="text-sm font-semibold">{group.title}</h3>
          {group.mode === "EXAM" && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">考試</span>}
          {group.mode === "HOMEWORK" && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">作業</span>}
          {group.endsAt && <span className="text-xs text-zinc-500">截止 {formatTime(group.endsAt)}</span>}
        </div>
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          {group.waiting > 0 ? <span className="font-medium text-indigo-700 dark:text-indigo-300">待處理 {group.waiting} 份</span> : "都已處理"} · 共 {group.total} 份
        </span>
      </div>

      <div role="tablist" aria-label={`${group.title}的成績狀態`} className="flex gap-1 overflow-x-auto border-b border-zinc-200 px-3 dark:border-zinc-800">
        {tabs.map((tab, index) => {
          const selected = tab.id === status;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`review-tab-${key}-${tab.id}`}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              data-testid={`review-status-${tab.id}`}
              onClick={() => select(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-xs font-medium whitespace-nowrap transition outline-none focus-visible:rounded-t-md focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
                selected
                  ? "border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                  : "border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 tabular-nums ${
                  tab.id === "ai-graded" && tab.count > 0
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={panelId} aria-labelledby={`review-tab-${key}-${status}`}>
        {problems.length === 0 ? (
          <p data-testid="review-status-empty" className="px-4 py-8 text-center text-sm text-zinc-500">
            這份{group.mode === "EXAM" ? "考試" : "作業"}沒有「{statusLabel}」的作答。
          </p>
        ) : (
          <>
            {problems.length > 1 && (
              <div className="flex justify-end border-b border-zinc-100 px-4 py-1.5 dark:border-zinc-800">
                <button
                  type="button"
                  data-testid="review-toggle-all"
                  onClick={() => setOpenProblems(allOpen ? [] : problems.map((problem) => problem.problemId))}
                  className="rounded-md px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                >
                  {allOpen ? "全部收合" : "全部展開"}
                </button>
              </div>
            )}
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {problems.map((problem) => {
                const expanded = open.has(problem.problemId);
                const bodyId = `review-problem-${key}-${problem.problemId}`;
                return (
                  <li key={problem.problemId} data-testid="review-problem">
                    <h4>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={bodyId}
                        onClick={() => toggle(problem.problemId)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40 dark:hover:bg-zinc-800/40"
                      >
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className={`size-4 shrink-0 text-zinc-500 transition-transform ${expanded ? "rotate-90" : ""}`}>
                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z" clipRule="evenodd" />
                        </svg>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{problem.title}</span>
                        {problem.waiting > 0 && (
                          <span data-testid="review-problem-waiting" className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            待處理 {problem.waiting}
                          </span>
                        )}
                        <span data-testid="review-problem-count" className="shrink-0 text-xs tabular-nums text-zinc-500">{problem.total} 份</span>
                      </button>
                    </h4>
                    {expanded && !Array.isArray(rows[problem.problemId]) && (
                      <div id={bodyId} className="border-t border-zinc-100 px-11 py-4 text-sm dark:border-zinc-800">
                        {rows[problem.problemId] === "error" ? (
                          <p role="alert" className="text-rose-700 dark:text-rose-300">
                            作答載入失敗。
                            <button type="button" onClick={() => retry(problem.problemId)} className="ml-2 font-medium text-indigo-700 underline dark:text-indigo-300">
                              再試一次
                            </button>
                          </p>
                        ) : (
                          <LoadingProgress label="作答載入中" detail={`${problem.total} 份`} fraction={progress[problem.problemId]} expectedMs={expectedMsForItems(problem.total)} className="!mx-0" />
                        )}
                      </div>
                    )}
                    {expanded && Array.isArray(rows[problem.problemId]) && (
                      <div id={bodyId} className="relative overflow-x-auto border-t border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-950/20">
                        <table className="w-full min-w-[40rem] text-left text-sm">
                          <caption className="sr-only">{problem.title}的作答</caption>
                          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
                            <tr>
                              <th scope="col" className="py-2 pr-4 pl-11 font-medium">學生</th>
                              <th scope="col" className="px-4 py-2 font-medium">作答</th>
                              <th scope="col" className="px-4 py-2 font-medium">結束時間</th>
                              <th scope="col" className="px-4 py-2 font-medium">成績狀態</th>
                              <th scope="col" className="px-4 py-2 text-right font-medium">總分</th>
                              <th scope="col" className="px-4 py-2 font-medium"><span className="sr-only">動作</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                            {filterByReviewStatus(rows[problem.problemId] as QueueItem[], status).map((item) => (
                              <tr key={item.attemptId} data-testid="queue-row" className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                                <td className="py-3 pr-4 pl-11">
                                  <p className="font-medium">{item.studentName}</p>
                                  <p className="text-xs text-zinc-500">{item.studentNumber ? `${item.studentNumber} · ${item.studentEmail}` : item.studentEmail}</p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3">
                                  <div className="flex items-center gap-1.5">
                                    <StatusBadge status={item.attemptStatus} />
                                    {item.flaggedEdits > 0 && (
                                      <span title="疑似貼上：程式或對話中有大段文字瞬間出現，或輸入速度不像手打" className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                        ⚑ {item.flaggedEdits}
                                      </span>
                                    )}
                                    {item.integrityFlags > 0 && (
                                      <span data-testid="integrity-flag" title="防弊偵測：禁止複製貼上被關閉，或偵測到自動化瀏覽器／代理 AI 操作" className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-800 dark:bg-rose-500/25 dark:text-rose-200">
                                        ⚠ 防弊 {item.integrityFlags}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3 tabular-nums text-zinc-600 dark:text-zinc-400">{formatTime(item.finishedAt)}</td>
                                <td className="px-4 py-3">
                                  <GradeStatusBadge status={item.gradeStatus} />
                                  {item.gradeVersion !== null && item.gradeVersion > 1 && <span className="ml-1.5 text-xs text-zinc-500">第 {item.gradeVersion} 版</span>}
                                </td>
                                <td className="px-4 py-3 text-right font-semibold tabular-nums">{item.total ?? "—"}</td>
                                <td className="px-4 py-3 text-right">
                                  <Link
                                    href={`/teacher/attempts/${item.attemptId}`}
                                    className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                  >
                                    {isWaitingStatus(item.gradeStatus) ? "審核" : "查看"}
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
