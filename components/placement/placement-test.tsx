"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PlacementResponse } from "@/app/api/courses/[courseId]/placement/route";
import { LEVEL_LABELS, type PublicQuestion } from "@/lib/placement/engine";
import { LEVEL_DESCRIPTIONS, PlacementBadge, UnitResults } from "./placement-result";

const primary =
  "rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50";
const secondary =
  "rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";
const card = "rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7 dark:border-zinc-800 dark:bg-zinc-900";

export interface UnitOption {
  id: string;
  name: string;
  examples: string;
}

/**
 * The placement test (起點檢測): an introduction with an optional self-assessment, then one question at a
 * time from the server (which keeps the answers), then the result. No code to write.
 */
export function PlacementTest({
  courseId,
  courseName,
  languageName,
  units,
  initial,
  backHref,
}: {
  courseId: string;
  courseName: string;
  languageName: string;
  units: UnitOption[];
  initial: PlacementResponse;
  backHref: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<PlacementResponse>(initial);
  const [intro, setIntro] = useState(initial.state === "none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/courses/${courseId}/placement`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json().catch(() => ({}))) as PlacementResponse & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "送出失敗，請再試一次。");
        return null;
      }
      setView(data);
      window.scrollTo({ top: 0 });
      return data;
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
      return null;
    } finally {
      setBusy(false);
    }
  }

  const errorBox = error && (
    <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
      {error}
    </p>
  );

  if (intro || view.state === "none") {
    return (
      <Intro
        courseName={courseName}
        languageName={languageName}
        units={units}
        retake={view.state === "done"}
        busy={busy}
        error={errorBox}
        onStart={async (selfAssessed) => {
          const next = await send({ action: "start", selfAssessed });
          if (next) setIntro(false);
        }}
        onSkip={async () => {
          if (view.state === "done") {
            setIntro(false);
            return;
          }
          const next = await send({ action: "skip" });
          if (next) {
            router.push(backHref);
            router.refresh();
          }
        }}
      />
    );
  }

  if (view.state === "question") {
    return (
      <QuestionCard
        key={view.question.id}
        question={view.question}
        number={view.number}
        maxQuestions={view.maxQuestions}
        units={units}
        busy={busy}
        error={errorBox}
        onAnswer={(answer) => send({ action: "answer", questionId: view.question.id, ...answer })}
      />
    );
  }

  const record = view.record;
  return (
    <section className={card} aria-labelledby="placement-done" data-testid="placement-done">
      <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{languageName} 起點檢測</p>
      <h1 id="placement-done" className="mt-1 text-2xl font-semibold tracking-tight">
        {record.status === "SKIPPED" ? "你略過了起點檢測" : "完成了！"}
      </h1>
      {record.summary ? (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">你的起點程度</span>
            <span className="text-lg">
              <PlacementBadge level={record.level} />
            </span>
            <span className="text-sm tabular-nums text-zinc-500">
              答對 {record.summary.correct} 題（共作答 {record.summary.asked} 題）
            </span>
          </div>
          <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">{LEVEL_DESCRIPTIONS[record.level]}</p>
          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold">各單元</h2>
            <UnitResults summary={record.summary} />
          </div>
        </>
      ) : (
        <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">AI 助理會先把你當成{LEVEL_LABELS.BEGINNER}者，再依你在作業中的表現調整。隨時可以回來做檢測。</p>
      )}
      <p className="mt-6 rounded-lg bg-zinc-50 px-4 py-3 text-xs text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400">
        檢測只決定起點，不影響成績。之後每次寫作業，學習地圖與 AI 助理都會依你的實際表現更新。
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={backHref} className={primary}>
          開始寫作業
        </Link>
        <button type="button" className={secondary} onClick={() => setIntro(true)}>
          重新檢測
        </button>
      </div>
    </section>
  );
}

function Intro({
  courseName,
  languageName,
  units,
  retake,
  busy,
  error,
  onStart,
  onSkip,
}: {
  courseName: string;
  languageName: string;
  units: UnitOption[];
  retake: boolean;
  busy: boolean;
  error: React.ReactNode;
  onStart: (selfAssessed: string[]) => void;
  onSkip: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <section className={card} aria-labelledby="placement-intro" data-testid="placement-intro">
      <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{courseName}</p>
      <h1 id="placement-intro" className="mt-1 text-2xl font-semibold tracking-tight">
        {retake ? "重新做起點檢測" : `${languageName} 起點檢測`}
      </h1>
      <ul className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
        <li>・約 5 分鐘、最多 {units.length * 2} 題，<strong className="font-semibold">不用寫程式</strong>：看程式猜結果、找出錯誤、把程式排好順序。</li>
        <li>・題目由淺到深。不會的題目按「這題我不會」就好，連續兩題不會就會結束，不必硬猜。</li>
        <li>・結果讓 AI 助理知道該講多細，也是學習地圖的起點。<strong className="font-semibold">不影響成績</strong>。</li>
      </ul>
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">你學過哪些主題？（可複選，只當參考）</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {units.map((unit) => (
            <label
              key={unit.id}
              className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-200 px-3 py-2.5 text-sm text-zinc-800 transition dark:text-zinc-100 has-[:checked]:border-indigo-400 has-[:checked]:bg-indigo-50 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:has-[:checked]:border-indigo-500 dark:has-[:checked]:bg-indigo-500/10"
            >
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-indigo-600"
                checked={picked.includes(unit.id)}
                onChange={(event) => setPicked((current) => (event.target.checked ? [...current, unit.id] : current.filter((id) => id !== unit.id)))}
              />
              <span>
                <span className="font-medium">{unit.name}</span>
                <span className="block text-xs text-zinc-500">{unit.examples}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">都沒學過也沒關係，直接開始就好。</p>
      </fieldset>
      <div className="mt-6 space-y-3">
        {error}
        <div className="flex flex-wrap gap-3">
          <button type="button" className={primary} disabled={busy} onClick={() => onStart(picked)}>
            {busy ? "準備中…" : "開始檢測"}
          </button>
          <button type="button" className={secondary} disabled={busy} onClick={onSkip}>
            {retake ? "取消" : "先略過"}
          </button>
        </div>
        {!retake && <p className="text-xs text-zinc-500">略過的話，AI 助理會先把你當成初學者。之後可以在課程的「學習地圖」頁籤做檢測。</p>}
      </div>
    </section>
  );
}

function CodeBlock({ code, numbered, muted }: { code: string; numbered?: boolean; muted?: boolean }) {
  const lines = code.split("\n");
  return (
    <pre className={`overflow-x-auto rounded-lg bg-zinc-950 px-0 py-3 font-mono text-[13px] leading-6 ${muted ? "text-zinc-400" : "text-zinc-100"}`}>
      <code>
        {lines.map((line, index) => (
          <span key={index} className="block px-4">
            {numbered && <span className="mr-4 inline-block w-5 select-none text-right text-zinc-500">{index + 1}</span>}
            {line || " "}
          </span>
        ))}
      </code>
    </pre>
  );
}

type Answer = { dontKnow: true } | { choice: number } | { order: number[] };

function QuestionCard({
  question,
  number,
  maxQuestions,
  units,
  busy,
  error,
  onAnswer,
}: {
  question: PublicQuestion;
  number: number;
  maxQuestions: number;
  units: UnitOption[];
  busy: boolean;
  error: React.ReactNode;
  onAnswer: (answer: Answer) => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const unitName = units.find((unit) => unit.id === question.unit)?.name;
  const ready = question.type === "order" ? order.length === question.lines.length : choice !== null;

  return (
    <section className={card} aria-labelledby="placement-question" data-testid="placement-question" data-question-id={question.id}>
      <div className="flex items-center justify-between gap-3 text-sm text-zinc-500">
        <span>
          第 <span className="tabular-nums font-medium text-zinc-800 dark:text-zinc-200">{number}</span> 題 · 最多 {maxQuestions} 題
        </span>
        {unitName && <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{unitName}</span>}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800" role="progressbar" aria-label="檢測進度" aria-valuemin={0} aria-valuemax={maxQuestions} aria-valuenow={number - 1}>
        <div className="h-full rounded-full bg-indigo-600 transition-all dark:bg-indigo-400" style={{ width: `${((number - 1) / maxQuestions) * 100}%` }} />
      </div>
      <h1 id="placement-question" className="mt-5 text-base font-semibold leading-7">
        {question.prompt}
      </h1>

      {question.type === "order" ? (
        <div className="mt-4 space-y-3">
          {question.before && <CodeBlock code={question.before} muted />}
          <div>
            <p className="mb-1.5 text-xs font-medium text-zinc-500">你的排列（點一行可以移回下面）</p>
            <ol className="min-h-12 space-y-1.5 rounded-lg border-2 border-dashed border-indigo-200 p-2 dark:border-indigo-900" data-testid="order-answer">
              {order.length === 0 && <li className="px-2 py-1.5 text-sm text-zinc-500">依序點選下面的程式行</li>}
              {order.map((index, position) => (
                <li key={index}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-md bg-indigo-50 px-2 py-1.5 text-left font-mono text-[13px] whitespace-pre text-indigo-950 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-100 dark:hover:bg-indigo-500/25"
                    aria-label={`第 ${position + 1} 行：${question.lines[index].trim()}，點一下移除`}
                    onClick={() => setOrder((current) => current.filter((item) => item !== index))}
                  >
                    <span className="w-5 shrink-0 select-none text-right font-sans text-xs text-indigo-500">{position + 1}</span>
                    <span className="overflow-x-auto">{question.lines[index]}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-zinc-500">還沒排的程式行</p>
            <ul className="space-y-1.5" data-testid="order-pool">
              {question.lines.map((line, index) =>
                order.includes(index) ? null : (
                  <li key={index}>
                    <button
                      type="button"
                      className="w-full overflow-x-auto rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-left font-mono text-[13px] whitespace-pre transition hover:border-indigo-300 hover:bg-indigo-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/10"
                      aria-label={`加入：${line.trim()}`}
                      onClick={() => setOrder((current) => [...current, index])}
                    >
                      {line}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
          {question.after && <CodeBlock code={question.after} muted />}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <CodeBlock code={question.code} numbered />
          <div role="radiogroup" aria-labelledby="placement-question" className="grid gap-2">
            {question.choices.map((text, index) => (
              <label
                key={index}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 transition dark:text-zinc-100 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 hover:bg-zinc-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500/40 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:has-[:checked]:border-indigo-400 dark:has-[:checked]:bg-indigo-500/15"
              >
                <input type="radio" name={`choice-${question.id}`} className="mt-1 size-4 shrink-0 accent-indigo-600" checked={choice === index} onChange={() => setChoice(index)} />
                {question.type === "output" ? <span className="font-mono whitespace-pre-wrap">{text}</span> : <span>{text}</span>}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {error}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={primary}
            disabled={busy || !ready}
            onClick={() => onAnswer(question.type === "order" ? { order } : { choice: choice ?? -1 })}
          >
            {busy ? "送出中…" : "送出"}
          </button>
          {question.type === "order" && order.length > 0 && (
            <button type="button" className={secondary} disabled={busy} onClick={() => setOrder([])}>
              全部重排
            </button>
          )}
          <button type="button" className="ml-auto text-sm font-medium text-zinc-600 underline-offset-4 hover:underline disabled:opacity-50 dark:text-zinc-400" disabled={busy} onClick={() => onAnswer({ dontKnow: true })}>
            這題我不會
          </button>
        </div>
      </div>
    </section>
  );
}
