import Link from "next/link";
import type { ReviewLink } from "@/lib/self-study/reviews";

const box = "mx-2 mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-3 py-2 text-sm";
const button =
  "shrink-0 rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";

/**
 * Self-study: on the original problem, points to the open review problem; on a review problem, says what
 * it practises and links back. Nothing when there is neither.
 */
export function ReviewBanner({ reviews, reviewOf }: { reviews: ReviewLink[]; reviewOf: { conceptName: string; href: string; title: string } | null }) {
  if (reviewOf) {
    return (
      <div data-testid="review-banner" className={`${box} border-sky-200 bg-sky-50 dark:border-sky-500/30 dark:bg-sky-500/10`}>
        <p className="flex-1 text-sky-950 dark:text-sky-100">
          <span className="font-medium">複習題：練習「{reviewOf.conceptName}」。</span>
          做完並回答 AI 的問題後按「完成複習」，就會回到「{reviewOf.title}」。複習的表現會算進那一題的成績。
        </p>
        <Link href={reviewOf.href} className="shrink-0 text-sm font-medium text-sky-800 hover:underline dark:text-sky-200">
          先回原題看看
        </Link>
      </div>
    );
  }
  const open = reviews.find((review) => review.status === "IN_PROGRESS");
  if (!open) return null;
  return (
    <div role="status" data-testid="review-banner" className={`${box} border-sky-200 bg-sky-50 dark:border-sky-500/30 dark:bg-sky-500/10`}>
      <p className="flex-1 text-sky-950 dark:text-sky-100">
        <span className="font-medium">先做一題複習：</span>「{open.title}」，練習「{open.conceptName}」。做完會回到這一題，複習的表現也會算進這一題的成績。
      </p>
      <Link href={open.href} className={button}>
        前往複習題
      </Link>
    </div>
  );
}
