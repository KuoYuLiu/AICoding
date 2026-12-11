import Link from "next/link";
import { Suspense } from "react";
import { ProblemForm } from "@/components/teacher/problem-form";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { listLanguages } from "@/lib/languages";
import { PageLoading } from "@/components/ui/loading-progress";

export default function NewProblemPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewProblem />
    </Suspense>
  );
}

async function NewProblem() {
  const user = await requireTeacher();
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name }));
  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="problems" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
            <Link href="/teacher/problems" className="hover:text-zinc-900 dark:hover:text-zinc-100">題庫</Link>
            <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
            <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">新增題目</span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">新增題目</h1>
        </div>
        <ProblemForm languages={languages} />
      </main>
    </div>
  );
}
