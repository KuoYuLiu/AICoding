"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { checkpoints, codeAt, playbackTimes, type ReplayStep } from "@/lib/attempts/replay";

const SPEEDS = [1, 4, 16] as const;
const TICK_MS = 50;

function clock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function describe(step: ReplayStep): string {
  if (step.k === "undo") return "復原（Ctrl+Z）";
  if (step.k === "redo") return "重做";
  if (step.k === "revert") return "↺ 偵測到異常，系統把程式還原到異常前";
  const typed = step.x.length;
  if (step.f) return `⚑ 疑似貼上：一次出現 ${typed} 字`;
  if (typed === 0) return `刪除 ${step.d} 字`;
  const shown = step.x === "\n" ? "換行" : step.x.trim() === "" ? `空白 ${typed} 個` : `「${step.x.length > 20 ? `${step.x.slice(0, 20)}…` : step.x}」`;
  return step.d > 0 ? `取代 ${step.d} 字為 ${shown}` : `輸入 ${shown}`;
}

/**
 * Plays back how the student typed the code: step by step, at real speed (long pauses shortened), or
 * by dragging the slider. The last change is highlighted; likely-pasted steps are marked.
 */
export function TypingReplay({ steps, matches, starterCode = "" }: { steps: ReplayStep[]; matches: boolean; starterCode?: string }) {
  const marks = useMemo(() => checkpoints(steps, undefined, starterCode), [steps, starterCode]);
  const times = useMemo(() => playbackTimes(steps), [steps]);
  const flagged = useMemo(() => steps.flatMap((step, index) => (step.f ? [index + 1] : [])), [steps]);
  const [count, setCount] = useState(steps.length);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(4);
  const clockRef = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      clockRef.current += TICK_MS * speed;
      let next = 0;
      while (next < times.length && times[next] <= clockRef.current) next += 1;
      setCount(next);
      if (next >= steps.length) setPlaying(false);
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [playing, speed, times, steps.length]);

  const jump = (value: number) => {
    setCount(value);
    clockRef.current = value > 0 ? times[value - 1] : 0;
  };
  const play = () => {
    if (count >= steps.length) jump(0);
    setPlaying(true);
  };

  const code = useMemo(() => codeAt(steps, marks, count), [steps, marks, count]);
  const last = count > 0 ? steps[count - 1] : null;
  // The text the last step put in, highlighted.
  const start = last ? Math.min(last.o, code.length) : 0;
  const end = last ? Math.min(start + last.x.length, code.length) : 0;
  const lines = [code.slice(0, start), code.slice(start, end), code.slice(end)];

  return (
    <div data-testid="typing-replay" className="space-y-2">
      {!matches && (
        <p className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          回放的結果和最終程式碼不完全一樣（可能有幾次編輯沒存到，例如網路中斷時關閉頁面），請以「最終程式碼」為準。
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => (playing ? setPlaying(false) : play())}
          className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {playing ? "暫停" : count >= steps.length ? "從頭播放" : "播放"}
        </button>
        <button type="button" onClick={() => jump(Math.max(0, count - 1))} disabled={count === 0} className="rounded-md border border-zinc-300 px-2 py-1.5 disabled:opacity-40 dark:border-zinc-700" aria-label="上一步">
          ◀
        </button>
        <button type="button" onClick={() => jump(Math.min(steps.length, count + 1))} disabled={count >= steps.length} className="rounded-md border border-zinc-300 px-2 py-1.5 disabled:opacity-40 dark:border-zinc-700" aria-label="下一步">
          ▶
        </button>
        <label className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400">
          速度
          <select value={speed} onChange={(event) => setSpeed(Number(event.target.value) as (typeof SPEEDS)[number])} className="rounded-md border border-zinc-300 bg-white px-1.5 py-1 dark:border-zinc-700 dark:bg-zinc-950">
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value} 倍
              </option>
            ))}
          </select>
        </label>
        <span className="tabular-nums text-zinc-500" data-testid="replay-position">
          第 {count} / {steps.length} 步 · 開始後 {clock(last?.t ?? 0)}
        </span>
      </div>
      <input type="range" min={0} max={steps.length} value={count} onChange={(event) => jump(Number(event.target.value))} aria-label="回放位置" className="w-full accent-indigo-600" />
      {flagged.length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="text-zinc-500">跳到疑似貼上：</span>
          {flagged.map((index) => (
            <button key={index} type="button" onClick={() => jump(index)} className="rounded-full bg-rose-50 px-2 py-0.5 font-medium text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300">
              ⚑ {clock(steps[index - 1].t)}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {last ? describe(last) : "還沒開始輸入"}
        {count > 1 && last && last.t - steps[count - 2].t >= 60_000 && <span className="ml-2 text-zinc-500">（前一步之後停了 {clock(last.t - steps[count - 2].t)}）</span>}
      </p>
      <pre className="max-h-96 overflow-auto rounded-lg bg-zinc-950 p-3 font-mono text-[13px] leading-6 whitespace-pre text-zinc-100" data-testid="replay-code">
        {lines[0]}
        <mark className={last?.f ? "bg-rose-500/60 text-white" : "bg-amber-400/50 text-inherit"}>{lines[1]}</mark>
        {lines[2]}
        {code === "" && <span className="text-zinc-500">（空白）</span>}
      </pre>
    </div>
  );
}
