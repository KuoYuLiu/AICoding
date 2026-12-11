import { LockedAttempts } from "@/components/teacher/locked-attempts";
import { ReviewGroup } from "@/components/teacher/review-group";
import type { LockedAttempt } from "@/lib/exam/repository";
import { groupQueueByAssignment, type QueueCount } from "@/lib/grading/review";

/** A course's finished attempts, one card per assignment or exam with its own grade status tabs, split by problem inside. */
/** `locked`: attempts locked for reaching the violation limit, listed first for the teacher to unlock. */
export function ReviewQueue({ courseId, counts, canPublish, locked = [], canUnlock = false }: { courseId: string; counts: QueueCount[]; canPublish: boolean; locked?: LockedAttempt[]; canUnlock?: boolean }) {
  const groups = groupQueueByAssignment(counts);
  const waiting = groups.reduce((sum, group) => sum + group.waiting, 0);
  const total = groups.reduce((sum, group) => sum + group.total, 0);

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
          待處理 <span data-testid="review-waiting" className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{waiting}</span> 份，共 {total} 份
        </p>
      </div>

      <LockedAttempts courseId={courseId} items={locked} canUnlock={canUnlock} />

      {groups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="font-medium">還沒有學生結束作答</p>
          <p className="mt-1 text-sm text-zinc-500">學生按下「結束作答」或作業截止後，作答會依作業出現在這裡。</p>
        </div>
      ) : (
        groups.map((group) => <ReviewGroup key={group.id ?? "removed"} courseId={courseId} group={group} />)
      )}
    </section>
  );
}
