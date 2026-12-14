"use client";

import { useId } from "react";
import type { HiddenCaseView, RunKind, SampleCaseView, TerminalCaseView, Verdict } from "@/lib/attempts/run";
import { TERMINAL_INPUT_CHARS } from "@/lib/attempts/terminal";
import { MISMATCH_TEXT, type MismatchKind } from "@/lib/runner/diagnose";
import type { RunnerState } from "./use-runner";

const TABS: { id: RunKind; label: string; empty: string }[] = [
  { id: "run", label: "執行結果", empty: "按「執行」（Ctrl + Enter）用範例測資跑你的程式，輸出會顯示在這裡。" },
  { id: "submit", label: "測試結果", empty: "按「提交測試」用隱藏測資檢查程式，這裡會顯示通過幾筆。" },
  { id: "terminal", label: "終端機", empty: "在上面輸入要給程式讀的資料（可以留空），按「用這個輸入執行」，就會看到程式實際印出的內容和錯誤訊息。" },
];

const VERDICT: Record<Verdict, { label: string; tone: "ok" | "bad" | "warn" }> = {
  accepted: { label: "通過", tone: "ok" },
  wrong_answer: { label: "答案錯誤", tone: "bad" },
  runtime_error: { label: "執行錯誤", tone: "bad" },
  compile_error: { label: "編譯錯誤", tone: "bad" },
  time_limit: { label: "超過時間", tone: "warn" },
  memory_limit: { label: "超過記憶體", tone: "warn" },
  internal_error: { label: "系統錯誤", tone: "warn" },
};

const OUTDATED_NOTE: Record<RunKind, string> = {
  run: "你在這次執行之後改過程式，下面是修改前的結果。按「執行」看目前程式的結果。",
  submit: "你在這次提交之後改過程式，下面是修改前的結果，不代表目前的程式。按「提交測試」重新檢查。",
  terminal: "你在這次執行之後改過程式，下面是修改前的結果。再按一次「用這個輸入執行」看目前程式的結果。",
};

const RUNNING_TEXT: Record<RunKind, string> = { run: "正在用範例測資執行…", submit: "正在用隱藏測資測試…", terminal: "正在執行你的程式…" };

/** The terminal tab's input box, kept by the page so it survives switching tabs and layouts. */
export interface TerminalControls {
  input: string;
  onInputChange: (input: string) => void;
  onRun: () => void;
  /** Another run is in progress, or the attempt can no longer be changed. */
  disabled: boolean;
}

const TONE = {
  ok: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  stale: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  bad: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  warn: "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
};

interface OutputPaneProps {
  state: RunnerState;
  tab: RunKind;
  onTabChange: (tab: RunKind) => void;
  /** Asks the AI assistant about one failing sample. Hidden tests never offer this. */
  onAskAboutError?: (question: string) => void;
  /** The terminal tab; left out where students cannot run code (read-only views). */
  terminal?: TerminalControls;
}

export function OutputPane({ state, tab, onTabChange, onAskAboutError, terminal }: OutputPaneProps) {
  const tabs = terminal ? TABS : TABS.filter((item) => item.id !== "terminal");
  const active = tabs.find((item) => item.id === tab) ?? tabs[0];
  const view = state[active.id];
  const error = state.error?.kind === active.id ? state.error.message : null;
  const running = state.running === active.id;

  return (
    <div className="flex h-full flex-col">
      <div role="tablist" aria-label="結果" className="flex items-center gap-1 border-b border-zinc-200 px-2 dark:border-zinc-800">
        {tabs.map((item) => {
          // The terminal compares nothing, so its tab has no count.
          const tabView = item.id === "terminal" ? null : state[item.id];
          return (
            <button
              key={item.id}
              role="tab"
              id={`output-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls="output-panel"
              onClick={() => onTabChange(item.id)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                tab === item.id
                  ? "border-indigo-500 text-zinc-900 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              {item.label}
              {tabView && (
                <span
                  title={state.outdated[item.id] ? "程式已修改，這是修改前的結果" : undefined}
                  data-testid={`output-tab-${item.id}-count`}
                  className={`rounded px-1 py-px text-[10px] tabular-nums ${
                    state.outdated[item.id] ? TONE.stale : tabView.passed === tabView.total ? TONE.ok : TONE.bad
                  }`}
                >
                  {tabView.passed}/{tabView.total}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div id="output-panel" role="tabpanel" aria-labelledby={`output-tab-${active.id}`} aria-busy={running} className="flex min-h-0 flex-1 flex-col overflow-auto">
        {active.id === "terminal" && terminal && <TerminalInput controls={terminal} />}
        {running ? (
          <div className="flex min-h-24 flex-1 items-center justify-center gap-2 text-sm text-zinc-500" data-testid="run-progress">
            <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-500" />
            {RUNNING_TEXT[active.id]}
          </div>
        ) : error ? (
          <div role="alert" className="m-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            {error}
          </div>
        ) : !view ? (
          <div className="grid flex-1 place-items-center p-4">
            <p className="max-w-72 text-center text-xs leading-relaxed text-zinc-500">{active.empty}</p>
          </div>
        ) : (
          <>
            {state.outdated[active.id] && (
              <p
                role="status"
                data-testid="result-outdated"
                className="mx-3 mt-3 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
              >
                {OUTDATED_NOTE[active.id]}
              </p>
            )}
            {view.kind === "run" ? (
              <RunResult cases={view.cases} passed={view.passed} total={view.total} onAsk={onAskAboutError} />
            ) : view.kind === "terminal" ? (
              <TerminalResult result={view.result} onAsk={onAskAboutError} />
            ) : (
              <SubmitResult cases={view.cases} passed={view.passed} total={view.total} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Summary({ label, passed, total }: { label: string; passed: number; total: number }) {
  const allPassed = passed === total;
  return (
    <div className="flex items-center gap-2" data-testid="result-summary">
      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${allPassed ? TONE.ok : TONE.bad}`}>{allPassed ? "全部通過" : "未全部通過"}</span>
      <span className="text-sm text-zinc-700 dark:text-zinc-300">
        {label} <span className="font-semibold tabular-nums">{passed}</span> / <span className="tabular-nums">{total}</span> 通過
      </span>
    </div>
  );
}

function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const style = VERDICT[verdict];
  return <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${TONE[style.tone]}`}>{style.label}</span>;
}

function RunResult({
  cases,
  passed,
  total,
  onAsk,
}: {
  cases: SampleCaseView[];
  passed: number;
  total: number;
  onAsk?: (question: string) => void;
}) {
  return (
    <div className="space-y-3 p-3">
      <Summary label="範例測資" passed={passed} total={total} />
      {cases.map((item, index) => (
        <details key={item.name} open={item.verdict !== "accepted" || cases.length === 1} className="group rounded-lg border border-zinc-200 dark:border-zinc-800">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-zinc-400 transition-transform group-open:rotate-90">
              ›
            </span>
            <span className="font-medium">範例 {index + 1}</span>
            <VerdictBadge verdict={item.verdict} />
            {item.timeSec !== null && <span className="ml-auto text-xs tabular-nums text-zinc-500">{item.timeSec.toFixed(2)} 秒</span>}
          </summary>
          <div className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
            {item.explanation && (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
                <p className="font-medium text-amber-900 dark:text-amber-200">
                  {item.explanation.title}
                  {item.explanation.line !== null && <span className="ml-1 font-normal">（第 {item.explanation.line} 行）</span>}
                </p>
                <p className="mt-0.5 text-amber-900/80 dark:text-amber-100/80">{item.explanation.detail}</p>
                {onAsk && <AskButton onClick={() => onAsk(errorQuestion(index + 1, item))} />}
              </div>
            )}
            {!item.explanation && item.verdict === "wrong_answer" && onAsk && (
              <AskButton label="請 AI 助理陪我找原因" onClick={() => onAsk(errorQuestion(index + 1, item))} />
            )}
            <div className="grid gap-2 sm:grid-cols-3">
              <IoBlock label="輸入" value={item.input} />
              <IoBlock label="預期輸出" value={item.expectedOutput} />
              <IoBlock label="你的輸出" value={item.stdout} highlight={item.verdict === "wrong_answer"} testId="actual-output" />
            </div>
            {item.stderr && (
              <details className="text-xs">
                <summary className="cursor-pointer text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200">原始錯誤訊息</summary>
                <pre className="mt-1 overflow-x-auto rounded-md bg-zinc-950 p-2 font-mono text-[12px] leading-5 text-zinc-100">{item.stderr}</pre>
              </details>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

/** The question sent for a failing sample. It holds only what the student can already see. */
export function errorQuestion(sample: number, item: SampleCaseView): string {
  if (item.explanation) {
    const where = item.explanation.line !== null ? `第 ${item.explanation.line} 行` : "程式裡";
    return `我的程式在範例 ${sample} 出現「${item.explanation.title}」，位置在${where}。我看不太懂這個錯誤，可以陪我想想看嗎？`;
  }
  return `範例 ${sample} 的輸入是 ${item.input.trim()}，預期輸出 ${item.expectedOutput.trim()}，但我的程式輸出 ${item.stdout.trim() || "（沒有輸出）"}。可以陪我找找看哪裡不對嗎？`;
}

function AskButton({ onClick, label = "請 AI 助理解釋這個錯誤" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-transparent dark:text-indigo-300 dark:hover:bg-indigo-500/10"
    >
      <span aria-hidden>💬</span>
      {label}
    </button>
  );
}

function IoBlock({ label, value, highlight = false, testId }: { label: string; value: string; highlight?: boolean; testId?: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[11px] font-medium text-zinc-500">{label}</p>
      <pre
        data-testid={testId}
        className={`min-h-8 overflow-x-auto rounded-md px-2 py-1.5 font-mono text-[12px] leading-5 ${
          highlight ? "bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100" : "bg-zinc-50 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        }`}
      >
        {value.trimEnd() || <span className="text-zinc-400">（沒有輸出）</span>}
      </pre>
    </div>
  );
}

function hiddenCaseDetail(item: HiddenCaseView): string | null {
  if (item.mismatch) {
    const line = item.mismatch.firstDiffLine ? `，從第 ${item.mismatch.firstDiffLine} 行開始不同` : "";
    return `${MISMATCH_TEXT[item.mismatch.kind].title}${line}`;
  }
  if (item.error) return item.error.line ? `${item.error.title}（你的程式第 ${item.error.line} 行）` : item.error.title;
  return null;
}

/** Advice for the most common kind of wrong answer among the failed hidden tests. */
function submitAdvice(cases: HiddenCaseView[]): string {
  const counts = new Map<MismatchKind, number>();
  for (const item of cases) if (item.mismatch) counts.set(item.mismatch.kind, (counts.get(item.mismatch.kind) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const prefix = "隱藏測資的內容不會公開，但系統比對了你的輸出：";
  if (top) return `${prefix}${MISMATCH_TEXT[top].hint}`;
  if (cases.some((item) => item.error)) return `${prefix}有測資在執行時出錯。想想哪些輸入會讓程式出錯，再用「執行」自己測試看看。`;
  return MISMATCH_TEXT.content.hint;
}

function SubmitResult({ cases, passed, total }: { cases: HiddenCaseView[]; passed: number; total: number }) {
  const allPassed = passed === total;
  const failed = cases.filter((item) => item.verdict !== "accepted");
  return (
    <div className="space-y-3 p-3">
      <Summary label="隱藏測資" passed={passed} total={total} />
      <ul className="flex flex-wrap gap-1.5" aria-label="各筆測資結果">
        {cases.map((item) => (
          <li key={item.index} className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-xs dark:border-zinc-800">
            <span className="text-zinc-500">第 {item.index} 筆</span>
            <VerdictBadge verdict={item.verdict} />
          </li>
        ))}
      </ul>
      {!allPassed && failed.some((item) => hiddenCaseDetail(item)) && (
        <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300" aria-label="沒通過的原因" data-testid="hidden-failure-reasons">
          {failed.map((item) => {
            const detail = hiddenCaseDetail(item);
            return detail ? (
              <li key={item.index}>
                <span className="text-zinc-500">第 {item.index} 筆：</span>
                {detail}
              </li>
            ) : null;
          })}
        </ul>
      )}
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400" data-testid="submit-advice">
        {allPassed ? "太棒了，所有隱藏測資都通過了！接下來 AI 助理會陪你回顧這次的解題過程。" : submitAdvice(failed)}
      </p>
    </div>
  );
}

/** Where the student types the program's input for the terminal tab. Ctrl + Enter runs it. */
function TerminalInput({ controls }: { controls: TerminalControls }) {
  const id = useId();
  return (
    <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
      <label htmlFor={id} className="text-[11px] font-medium text-zinc-500">
        輸入（程式讀到的資料，一行一筆）
      </label>
      <textarea
        id={id}
        data-testid="terminal-input"
        value={controls.input}
        onChange={(event) => controls.onInputChange(event.target.value)}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            if (!controls.disabled) controls.onRun();
          }
        }}
        maxLength={TERMINAL_INPUT_CHARS}
        rows={3}
        spellCheck={false}
        autoComplete="off"
        placeholder="例如：5"
        className="mt-1 block w-full resize-y rounded-md border border-zinc-300 bg-white px-2 py-1.5 font-mono text-[12px] leading-5 outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={controls.onRun}
          disabled={controls.disabled}
          data-testid="terminal-run"
          className="rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:bg-zinc-200 dark:text-zinc-900 dark:hover:bg-white"
        >
          ▶ 用這個輸入執行
        </button>
        <span className="text-[11px] text-zinc-500">不比對答案、不影響成績，只顯示程式實際的結果。</span>
      </div>
    </div>
  );
}

const TERMINAL_STATUS: Record<TerminalCaseView["status"], { label: string; tone: keyof typeof TONE }> = {
  ok: { label: "執行結束", tone: "ok" },
  compile_error: { label: "編譯錯誤", tone: "bad" },
  runtime_error: { label: "執行錯誤", tone: "bad" },
  time_limit: { label: "超過時間", tone: "warn" },
  memory_limit: { label: "超過記憶體", tone: "warn" },
  internal_error: { label: "系統錯誤", tone: "warn" },
};

/** The question sent about a terminal error. It holds only what the student can already see. */
export function terminalQuestion(result: TerminalCaseView): string {
  const where = result.explanation?.line != null ? `，位置在第 ${result.explanation.line} 行` : "";
  return `我在終端機自己輸入資料執行，程式出現「${result.explanation?.title ?? TERMINAL_STATUS[result.status].label}」${where}。我看不太懂這個錯誤，可以陪我想想看嗎？`;
}

function TerminalResult({ result, onAsk }: { result: TerminalCaseView; onAsk?: (question: string) => void }) {
  const status = TERMINAL_STATUS[result.status];
  return (
    <div className="space-y-2 p-3" data-testid="terminal-result">
      <div className="flex items-center gap-2">
        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TONE[status.tone]}`}>{status.label}</span>
        {result.timeSec !== null && <span className="ml-auto text-xs tabular-nums text-zinc-500">{result.timeSec.toFixed(2)} 秒</span>}
      </div>
      {result.explanation && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="font-medium text-amber-900 dark:text-amber-200">
            {result.explanation.title}
            {result.explanation.line !== null && <span className="ml-1 font-normal">（第 {result.explanation.line} 行）</span>}
          </p>
          <p className="mt-0.5 text-amber-900/80 dark:text-amber-100/80">{result.explanation.detail}</p>
          {onAsk && <AskButton onClick={() => onAsk(terminalQuestion(result))} />}
        </div>
      )}
      <div>
        <p className="mb-1 text-[11px] font-medium text-zinc-500">程式輸出</p>
        <pre data-testid="terminal-output" className="min-h-16 overflow-x-auto rounded-md bg-zinc-950 px-3 py-2 font-mono text-[12px] leading-5 text-zinc-100">
          {result.stdout.trimEnd() || <span className="text-zinc-500">（沒有輸出）</span>}
        </pre>
      </div>
      {result.stderr.trim() && (
        <div>
          <p className="mb-1 text-[11px] font-medium text-zinc-500">錯誤訊息</p>
          <pre data-testid="terminal-stderr" className="overflow-x-auto rounded-md bg-zinc-950 px-3 py-2 font-mono text-[12px] leading-5 text-rose-300">
            {result.stderr.trimEnd()}
          </pre>
        </div>
      )}
    </div>
  );
}
