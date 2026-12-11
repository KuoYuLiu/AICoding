import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProblemForm } from "@/components/teacher/problem-form";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { listLanguages } from "@/lib/languages";
import { getEditableProblem } from "@/lib/problems/authoring";
import { PageLoading } from "@/components/ui/loading-progress";

export default function EditProblemPage({ params }: PageProps<"/teacher/problems/[id]/edit">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditProblem params={params} />
    </Suspense>
  );
}

async function EditProblem({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher();
  const { id } = await params;
  // Only the author gets the form, with the reference solution and hidden tests.
  const problem = await getEditableProblem(id, user.id);
  if (!problem) notFound();
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));
  const { attempts, ...values } = problem;
  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="problems" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/teacher/problems" className="hover:text-zinc-900 dark:hover:text-zinc-100">題庫</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">{problem.title}</span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">編輯題目</h1>
        </div>
        <ProblemForm problemId={problem.id} initial={values} languages={languages} attempts={attempts} />
      </main>
    </div>
  );
}
