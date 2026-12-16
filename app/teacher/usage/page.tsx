import { Suspense, type ReactNode } from "react";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { assistantModelId, graderModelId, MODEL_PRICES, priceOf } from "@/lib/ai/models";
import { getUsageReport, type Agreement, type UsageNode, type UsageTotals } from "@/lib/grading/usage";
import { PageLoading } from "@/components/ui/loading-progress";

export default function UsagePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <UsageReportView />
    </Suspense>
  );
}

const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);
const usd = (value: number) => `US$ ${value.toFixed(value < 1 ? 3 : 2)}`;
const tokens = (value: number) => value.toLocaleString("zh-TW");
const MODE_LABELS = { HOMEWORK: "作業", EXAM: "考試" } as const;

function Stat({ label, value, hint, testId }: { label: string; value: string; hint?: string; testId?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums" data-testid={testId}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

/** The figures shown on a course or assignment line, so the rows line up. */
function SummaryFigures({ usage, agreement }: { usage: UsageTotals; agreement: Agreement }) {
  const cell = "text-right tabular-nums";
  return (
    <>
      <span className={cell}>
        <span className="sm:hidden text-xs text-zinc-500">作答 </span>
        {usage.started} / {usage.finished}
      </span>
      <span className={cell}>
        <span className="sm:hidden text-xs text-zinc-500">成本 </span>
        {usd(usage.costUsd)}
      </span>
      <span className={`${cell} hidden sm:block`}>{usage.started ? usd(usage.costPerAttemptUsd) : "—"}</span>
      <span className={cell} title={`比較 ${agreement.graded} 份老師看過的成績`}>
        <span className="sm:hidden text-xs text-zinc-500">一致 </span>
        {percent(agreement.exactRate)}
        <span className="ml-1 text-xs text-zinc-500">（{agreement.graded} 份）</span>
      </span>
    </>
  );
}

const summaryGrid = "grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_6rem_9rem] sm:items-center";

function Disclosure({ summary, children, testId, className, open }: { summary: ReactNode; children: ReactNode; testId: string; className: string; open?: boolean }) {
  return (
    <details data-testid={testId} className={`group ${className}`} open={open}>
      <summary className="flex cursor-pointer list-none items-start gap-2 rounded-lg px-3 py-2.5 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:hover:bg-zinc-800/60 [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="mt-0.5 inline-block w-3 shrink-0 text-xs text-zinc-400 transition group-open:rotate-90">
          ▶
        </span>
        <span className="min-w-0 flex-1">{summary}</span>
      </summary>
      {children}
    </details>
  );
}

function DimensionRates({ agreement }: { agreement: Agreement }) {
  if (agreement.graded === 0) return <p className="text-xs text-zinc-500">還沒有老師看過的已公佈成績，無法計算一致率。</p>;
  return (
    <div className="space-y-2">
      <p className="text-xs text-zinc-500">
        一致率（{agreement.graded} 份）：等級完全一致 {percent(agreement.exactRate)}、相差一級以內 {percent(agreement.withinOneRate)}、總分平均差距 {agreement.meanTotalDiff ?? "—"} 分
      </p>
      <div className="grid gap-2 grid-cols-2 sm:grid-cols-5">
        {agreement.perDimension.map((item) => (
          <div key={item.name} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm dark:border-zinc-800">
            <p className="text-xs text-zinc-500">{item.name}</p>
            <p className="font-semibold tabular-nums">{percent(item.exactRate)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProblemTable({ problems }: { problems: UsageNode[] }) {
  const head = "px-3 py-2 font-medium";
  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
          <tr>
            <th scope="col" className={head}>題目</th>
            <th scope="col" className={`${head} text-right`}>作答／結束</th>
            <th scope="col" className={`${head} text-right`}>平均輪數</th>
            <th scope="col" className={`${head} text-right`}>助理 tokens（入／出）</th>
            <th scope="col" className={`${head} text-right`}>評分 tokens（入／出）</th>
            <th scope="col" className={`${head} text-right`}>估算成本</th>
            <th scope="col" className={`${head} text-right`}>每份</th>
            <th scope="col" className={`${head} text-right`}>安全回覆</th>
            <th scope="col" className={`${head} text-right`}>一致率（份數）</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 tabular-nums dark:divide-zinc-800">
          {problems.map((row) => (
            <tr key={row.id} data-testid="usage-row">
              <td className="max-w-64 px-3 py-2.5 font-medium">{row.label}</td>
              <td className="px-3 py-2.5 text-right">
                {row.usage.started} / {row.usage.finished}
              </td>
              <td className="px-3 py-2.5 text-right">{row.usage.avgTurns}</td>
              <td className="px-3 py-2.5 text-right">
                {tokens(row.usage.assistantInput)} / {tokens(row.usage.assistantOutput)}
              </td>
              <td className="px-3 py-2.5 text-right">
                {tokens(row.usage.graderInput)} / {tokens(row.usage.graderOutput)}
              </td>
              <td className="px-3 py-2.5 text-right">{usd(row.usage.costUsd)}</td>
              <td className="px-3 py-2.5 text-right">{row.usage.started ? usd(row.usage.costPerAttemptUsd) : "—"}</td>
              <td className="px-3 py-2.5 text-right">{row.usage.safeFallbacks}</td>
              <td className="px-3 py-2.5 text-right">
                {percent(row.agreement.exactRate)}
                <span className="ml-1 text-xs text-zinc-500">（{row.agreement.graded}）</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AssignmentRow({ assignment }: { assignment: UsageNode }) {
  return (
    <Disclosure
      testId="usage-assignment"
      className="rounded-lg border border-zinc-200 dark:border-zinc-800"
      summary={
        <span className={summaryGrid}>
          <span className="col-span-2 min-w-0 sm:col-span-1">
            <span className="font-medium">{assignment.label}</span>
            {assignment.mode && <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{MODE_LABELS[assignment.mode]}</span>}
            <span className="ml-2 text-xs text-zinc-500">{assignment.children.length} 題</span>
          </span>
          <SummaryFigures usage={assignment.usage} agreement={assignment.agreement} />
        </span>
      }
    >
      <div className="space-y-3 px-3 pt-1 pb-3">
        <DimensionRates agreement={assignment.agreement} />
        {assignment.children.length === 0 ? <p className="text-sm text-zinc-500">這份作業沒有題目。</p> : <ProblemTable problems={assignment.children} />}
      </div>
    </Disclosure>
  );
}

async function UsageReportView() {
  const user = await requireTeacher();
  const { totals, agreement, courses, unreviewedPublished } = await getUsageReport(user.id);
  const label = "px-3 text-xs text-zinc-500";

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="usage" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">用量與一致率</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">統計你開設課程裡的作答（不含預覽）。試辦期間用來估算成本，並檢查進入階段 1 的兩個關卡：AI 沒有洩題、AI 評分與老師大致一致。</p>
        </div>

        <section aria-labelledby="overview" className="space-y-3">
          <h2 id="overview" className="text-sm font-semibold">總覽</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="作答份數" value={String(totals.started)} />
            <Stat label="每份平均對話輪數" value={totals.started ? totals.avgTurns.toFixed(1) : "—"} />
            <Stat label="估算 AI 成本（上限）" value={usd(totals.costUsd)} hint={totals.started ? `每份約 ${usd(totals.costPerAttemptUsd)}` : undefined} testId="total-cost" />
            <Stat label="回覆被改用安全回覆" value={`${totals.safeFallbacks} 次`} hint="AI 重寫後仍太接近解答" />
          </div>
        </section>

        <section aria-labelledby="agreement" className="space-y-3">
          <h2 id="agreement" className="text-sm font-semibold">AI 與老師評分一致率</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            比較老師看過的已公佈成績（老師改過分數，或由老師按公佈），AI 給的等級與最後公佈的等級。共 {agreement.graded} 份。
            {unreviewedPublished > 0 && <span data-testid="unreviewed-note">另有 {unreviewedPublished} 份是直接套用 AI 評分或批次公佈、老師沒有看過，不列入。</span>}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="等級完全一致" value={percent(agreement.exactRate)} testId="exact-rate" />
            <Stat label="相差一級以內" value={percent(agreement.withinOneRate)} />
            <Stat label="總分平均差距" value={agreement.meanTotalDiff === null ? "—" : `${agreement.meanTotalDiff} 分`} />
          </div>
          <div className="grid gap-2 sm:grid-cols-5">
            {agreement.perDimension.map((item) => (
              <div key={item.name} className="rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800">
                <p className="text-xs text-zinc-500">{item.name}</p>
                <p className="font-semibold tabular-nums">{percent(item.exactRate)}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="by-course" className="space-y-3">
          <div>
            <h2 id="by-course" className="text-sm font-semibold">各課程</h2>
            <p className="mt-1 text-xs text-zinc-500">點課程看各份作業，點作業看各題。自學模式的複習題算在原題的成本裡，不另算一份作答。</p>
          </div>
          {courses.length === 0 ? (
            <p className="rounded-xl border border-zinc-200 bg-white px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">還沒有學生作答</p>
          ) : (
            <>
              <div className={`hidden sm:grid ${summaryGrid} pl-8`} aria-hidden>
                <span className={label}>課程／作業</span>
                <span className={`${label} text-right`}>作答／結束</span>
                <span className={`${label} text-right`}>估算成本</span>
                <span className={`${label} text-right`}>每份</span>
                <span className={`${label} text-right`}>一致率（份數）</span>
              </div>
              <div className="space-y-3">
                {courses.map((course) => (
                  <Disclosure
                    key={course.id}
                    testId="usage-course"
                    open={courses.length === 1}
                    className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                    summary={
                      <span className={summaryGrid}>
                        <span className="col-span-2 min-w-0 sm:col-span-1">
                          <span className="font-semibold">{course.label}</span>
                          <span className="ml-2 text-xs text-zinc-500">{course.children.length} 份作業</span>
                        </span>
                        <SummaryFigures usage={course.usage} agreement={course.agreement} />
                      </span>
                    }
                  >
                    <div className="space-y-3 px-3 pt-1 pb-3 sm:pl-8">
                      <DimensionRates agreement={course.agreement} />
                      {course.children.length === 0 ? (
                        <p className="text-sm text-zinc-500">這門課還沒有作業。</p>
                      ) : (
                        <div className="space-y-2">
                          {course.children.map((assignment) => (
                            <AssignmentRow key={assignment.id} assignment={assignment} />
                          ))}
                        </div>
                      )}
                    </div>
                  </Disclosure>
                ))}
              </div>
            </>
          )}
          <p className="text-xs text-zinc-500">
            <PriceNote />
          </p>
        </section>
      </main>
    </div>
  );
}

function modelName(model: string): string {
  return MODEL_PRICES[model]?.name ?? model;
}

/** How the estimate is priced: the assistant at its model's list price, the grader per entry (batches at half price). */
function PriceNote() {
  const assistant = assistantModelId();
  const grader = graderModelId();
  const assistantPrice = priceOf(assistant);
  const batchPrice = priceOf(grader, true);
  return (
    <span data-testid="price-note">
      以定價估算（每百萬 tokens，輸入／輸出）：AI 助理預設 {modelName(assistant)} US$ {assistantPrice.input}／{assistantPrice.output}（作業選了其他模型時依該模型計算）；AI 評分 {modelName(grader)}，批次評分半價 US$ {batchPrice.input}／{batchPrice.output}，老師按立即評分或重改為一般價格。舊的評分紀錄以 Claude Opus 5.5 一般價格計算，功能上線前的對話以目前的預設助理模型計算。快取讀取的價格低很多，所以真實成本會更低。
    </span>
  );
}
