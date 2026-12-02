import Link from "next/link";
import { Suspense } from "react";
import { DeleteProblemButton } from "@/components/teacher/delete-problem-button";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { listBank } from "@/lib/problems/authoring";

export default function ProblemBankPage({ searchParams }: PageProps<"/teacher/problems">) {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-zinc-500" aria-busy="true">載入中…</div>}>
      <Bank searchParams={searchParams} />
    </Suspense>
  );
}

const SAVED: Record<string, string> = { created: "題目已通過驗證並加入題庫。", updated: "題目已通過驗證並更新。" };

async function Bank({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireTeacher();
  const [problems, params] = await Promise.all([listBank(user.id), searchParams]);
  const saved = typeof params.saved === "string" ? SAVED[params.saved] : undefined;
  const link = "rounded-md px-2.5 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-500/10";

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} role={user.role} current="problems" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">題庫</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">所有老師共用。任何老師都可以新增題目；只有出題者可以修改或刪除自己的題目。</p>
          </div>
          <Link
            href="/teacher/problems/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            新增題目
          </Link>
        </div>
        {saved && (
          <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
            {saved}
          </p>
        )}

        {problems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">題庫還沒有題目</p>
            <p className="mt-1 text-sm text-zinc-500">按「新增題目」建立第一題。</p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {problems.map((problem) => (
              <li key={problem.id} data-testid="bank-problem" className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-medium">{problem.title}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    {[
                      problem.languageName,
                      problem.mine ? "我出的題" : problem.authorName ? `出題：${problem.authorName}` : "內建題目",
                      `範例 ${problem.samples} 筆、隱藏 ${problem.hidden} 筆`,
                      problem.courses > 0 ? `${problem.courses} 門課使用` : "尚未指派",
                    ].join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/problems/${problem.slug}`} className={link} aria-label={`預覽「${problem.title}」`}>
                    預覽
                  </Link>
                  {problem.mine && (
                    <Link href={`/teacher/problems/${problem.id}/edit`} className={link} aria-label={`編輯「${problem.title}」`}>
                      編輯
                    </Link>
                  )}
                  {problem.mine && problem.courses === 0 && problem.attempts === 0 && <DeleteProblemButton problemId={problem.id} title={problem.title} />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
