import Link from "next/link";
import { UnlockExamButton } from "@/components/teacher/unlock-exam-button";
import { EXAM_EVENT_LABELS, type LockedAttempt } from "@/lib/exam/repository";
import { formatTaipeiShort } from "@/lib/format/time";

const SHORT_LABELS: Record<string, string> = {
  hidden: "切換分頁",
  blur: "切換視窗",
  fullscreen_exit: "離開全螢幕",
  paste: "疑似貼上",
  tamper: "關閉防護",
  automation: "自動化程式",
};

interface LockedGroup {
  id: string | null;
  title: string;
  exam: boolean;
  items: LockedAttempt[];
}

function groupLocked(items: LockedAttempt[]): LockedGroup[] {
  const groups = new Map<string | null, LockedGroup>();
  for (const item of items) {
    const key = item.assignment?.id ?? null;
    let group = groups.get(key);
    if (!group) {
      group = { id: key, title: item.assignment?.title ?? "已移出課程的題目", exam: item.assignment?.mode === "EXAM", items: [] };
      groups.set(key, group);
    }
    group.items.push(item);
  }
  for (const group of groups.values()) group.items.sort((a, b) => a.problemOrder - b.problemOrder || (a.studentNumber ?? "").localeCompare(b.studentNumber ?? ""));
  return [...groups.values()].sort((a, b) => (a.id === null ? 1 : 0) - (b.id === null ? 1 : 0));
}

/**
 * Attempts locked for reaching the violation limit, per assignment or exam, each with what was counted
 * and (for the course's teacher) a button to reopen it. Shown on the course's review tab.
 */
export function LockedAttempts({ courseId, items, canUnlock }: { courseId: string; items: LockedAttempt[]; canUnlock: boolean }) {
  if (items.length === 0) return null;
  const groups = groupLocked(items);
  return (
    <section aria-labelledby="locked-heading" data-testid="locked-attempts" className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 shadow-sm dark:border-rose-500/30 dark:bg-rose-500/5 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="locked-heading" className="text-sm font-semibold text-rose-800 dark:text-rose-200">
          被鎖定的作答 <span className="tabular-nums">{items.length}</span> 份
        </h2>
        <p className="text-xs text-rose-800/80 dark:text-rose-200/80">
          違規次數達到上限的題目不能再作答與提交，先記 0 分。{canUnlock ? "解鎖後學生可繼續作答，違規次數歸零。" : "只有開課老師能解鎖。"}
        </p>
      </div>
      <div className="mt-3 space-y-3">
        {groups.map((group) => (
          <div key={group.id ?? "removed"} className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="flex items-center gap-2 border-b border-zinc-200 px-4 py-2 text-sm font-medium dark:border-zinc-800">
              <span className={`rounded px-1.5 py-0.5 text-xs ${group.exam ? "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}>{group.exam ? "考試" : "作業"}</span>
              {group.title}
              <span className="text-xs font-normal text-zinc-500">{group.items.length} 份</span>
            </h3>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {group.items.map((item) => (
                <li key={item.attemptId} data-testid="locked-row" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-medium">
                      {item.studentNumber && <span className="mr-2 tabular-nums text-zinc-500">{item.studentNumber}</span>}
                      {item.studentName}
                      <span className="mx-2 text-zinc-400">·</span>
                      <span className="font-normal">{item.problemTitle}</span>
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      違規 {item.leaveCount}
                      {item.leaveLimit !== null && ` / ${item.leaveLimit}`} 次
                      {item.violations.length > 0 && <>（{item.violations.map((violation) => `${SHORT_LABELS[violation.kind] ?? EXAM_EVENT_LABELS[violation.kind] ?? violation.kind} ${violation.count}`).join("、")}）</>}
                      {item.lockedAt && <> · {formatTaipeiShort(item.lockedAt)} 鎖定</>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/teacher/attempts/${item.attemptId}`} className="rounded-lg px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-500/10">
                      檢視紀錄
                    </Link>
                    {canUnlock && !item.published && <UnlockExamButton attemptId={item.attemptId} courseId={courseId} inList label="解鎖" />}
                    {item.published && <span className="text-xs text-zinc-500">成績已公佈，不能解鎖</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
