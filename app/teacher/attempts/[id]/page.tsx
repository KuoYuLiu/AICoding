import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { GradePanel } from "@/components/teacher/grade-panel";
import { UnlockExamButton } from "@/components/teacher/unlock-exam-button";
import { EXAM_EVENT_LABELS } from "@/lib/exam/repository";
import { TeacherHeader } from "@/components/teacher-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatEditSummary } from "@/lib/ai/grader";
import { TypingReplay } from "@/components/teacher/typing-replay";
import { buildReplay, typingStats } from "@/lib/attempts/replay";
import { conceptMap } from "@/lib/concepts/catalog";
import { verdictOf, type StoredCase } from "@/lib/attempts/run";
import { requireStaff } from "@/lib/auth/teacher";
import { accessFor, COURSE_PERMISSIONS } from "@/lib/courses/access";
import { getReviewDetail } from "@/lib/grading/review";
import { collectGradeBatchesQuietly } from "@/lib/ai/grade-batch";
import { PageLoading } from "@/components/ui/loading-progress";

export default function ReviewPage({ params }: PageProps<"/teacher/attempts/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReviewDetail params={params} />
    </Suspense>
  );
}

const VERDICT_TEXT: Record<string, string> = {
  accepted: "通過",
  wrong_answer: "答案錯誤",
  runtime_error: "執行錯誤",
  compile_error: "編譯錯誤",
  time_limit: "超過時間",
  memory_limit: "超過記憶體",
  internal_error: "系統錯誤",
};

/** Terminal runs listed for the teacher. */
const TERMINAL_SHOWN = 10;

function time(date: Date): string {
  return date.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatPause(ms: number): string {
  if (ms < 60_000) return `${Math.round(ms / 1000)} 秒`;
  return `${Math.round(ms / 60_000)} 分鐘`;
}

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">{title}</h2>
        {aside}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

async function ReviewDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
  await collectGradeBatchesQuietly();
  const detail = await getReviewDetail(id, user);
  if (!detail?.course) notFound();
  const permissions = COURSE_PERMISSIONS[accessFor(user, detail.course.ownerId)];

  const submits = detail.runs.filter((run) => run.kind === "submit");
  // The student's own runs in the terminal tab, newest first (only the last few are shown).
  const terminals = detail.runs.filter((run) => run.kind === "terminal");
  const recentTerminals = terminals.slice(-TERMINAL_SHOWN).reverse();
  const latestSubmit = submits.at(-1);
  const cases = (latestSubmit?.resultJson as unknown as StoredCase[] | undefined) ?? [];
  const flagged = detail.editEvents.filter((edit) => edit.flagged);
  const codeLines = detail.code.split("\n");
  const turns = detail.messages.reduce<number[]>((list, message) => [...list, (list.at(-1) ?? 0) + (message.role === "STUDENT" ? 1 : 0)], []);
  const current = detail.grades[0];
  const student = detail.student;
  const concepts = conceptMap(detail.problem.languageId);
  const replay = buildReplay(detail.editEvents, detail.code, detail.starterCode ?? "");
  const stats = typingStats(detail.editEvents);
  const turnOfMessage = new Map(detail.messages.map((message, index) => [message.id, turns[index]]));

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="courses" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <nav aria-label="導覽路徑" className="mb-3 text-sm text-zinc-500">
          <Link href="/teacher/courses" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            我的課程
          </Link>
          <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
          <Link href={`/teacher/courses/${detail.course.id}?tab=review`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
            {detail.course.name}・審核作答
          </Link>
          <span aria-hidden className="mx-2 text-zinc-300 dark:text-zinc-700">/</span>
          <span aria-current="page" className="text-zinc-800 dark:text-zinc-200">
            {student}
          </span>
        </nav>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold tracking-tight">
            {student} · {detail.problem.title}
          </h1>
          <StatusBadge status={detail.status} />
          <span className="text-sm text-zinc-500">
            {time(detail.startedAt)} 開始 · {detail.finishedAt ? `${time(detail.finishedAt)} 結束` : "—"}
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-5">
            {(detail.examEvents.length > 0 || detail.status === "LOCKED") && (
              <Section title="違規與防弊紀錄" aside={<span className="text-xs tabular-nums text-zinc-500">計入違規 {detail.leaveCount} 次</span>}>
                <ol className="space-y-1 text-sm" data-testid="exam-events">
                  {detail.examEvents.map((event, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="w-24 shrink-0 tabular-nums text-zinc-500">{time(event.createdAt)}</span>
                      <span className={event.kind === "locked" || event.kind === "tamper" || event.kind === "automation" ? "font-medium text-rose-700 dark:text-rose-300" : ""}>
                        {EXAM_EVENT_LABELS[event.kind] ?? event.kind}
                        {event.actor ? `（${event.actor}）` : ""}
                        {event.detail && <span className="block text-xs font-normal text-zinc-600 dark:text-zinc-400">{event.detail}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                {detail.examEvents.some((event) => event.kind === "tamper" || event.kind === "automation") && (
                  <p className="mt-2 text-xs text-zinc-500">防弊偵測在學生的瀏覽器執行，只能作為參考：可能是外掛或自動化工具，也可能是其他擴充功能造成的誤判，請對照打字回放與對話判斷。</p>
                )}
                {detail.status === "LOCKED" && current?.status !== "PUBLISHED" && permissions.unlock && <UnlockExamButton attemptId={detail.id} courseId={detail.course.id} />}
              </Section>
            )}

            <Section title="最終程式碼" aside={detail.starterCode ? <span className="text-xs text-zinc-500">開始時已帶入題目的預設程式碼</span> : undefined}>
              <pre className="overflow-x-auto rounded-lg bg-zinc-950 py-3 font-mono text-[13px] leading-6 text-zinc-100">
                {codeLines.map((line, index) => (
                  <div key={index} className="flex">
                    <span className="w-10 shrink-0 select-none pr-3 text-right text-zinc-500">{index + 1}</span>
                    <span className="whitespace-pre pr-4">{line || " "}</span>
                  </div>
                ))}
              </pre>
            </Section>

            <Section
              title="隱藏測資結果（只有老師看得到內容）"
              aside={latestSubmit && <span className="text-xs tabular-nums text-zinc-500">提交 {submits.length} 次 · 最後一次 {latestSubmit.passedCount}/{latestSubmit.totalCount}</span>}
            >
              {cases.length === 0 ? (
                <p className="text-sm text-zinc-500">學生沒有提交過隱藏測資。</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-zinc-500">
                      <tr>
                        <th scope="col" className="py-1 pr-3 font-medium">#</th>
                        <th scope="col" className="py-1 pr-3 font-medium">判定</th>
                        <th scope="col" className="py-1 pr-3 font-medium">輸入</th>
                        <th scope="col" className="py-1 pr-3 font-medium">預期輸出</th>
                        <th scope="col" className="py-1 font-medium">學生輸出</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
                      {cases.map((item, index) => {
                        const verdict = verdictOf(item);
                        return (
                          <tr key={item.name}>
                            <td className="py-1.5 pr-3 font-sans text-zinc-500">{index + 1}</td>
                            <td className={`py-1.5 pr-3 font-sans font-medium ${verdict === "accepted" ? "text-emerald-600" : "text-rose-600"}`}>{VERDICT_TEXT[verdict]}</td>
                            <td className="max-w-40 truncate py-1.5 pr-3">{item.input.trim()}</td>
                            <td className="max-w-40 truncate py-1.5 pr-3">{item.expectedOutput.trim()}</td>
                            <td className="max-w-40 truncate py-1.5">{item.run.stdout.trim() || item.run.stderr.trim().split("\n").at(-1)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Section>

            <Section title="終端機（學生自己輸入執行）" aside={terminals.length > 0 && <span className="text-xs tabular-nums text-zinc-500">執行 {terminals.length} 次</span>}>
              {terminals.length === 0 ? (
                <p className="text-sm text-zinc-500">學生沒有用終端機執行過。</p>
              ) : (
                <div className="overflow-x-auto" data-testid="teacher-terminal-runs">
                  {terminals.length > TERMINAL_SHOWN && <p className="mb-2 text-xs text-zinc-500">只列最近 {TERMINAL_SHOWN} 次。</p>}
                  <table className="w-full text-left text-xs">
                    <thead className="text-zinc-500">
                      <tr>
                        <th scope="col" className="py-1 pr-3 font-medium">時間</th>
                        <th scope="col" className="py-1 pr-3 font-medium">結果</th>
                        <th scope="col" className="py-1 pr-3 font-medium">輸入</th>
                        <th scope="col" className="py-1 font-medium">輸出或錯誤</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 font-mono dark:divide-zinc-800">
                      {recentTerminals.map((run) => {
                        const item = (run.resultJson as unknown as StoredCase[])[0];
                        const status = item?.run.status ?? "internal_error";
                        return (
                          <tr key={run.createdAt.toISOString()}>
                            <td className="whitespace-nowrap py-1.5 pr-3 font-sans text-zinc-500 tabular-nums">{time(run.createdAt)}</td>
                            <td className={`py-1.5 pr-3 font-sans font-medium ${status === "ok" ? "text-emerald-600" : "text-rose-600"}`}>{status === "ok" ? "執行結束" : VERDICT_TEXT[status]}</td>
                            <td className="max-w-40 truncate py-1.5 pr-3">{item?.input.trim() || "（沒有輸入）"}</td>
                            <td className="max-w-60 truncate py-1.5">{item?.run.stdout.trim() || item?.run.stderr.trim().split("\n").at(-1) || "（沒有輸出）"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Section>

            <Section title="編輯歷程" aside={flagged.length > 0 && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">⚑ 疑似貼上 {flagged.length} 次</span>}>
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {formatEditSummary({ edits: detail.editEvents.filter((edit) => edit.source === "editor"), startedAt: detail.startedAt, finishedAt: detail.finishedAt ?? new Date() })}
              </p>
              {flagged.length > 0 && (
                <div className="mt-3" data-testid="paste-suspects">
                  <h3 className="text-xs font-semibold text-zinc-500">疑似貼上（瀏覽器已禁止貼上，仍出現大段文字或輸入速度不像手打；可能是外掛，也可能是誤判，請對照對話與程式判斷；輸入太快時內容依輸入順序拼成，自動補上的括號可能重複）</h3>
                  <ol className="mt-1.5 space-y-2 text-sm">
                    {flagged.map((edit, index) => (
                      <li key={index} className="rounded-lg border border-rose-200 bg-rose-50/50 p-2 dark:border-rose-500/30 dark:bg-rose-500/5">
                        <div className="flex flex-wrap gap-x-2 text-xs text-zinc-500">
                          <span className="tabular-nums">{time(edit.createdAt)}</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-300">{edit.source === "chat" ? "AI 助理對話框" : "程式編輯器"}</span>
                          <span>{Math.max(edit.insertedChars, edit.snippet?.length ?? 0)}{edit.snippet && edit.snippet.length >= 200 ? "+" : ""} 字</span>
                        </div>
                        {edit.snippet ? (
                          <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap break-all font-mono text-xs text-zinc-800 dark:text-zinc-200">{edit.snippet}</pre>
                        ) : (
                          <p className="mt-1 text-xs text-zinc-500">（舊紀錄沒有保存內容）</p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </Section>

            <Section title="打字過程" aside={stats.charsPerMinute !== null && <span className="text-xs tabular-nums text-zinc-500">平均每分鐘 {stats.charsPerMinute} 字</span>}>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-4" data-testid="typing-stats">
                {[
                  ["輸入", `${stats.typingEdits} 次（${stats.typedChars} 字）`],
                  ["刪除", `${stats.deletions} 次（${stats.deletedChars} 字）`],
                  ["復原", `${stats.undos} 次`],
                  ["打字時間", `約 ${stats.activeMinutes} 分鐘`],
                  ["最長停頓", formatPause(stats.longestPauseMs)],
                  ["停頓 3 分鐘以上", `${stats.longPauses.length} 次`],
                  ["疑似貼上", `${stats.flagged} 次`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-zinc-500">{label}</dt>
                    <dd className="tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-zinc-500">自己打的程式通常有思考停頓、刪改與復原；長時間沒有輸入後一口氣打出整段、幾乎沒有刪改，可能是照著別處的答案打。這只是參考，請對照回放判斷。</p>
              <div className="mt-3">
                {replay.status === "ok" ? (
                  <TypingReplay steps={replay.steps} matches={replay.matches} starterCode={detail.starterCode ?? ""} />
                ) : (
                  <p className="text-sm text-zinc-500" data-testid="replay-unavailable">
                    {replay.status === "none" ? "學生沒有在編輯器輸入。" : "這份作答在打字回放功能上線前就開始，沒有逐字紀錄，無法回放。"}
                  </p>
                )}
              </div>
            </Section>

            {detail.observations.length > 0 && (
              <Section title="知識點診斷（AI 助理在對話中記下）" aside={<span className="text-xs text-zinc-500">{detail.observations.length} 筆</span>}>
                <ol className="space-y-1.5 text-sm" data-testid="concept-observations">
                  {detail.observations.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="w-16 shrink-0 tabular-nums text-xs text-zinc-500">{item.messageId && turnOfMessage.has(item.messageId) ? `第 ${turnOfMessage.get(item.messageId)} 輪` : time(item.createdAt)}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.signal === "STRUGGLING"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                        }`}
                      >
                        {item.signal === "STRUGGLING" ? "卡住" : "理解"}
                      </span>
                      <span className="font-medium">{concepts.get(item.conceptId)?.name ?? item.conceptId}</span>
                      <span className="text-zinc-600 dark:text-zinc-400">{item.evidence}</span>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {detail.reviews.length > 0 && (
              <Section title="自學複習題（併入語法理解與學習反饋評分）" aside={<span className="text-xs text-zinc-500">{detail.reviews.length} 題</span>}>
                <ul className="space-y-3 text-sm" data-testid="self-study-reviews">
                  {detail.reviews.map((review) => {
                    const submit = review.runs[0];
                    return (
                      <li key={review.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-medium">{review.problem.title}</span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">練習 {concepts.get(review.reviewConceptId ?? "")?.name ?? review.reviewConceptId}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              review.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                            }`}
                          >
                            {review.status === "COMPLETED" ? "已完成" : review.status === "IN_PROGRESS" ? "進行中" : "沒有完成"}
                          </span>
                          {review.problem.aiGenerated && <span className="text-xs text-zinc-500">AI 出題</span>}
                          <span className="text-xs text-zinc-500">{submit ? `隱藏測資 ${submit.passedCount}/${submit.totalCount}` : "沒有提交"}</span>
                        </p>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-300">看程式與對話（{review.messages.filter((message) => message.role === "STUDENT").length} 輪）</summary>
                          <pre className="mt-2 overflow-x-auto rounded-md bg-zinc-50 p-2 text-xs dark:bg-zinc-950">{review.code || "（空白）"}</pre>
                          <ol className="mt-2 space-y-1.5">
                            {review.messages.map((message) => (
                              <li key={message.id} className="whitespace-pre-wrap break-words text-xs">
                                <span className="font-medium">{message.role === "STUDENT" ? "學生" : "AI 助理"}：</span>
                                {message.content}
                              </li>
                            ))}
                          </ol>
                        </details>
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}

            <Section title="AI 助理對話全文" aside={<span className="text-xs text-zinc-500">{detail.messages.filter((message) => message.role === "STUDENT").length} 輪</span>}>
              {detail.messages.length === 0 ? (
                <p className="text-sm text-zinc-500">學生沒有和 AI 助理對話。</p>
              ) : (
                <ol className="space-y-3">
                  {detail.messages.map((message, index) => {
                    const turn = turns[index];
                    return (
                      <li key={message.id} className={message.role === "STUDENT" ? "flex justify-end" : "flex"}>
                        <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${message.role === "STUDENT" ? "rounded-br-md bg-indigo-600 text-white" : "rounded-tl-md bg-zinc-100 dark:bg-zinc-800"}`}>
                          <p className={`mb-0.5 text-[11px] ${message.role === "STUDENT" ? "text-indigo-200" : "text-zinc-500"}`}>
                            第 {turn} 輪 · {message.role === "STUDENT" ? "學生" : "AI 助理"} · {time(message.createdAt)}
                          </p>
                          {message.role === "STUDENT" ? (
                            <p className="whitespace-pre-wrap break-words">{message.content}</p>
                          ) : (
                            <div className="prose prose-sm prose-zinc max-w-none dark:prose-invert prose-p:my-1 prose-pre:my-2">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Section>
          </div>

          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <GradePanel key={current ? `${current.id}-${current.audit.length}` : "none"} grades={detail.grades} canPublish={permissions.publish} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
