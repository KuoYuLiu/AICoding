import { Suspense } from "react";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { assistantModelId, graderModelId, MODEL_PRICES, priceOf } from "@/lib/ai/models";
import { getUsageReport, type Agreement, type AssignmentUsage, type CourseUsage, type UsageStats } from "@/lib/grading/usage";
import { PageLoading } from "@/components/ui/loading-progress";

export default function UsagePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <UsageReport />
    </Suspense>
  );
}

const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);
const usd = (value: number) => `US$ ${value.toFixed(value < 1 ? 3 : 2)}`;
const tokens = (value: number) => value.toLocaleString("zh-TW");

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

async function UsageReport() {
  const user = await requireTeacher();
  const report = await getUsageReport(user.id);
  const { agreement } = report;

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="usage" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">用量與一致率</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">統計你開設課程裡的作答（不含預覽）。試辦期間用來估算成本，並檢查進入階段 1 的兩個關卡：AI 沒有洩題、AI 評分與老師大致一致。</p>
        </div>

        <section aria-labelledby="overview" className="space-y-3">
          <h2 id="overview" className="text-sm font-semibold">全部課程總覽</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="作答份數" value={String(report.started)} hint={report.reviews ? `另有複習題 ${report.reviews} 份（計入成本）` : undefined} />
            <Stat label="每份平均對話輪數" value={report.started ? report.avgTurns.toFixed(1) : "—"} />
            <Stat label="估算 AI 成本（上限）" value={usd(report.costUsd)} hint={report.started ? `每份約 ${usd(report.costPerAttemptUsd)}` : undefined} testId="total-cost" />
            <Stat label="回覆被改用安全回覆" value={`${report.safeFallbacks} 次`} hint="AI 重寫後仍太接近解答" />
          </div>
        </section>

        <section aria-labelledby="by-course" className="space-y-3">
          <div>
            <h2 id="by-course" className="text-sm font-semibold">各課程用量與一致率</h2>
            <p className="mt-1 text-xs text-zinc-500">點課程展開各作業，再點作業看各題。一致率只算老師看過（改過分數或親自公佈）的成績，自動公佈的不列入。</p>
          </div>
          {report.courses.length === 0 && <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700">還沒有開設課程</p>}
          <div className="space-y-3">
            {report.courses.map((course) => (
              <CourseBlock key={course.id} course={course} open={report.courses.length === 1} />
            ))}
          </div>
          <p className="text-xs text-zinc-500">
            <PriceNote />
          </p>
        </section>

        <section aria-labelledby="agreement" className="space-y-3">
          <h2 id="agreement" className="text-sm font-semibold">全部課程：AI 與老師評分一致率</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400" data-testid="agreement-note">
            比較老師看過（改過分數或親自公佈）的成績中，AI 給的等級與老師最後公佈的等級。共 {agreement.graded} 份
            {report.unreviewedPublished > 0 ? `；另有 ${report.unreviewedPublished} 份由「直接套用 AI 評分」或規則重評自動公佈、老師沒看過，不列入` : ""}。
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="等級完全一致" value={percent(agreement.exactRate)} testId="exact-rate" />
            <Stat label="相差一級以內" value={percent(agreement.withinOneRate)} />
            <Stat label="總分平均差距" value={agreement.meanTotalDiff === null ? "—" : `${agreement.meanTotalDiff} 分`} />
          </div>
          <DimensionRates agreement={agreement} />
        </section>
      </main>
    </div>
  );
}

const summaryClass =
  "flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-2 rounded-xl px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 [&::-webkit-details-marker]:hidden";

function Chevron({ level }: { level: "course" | "assignment" }) {
  return (
    <span aria-hidden="true" className={`text-zinc-400 transition-transform ${level === "course" ? "group-open/course:rotate-90" : "group-open/assignment:rotate-90"}`}>
      ▶
    </span>
  );
}

/** Compact figures for a summary line: attempts, cost, per attempt, agreement. */
function SummaryFigures({ stats, testId }: { stats: UsageStats; testId?: string }) {
  const item = "flex flex-col sm:text-right";
  return (
    <div className="grid w-full grid-cols-2 gap-x-6 gap-y-1 text-sm tabular-nums sm:ml-auto sm:flex sm:w-auto sm:flex-wrap" data-testid={testId}>
      <span className={item}>
        <span className="text-xs text-zinc-500">作答／結束</span>
        {stats.started} / {stats.finished}
      </span>
      <span className={item}>
        <span className="text-xs text-zinc-500">估算成本</span>
        {usd(stats.costUsd)}
      </span>
      <span className={item}>
        <span className="text-xs text-zinc-500">每份</span>
        {stats.started ? usd(stats.costPerAttemptUsd) : "—"}
      </span>
      <span className={item}>
        <span className="text-xs text-zinc-500">一致率（{stats.agreement.graded} 份）</span>
        {percent(stats.agreement.exactRate)}
      </span>
    </div>
  );
}

function DimensionRates({ agreement }: { agreement: Agreement }) {
  return (
    <div className="grid gap-2 sm:grid-cols-5">
      {agreement.perDimension.map((item) => (
        <div key={item.name} className="rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800">
          <p className="text-xs text-zinc-500">{item.name}</p>
          <p className="font-semibold tabular-nums">{percent(item.exactRate)}</p>
        </div>
      ))}
    </div>
  );
}

function CourseBlock({ course, open }: { course: CourseUsage; open: boolean }) {
  return (
    <details open={open} className="group/course rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900" data-testid="usage-course">
      <summary className={summaryClass}>
        <Chevron level="course" />
        <span className="min-w-0">
          <span className="block font-semibold">{course.name}</span>
          <span className="block text-xs text-zinc-500">
            {course.term ? `${course.term}・` : ""}
            {course.assignments.filter((assignment) => assignment.id !== null).length} 份作業有作答・平均 {course.started ? course.avgTurns.toFixed(1) : "—"} 輪
            {course.reviews ? `・複習題 ${course.reviews} 份` : ""}
            {course.safeFallbacks ? `・安全回覆 ${course.safeFallbacks} 次` : ""}
          </span>
        </span>
        <SummaryFigures stats={course} testId="course-figures" />
      </summary>
      <div className="space-y-3 border-t border-zinc-200 px-4 py-4 dark:border-zinc-800">
        {course.agreement.graded > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-zinc-500">
              本課老師看過的已公佈成績 {course.agreement.graded} 份{course.unreviewedPublished ? `（自動公佈 ${course.unreviewedPublished} 份不列入）` : ""}：相差一級以內 {percent(course.agreement.withinOneRate)}、總分平均差距 {course.agreement.meanTotalDiff ?? "—"} 分。各面向等級一致率：
            </p>
            <DimensionRates agreement={course.agreement} />
          </div>
        )}
        {course.assignments.length === 0 ? (
          <p className="py-2 text-center text-sm text-zinc-500">還沒有學生作答</p>
        ) : (
          course.assignments.map((assignment) => <AssignmentBlock key={assignment.id ?? "removed"} assignment={assignment} />)
        )}
      </div>
    </details>
  );
}

function AssignmentBlock({ assignment }: { assignment: AssignmentUsage }) {
  return (
    <details className="group/assignment rounded-lg border border-zinc-200 dark:border-zinc-800" data-testid="usage-assignment">
      <summary className={summaryClass}>
        <Chevron level="assignment" />
        <span className="min-w-0">
          <span className="flex items-center gap-2 font-medium">
            {assignment.title}
            {assignment.mode === "EXAM" && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">考試</span>}
          </span>
          <span className="block text-xs text-zinc-500">
            {assignment.problems.length} / {assignment.problemCount} 題有作答・平均 {assignment.avgTurns.toFixed(1)} 輪
          </span>
        </span>
        <SummaryFigures stats={assignment} />
      </summary>
      <div className="overflow-x-auto border-t border-zinc-200 dark:border-zinc-800">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-zinc-950/40">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">題目</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">作答／結束</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">平均輪數</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">助理 tokens（入／出）</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">評分 tokens（入／出）</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">估算成本</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">每份</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">一致率</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 tabular-nums dark:divide-zinc-800">
            {assignment.problems.map((row) => (
              <tr key={row.problemId} data-testid="usage-row">
                <td className="px-4 py-3">
                  <p className="font-medium">{row.title}</p>
                  {(row.reviews > 0 || row.safeFallbacks > 0) && (
                    <p className="text-xs text-zinc-500">
                      {row.reviews > 0 ? `含複習題 ${row.reviews} 份` : ""}
                      {row.reviews > 0 && row.safeFallbacks > 0 ? "・" : ""}
                      {row.safeFallbacks > 0 ? `安全回覆 ${row.safeFallbacks} 次` : ""}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {row.started} / {row.finished}
                </td>
                <td className="px-4 py-3 text-right">{row.avgTurns}</td>
                <td className="px-4 py-3 text-right">
                  {tokens(row.assistantInput)} / {tokens(row.assistantOutput)}
                </td>
                <td className="px-4 py-3 text-right">
                  {tokens(row.graderInput)} / {tokens(row.graderOutput)}
                </td>
                <td className="px-4 py-3 text-right">{usd(row.costUsd)}</td>
                <td className="px-4 py-3 text-right">{row.started ? usd(row.costPerAttemptUsd) : "—"}</td>
                <td className="px-4 py-3 text-right">
                  {percent(row.agreement.exactRate)}
                  <span className="block text-xs text-zinc-500">{row.agreement.graded} 份</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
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
