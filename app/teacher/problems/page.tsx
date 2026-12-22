import Link from "next/link";
import { Suspense } from "react";
import { BankFilters } from "@/components/teacher/bank-filters";
import { DifficultyStars } from "@/components/difficulty-stars";
import { DeleteProblemButton } from "@/components/teacher/delete-problem-button";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { conceptMap } from "@/lib/concepts/catalog";
import { listLanguages } from "@/lib/languages";
import { filterBank, listBank, parseBankFilter, type BankProblem } from "@/lib/problems/authoring";
import { groupBank, parseBankSort } from "@/lib/problems/bank-sort";
import { PageLoading } from "@/components/ui/loading-progress";

export default function ProblemBankPage({ searchParams }: PageProps<"/teacher/problems">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Bank searchParams={searchParams} />
    </Suspense>
  );
}

const SAVED: Record<string, string> = { created: "題目已通過驗證並加入題庫。", updated: "題目已通過驗證並更新。" };

async function Bank({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireTeacher();
  const [all, params] = await Promise.all([listBank(user), searchParams]);
  const filter = parseBankFilter(params);
  const problems = filterBank(all, filter);
  const sort = parseBankSort(params.sort);
  const groups = groupBank(problems, sort, { languageChosen: filter.languageId !== null });
  const languages = listLanguages().map((language) => ({ id: language.id, name: language.name, count: all.filter((problem) => problem.languageId === language.id).length }));
  // Counts within the chosen language, so a teacher sees which knowledge points have problems at all.
  const conceptCounts: Record<string, number> = {};
  const unitCounts: Record<string, number> = {};
  const catalog = conceptMap(filter.languageId ?? "");
  const difficultyCounts: Record<string, number> = {};
  for (const problem of all) {
    if (filter.languageId && problem.languageId !== filter.languageId) continue;
    const stars = problem.difficulty === null ? "unset" : String(problem.difficulty);
    difficultyCounts[stars] = (difficultyCounts[stars] ?? 0) + 1;
    if (problem.languageId !== filter.languageId) continue;
    for (const concept of problem.concepts) conceptCounts[concept.id] = (conceptCounts[concept.id] ?? 0) + 1;
    const unit = problem.primaryConceptId ? catalog.get(problem.primaryConceptId)?.unit : undefined;
    if (unit) unitCounts[unit] = (unitCounts[unit] ?? 0) + 1;
  }
  const saved = typeof params.saved === "string" ? SAVED[params.saved] : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="problems" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">題庫</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">所有老師共用。任何老師都可以新增題目；{user.role === "ADMIN" ? "你是系統管理者，可以編輯所有題目；其他老師只能修改自己出的題目。" : "只有出題者可以修改或刪除自己的題目，內建題目由系統管理者修改。"}</p>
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

        {all.length > 0 && (
          <BankFilters languages={languages} languageId={filter.languageId} unitId={filter.unitId} unitCounts={unitCounts} conceptIds={filter.conceptIds} difficulty={filter.difficulty} sort={sort} difficultyCounts={difficultyCounts} shown={problems.length} total={all.length} conceptCounts={conceptCounts} />
        )}

        {all.length > 0 && problems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">沒有符合篩選的題目</p>
            <p className="mt-1 text-sm text-zinc-500">少勾幾個知識點，或換一個程式語言或難易度。</p>
          </div>
        ) : problems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="font-medium">題庫還沒有題目</p>
            <p className="mt-1 text-sm text-zinc-500">按「新增題目」建立第一題。</p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((group) =>
              group.label === null ? (
                <ProblemRows key={group.key} problems={group.problems} highlighted={filter.conceptIds} />
              ) : (
                <section key={group.key} aria-labelledby={`bank-group-${group.key}`} data-testid="bank-group" className="space-y-2">
                  <h2 id={`bank-group-${group.key}`} className="flex items-baseline gap-2 text-base font-semibold">
                    {group.label}
                    <span className="text-sm font-normal text-zinc-500">{group.problems.length} 題</span>
                  </h2>
                  <ProblemRows problems={group.problems} highlighted={filter.conceptIds} />
                </section>
              ),
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const link = "rounded-md px-2.5 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-500/10";

function ProblemRows({ problems, highlighted }: { problems: BankProblem[]; highlighted: string[] }) {
  return (
    <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
      {problems.map((problem) => (
        <li key={problem.id} data-testid="bank-problem" className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium">{problem.title}</span>
              <DifficultyStars value={problem.difficulty} />
              {problem.aiGenerated && (
                <span
                  data-testid="ai-problem-badge"
                  title={problem.aiReviewPending ? "自學模式由 AI 出的複習題，出題老師檢查後在編輯頁按儲存即標為已審" : "自學模式由 AI 出的複習題，已經老師檢查"}
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    problem.aiReviewPending ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300"
                  }`}
                >
                  {problem.aiReviewPending ? "AI 出題・待審" : "AI 出題"}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500">
              {[
                problem.languageName,
                problem.mine ? "我出的題" : problem.authorName ? `出題：${problem.authorName}` : problem.edited ? "內建題目（已修改）" : "內建題目",
                `範例 ${problem.samples} 筆、隱藏 ${problem.hidden} 筆`,
                problem.courses > 0 ? `${problem.courses} 門課使用` : "尚未指派",
              ].join(" · ")}
            </p>
            {problem.concepts.length > 0 && (
              <ul aria-label="知識點" className="mt-2 flex flex-wrap gap-1.5">
                {problem.concepts.map((concept) => (
                  <li
                    key={concept.id}
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      highlighted.includes(concept.id)
                        ? "bg-indigo-100 font-medium text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-100"
                        : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {concept.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Link href={`/problems/${problem.slug}`} className={link} aria-label={`預覽「${problem.title}」`}>
              預覽
            </Link>
            {problem.canEdit && (
              <Link href={`/teacher/problems/${problem.id}/edit`} className={link} aria-label={`編輯「${problem.title}」`}>
                編輯
              </Link>
            )}
            {problem.mine && problem.courses === 0 && problem.attempts === 0 && <DeleteProblemButton problemId={problem.id} title={problem.title} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
