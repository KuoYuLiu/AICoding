import Link from "next/link";
import { notFound } from "next/navigation";
import { listChat } from "@/lib/ai/assistant";
import { getChatLanguage } from "@/lib/ai/chat-language-store";
import { Brand } from "@/components/brand";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import { Workspace } from "@/components/workspace/workspace";
import { getAttemptView, getOrCreateAttempt } from "@/lib/attempts/repository";
import { listReviews, type ReviewAttemptContext } from "@/lib/self-study/reviews";
import { listMaterials } from "@/lib/courses/materials";
import { loadAttemptReferences } from "@/lib/materials/references";
import { getGuardSettings } from "@/lib/exam/repository";
import { automationCheckEnabled } from "@/lib/attempts/integrity";
import { createSebToken } from "@/lib/exam/seb";
import { sebSecret } from "@/lib/exam/seb-request";
import { latestRunViews } from "@/lib/attempts/run";
import { getPublishedGrade } from "@/lib/grading/student";
import { assignmentEndsAt, codeHintsFor, selfStudyFor } from "@/lib/courses/assignments";
import { getLanguage } from "@/lib/languages";
import { canTeach } from "@/lib/auth/roles";
import { findProblemId, getPublicProblem } from "@/lib/problems/repository";
import { getProblemLanguage, savedTranslations } from "@/lib/problems/translations";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { loadWorkspaceCompanion, SAMPLE_COMPANION } from "@/lib/companion/workspace";
import { loadSubmitHistory } from "@/lib/companion/repository";

/**
 * The solving screen for one problem. `course` is where the attempt belongs; null is a teacher's
 * preview outside any course. `review`: a self-study review problem (its own attempt, under an original one).
 */
export async function ProblemScreen({
  user,
  slug,
  course,
  review = null,
  sebChecked = false,
}: {
  user: MenuViewer & { id: string; displayName: string };
  slug: string;
  course: { id: string; name: string } | null;
  review?: ReviewAttemptContext | null;
  /** The page passed the Safe Exam Browser Config Key check: the attempt's API calls get a cookie that says so. */
  sebChecked?: boolean;
}) {
  const [problem, problemId] = await Promise.all([getPublicProblem(slug), findProblemId(slug)]);
  if (!problem || !problemId) notFound();

  // A review problem ends with the assigned problem it belongs to; close both first if its time is up.
  if (review) await closeEndedAssignmentsAndGrade({ attemptId: review.attemptId });
  let attempt = review ? await getAttemptView(review.attemptId) : await getOrCreateAttempt(user.id, problemId, course?.id ?? null);
  if (!attempt) notFound();
  // An exam whose time is up is finished (and graded) before it is shown.
  if (course && !review && (await closeEndedAssignmentsAndGrade({ attemptId: attempt.id })) > 0) attempt = await getOrCreateAttempt(user.id, problemId, course.id);
  const language = getLanguage(problem.languageId);
  const deadlineProblemId = review ? await findProblemId(review.parent.slug) : problemId;
  const [initialResults, initialChat, grade, materials, exam, hints, selfStudy, endsAt, references, chatLanguage, problemLanguage, translations] = await Promise.all([
    latestRunViews(attempt.id, language.id),
    listChat(attempt.id),
    // A review problem has no grade of its own.
    review || attempt.status === "IN_PROGRESS" ? null : getPublishedGrade(attempt.id),
    course ? listMaterials(course.id) : [],
    review ? null : getGuardSettings(course?.id ?? null, problemId),
    review ? true : codeHintsFor(course?.id ?? null, problemId),
    review ? false : selfStudyFor(course?.id ?? null, problemId),
    course && deadlineProblemId ? assignmentEndsAt(course.id, deadlineProblemId) : null,
    loadAttemptReferences(attempt.id),
    getChatLanguage(user.id),
    getProblemLanguage(user.id),
    savedTranslations(problemId),
  ]);
  // Self-study homework: the review problems given so far, so the student can go back to an open one.
  const reviews = selfStudy && !exam?.exam ? await listReviews(attempt.id) : null;
  // Exams have no companion; a teacher's preview shows a sample one.
  const companion = exam?.exam
    ? null
    : course
      ? await loadWorkspaceCompanion(user.id, course.id, { id: attempt.id, ended: attempt.status !== "IN_PROGRESS" })
      : { ...SAMPLE_COMPANION, history: await loadSubmitHistory(attempt.id) };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-zinc-950">
        <nav aria-label="導覽路徑" className="flex min-w-0 items-center gap-2 text-sm">
          <Brand compact />
          <Link href={course ? `/courses/${course.id}` : canTeach(user.role) ? "/teacher/problems" : "/teacher/courses"} className="hidden shrink-0 text-zinc-500 hover:text-zinc-900 sm:inline dark:hover:text-zinc-100">
            {course ? course.name : canTeach(user.role) ? "題庫" : "我的課程"}
          </Link>
          {review && (
            <>
              <span aria-hidden className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
                /
              </span>
              <Link href={review.parent.href} className="hidden max-w-48 shrink truncate text-zinc-500 hover:text-zinc-900 sm:inline dark:hover:text-zinc-100">
                {review.parent.title}
              </Link>
            </>
          )}
          <span aria-hidden className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
            /
          </span>
          <span aria-current="page" className="truncate font-medium">
            {problem.title}
          </span>
          {review && <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">複習題</span>}
          {!course && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">預覽</span>}
        </nav>
        <UserMenu name={user.displayName} viewer={user} />
      </header>
      <ViewAsBanner viewer={user} />
      {course && endsAt && endsAt <= new Date() && (
        <p data-testid="view-only-banner" role="status" className="shrink-0 border-b border-zinc-200 bg-zinc-100 px-4 py-1.5 text-center text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          檢視模式：已過截止時間，只能看題目、你的程式、測試結果和對話紀錄，不能再修改、執行或和 AI 助理對話。
        </p>
      )}
      <Workspace
        problem={problem}
        attempt={attempt}
        language={{ name: language.name, editorMode: language.editorMode, fileName: language.fileName, limits: language.limits, completions: hints ? language.completions : null }}
        initialResults={initialResults}
        initialChat={initialChat}
        grade={grade}
        materials={materials}
        references={references}
        exam={exam ? { leaveLimit: exam.leaveLimit, endsAt: exam.endsAt?.toISOString() ?? null, isExam: exam.exam } : null}
        noCopy={course !== null}
        sebToken={sebChecked && attempt.status === "IN_PROGRESS" ? createSebToken(sebSecret(), attempt.id) : null}
        automationCheck={automationCheckEnabled(process.env)}
        deadline={endsAt?.toISOString() ?? null}
        reviews={reviews}
        reviewOf={review ? { conceptName: review.conceptName, href: review.parent.href, title: review.parent.title } : null}
        chatLanguage={chatLanguage}
        companion={companion}
        problemLanguage={problemLanguage}
        translations={translations}
      />
    </div>
  );
}
