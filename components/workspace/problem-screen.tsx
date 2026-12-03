import Link from "next/link";
import { notFound } from "next/navigation";
import { listChat } from "@/lib/ai/assistant";
import { Brand } from "@/components/brand";
import { UserMenu, ViewAsBanner, type MenuViewer } from "@/components/user-menu";
import { Workspace } from "@/components/workspace/workspace";
import { getOrCreateAttempt } from "@/lib/attempts/repository";
import { listMaterials } from "@/lib/courses/materials";
import { getExamSettings } from "@/lib/exam/repository";
import { latestRunViews } from "@/lib/attempts/run";
import { getPublishedGrade } from "@/lib/grading/student";
import { codeHintsFor } from "@/lib/courses/assignments";
import { getLanguage } from "@/lib/languages";
import { findProblemId, getPublicProblem } from "@/lib/problems/repository";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";

/**
 * The solving screen for one problem. `course` is where the attempt belongs; null is a teacher's
 * preview outside any course.
 */
export async function ProblemScreen({ user, slug, course }: { user: MenuViewer & { id: string; displayName: string }; slug: string; course: { id: string; name: string } | null }) {
  const [problem, problemId] = await Promise.all([getPublicProblem(slug), findProblemId(slug)]);
  if (!problem || !problemId) notFound();

  let attempt = await getOrCreateAttempt(user.id, problemId, course?.id ?? null);
  // An exam whose time is up is finished (and graded) before it is shown.
  if (course && (await closeEndedAssignmentsAndGrade({ attemptId: attempt.id })) > 0) attempt = await getOrCreateAttempt(user.id, problemId, course.id);
  const language = getLanguage(problem.languageId);
  const [initialResults, initialChat, grade, materials, exam, hints] = await Promise.all([
    latestRunViews(attempt.id, language.id),
    listChat(attempt.id),
    attempt.status === "IN_PROGRESS" ? null : getPublishedGrade(attempt.id),
    course ? listMaterials(course.id) : [],
    getExamSettings(course?.id ?? null, problemId),
    codeHintsFor(course?.id ?? null, problemId),
  ]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-zinc-950">
        <nav aria-label="導覽路徑" className="flex min-w-0 items-center gap-2 text-sm">
          <Brand compact />
          <Link href="/" className="hidden shrink-0 text-zinc-500 hover:text-zinc-900 sm:inline dark:hover:text-zinc-100">
            {course ? course.name : "題目總覽"}
          </Link>
          <span aria-hidden className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
            /
          </span>
          <span aria-current="page" className="truncate font-medium">
            {problem.title}
          </span>
          {!course && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">預覽</span>}
        </nav>
        <UserMenu name={user.displayName} viewer={user} />
      </header>
      <ViewAsBanner viewer={user} />
      <Workspace
        problem={problem}
        attempt={attempt}
        language={{ name: language.name, editorMode: language.editorMode, fileName: language.fileName, limits: language.limits, completions: hints ? language.completions : null }}
        initialResults={initialResults}
        initialChat={initialChat}
        grade={grade}
        materials={materials}
        exam={exam ? { leaveLimit: exam.leaveLimit, endsAt: exam.endsAt?.toISOString() ?? null } : null}
      />
    </div>
  );
}
