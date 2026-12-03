import Link from "next/link";
import { GradeStatusBadge } from "@/components/ui/grade-status-badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { groupQueueByAssignment, needsReview, type QueueItem } from "@/lib/grading/review";
import { filterByReviewStatus, REVIEW_STATUS_TABS, reviewStatusCounts, type ReviewStatusTab } from "@/lib/grading/review-status";

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

/**
 * A course's finished attempts, one table per assignment or exam. Tabs above the tables pick a grade status;
 * the chosen one lives in ?status= so the server renders only those rows.
 */
export function ReviewQueue({ courseId, items, canPublish, status }: { courseId: string; items: QueueItem[]; canPublish: boolean; status: ReviewStatusTab }) {
  const waiting = items.filter((item) => needsReview(item.gradeStatus)).length;
  const shown = filterByReviewStatus(items, status);
  const groups = groupQueueByAssignment(shown);
  const statusLabel = REVIEW_STATUS_TABS.find((tab) => tab.id === status)?.label ?? "全部";

  return (
    <section aria-labelledby="review-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="review-heading" className="text-sm font-semibold">審核作答</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            這門課的作業與考試作答。AI 評分後由你確認，{canPublish ? "按「公佈」學生才看得到成績。" : "開課老師按「公佈」學生才看得到成績。"}
          </p>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          待處理 <span data-testid="review-waiting" className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{waiting}</span> 份，共 {items.length} 份
        </p>
      </div>

      {items.length > 0 && (
        <nav aria-label="依成績狀態篩選" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/70">
            {reviewStatusCounts(items, status).map((tab) => {
              const current = tab.id === status;
              const href = tab.id === "all" ? `/teacher/courses/${courseId}?tab=review` : `/teacher/courses/${courseId}?tab=review&status=${tab.id}`;
              return (
                <li key={tab.id}>
                  <Link
                    href={href}
                    scroll={false}
                    aria-current={current ? "page" : undefined}
                    data-testid={`review-status-${tab.id}`}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
                      current
                        ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-100"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 text-xs tabular-nums ${
                        tab.id === "ai-graded" && tab.count > 0
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          : "bg-zinc-200/70 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="font-medium">還沒有學生結束作答</p>
          <p className="mt-1 text-sm text-zinc-500">學生按下「結束作答」或作業截止後，作答會依作業出現在這裡。</p>
        </div>
      ) : groups.length === 0 ? (
        <div data-testid="review-status-empty" className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="font-medium">沒有「{statusLabel}」的作答</p>
          <p className="mt-1 text-sm text-zinc-500">換到其他狀態，或選「全部」看這門課所有的作答。</p>
        </div>
      ) : (
        groups.map((group) => {
          const headingId = `review-group-${group.id ?? "removed"}`;
          return (
            <section key={group.id ?? "removed"} aria-labelledby={headingId} data-testid="review-group" className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 id={headingId} className="text-sm font-semibold">{group.title}</h3>
                  {group.mode === "EXAM" && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">考試</span>}
                  {group.mode === "HOMEWORK" && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">作業</span>}
                  {group.endsAt && <span className="text-xs text-zinc-500">截止 {formatTime(group.endsAt)}</span>}
                </div>
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  {group.waiting > 0 ? <span className="font-medium text-indigo-700 dark:text-indigo-300">待處理 {group.waiting} 份</span> : "都已處理"} · 共 {group.items.length} 份
                </span>
              </div>
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[44rem] text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium">學生</th>
                      <th scope="col" className="px-4 py-2 font-medium">題目</th>
                      <th scope="col" className="px-4 py-2 font-medium">作答</th>
                      <th scope="col" className="px-4 py-2 font-medium">結束時間</th>
                      <th scope="col" className="px-4 py-2 font-medium">成績狀態</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">總分</th>
                      <th scope="col" className="px-4 py-2 font-medium"><span className="sr-only">動作</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {group.items.map((item) => (
                      <tr key={item.attemptId} data-testid="queue-row" className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                        <td className="px-4 py-3">
                          <p className="font-medium">{item.studentName}</p>
                          <p className="text-xs text-zinc-500">{item.studentNumber ? `${item.studentNumber} · ${item.studentEmail}` : item.studentEmail}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{item.problemTitle}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={item.attemptStatus} />
                            {item.flaggedEdits > 0 && (
                              <span title="編輯歷程中有大段程式碼瞬間出現" className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                ⚑ {item.flaggedEdits}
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
                            {needsReview(item.gradeStatus) ? "審核" : "查看"}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      )}
    </section>
  );
}
