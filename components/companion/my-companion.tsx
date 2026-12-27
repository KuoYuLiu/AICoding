"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { markLevel } from "@/lib/companion/mythic";
import type { StudentMythic } from "@/lib/companion/settlement";
import { COMPANION_NAME_CHARS, companionImage, SPECIES, STAGE_NAMES, type CompanionStage, type SpeciesId } from "@/lib/companion/species";
import { XP_KIND_LABELS, type StageGate, type XpKind } from "@/lib/companion/xp";
import { CompanionView } from "./companion-view";

export interface MyCompanionData {
  species: SpeciesId;
  name: string;
  stage: CompanionStage;
  stageSeen: CompanionStage;
  mythicPublic: boolean;
  xp: number;
  mastered: number;
  gates: { grown: StageGate; final: StageGate };
  /** Experience per source. */
  sources: { kind: XpKind; points: number; count: number }[];
  /** The latest few, newest first. */
  recent: { kind: XpKind; label: string; points: number; date: string }[];
}

const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

/** The student's companion page: its stage, what the next one needs, where the experience came from, and the exams' marks. */
export function MyCompanion({ courseId, data, mythic, placementHref }: { courseId: string; data: MyCompanionData; mythic: StudentMythic | null; placementHref: string }) {
  const router = useRouter();
  // An evolution the student has not watched yet plays once when they open this tab.
  const [evolved] = useState(data.stage > data.stageSeen);
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const { stage, stageSeen } = data;
  useEffect(() => {
    const element = root.current;
    if (!evolved || !element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The tab's panel is on the page before it is opened: wait until it is seen.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setPlaying(true);
      timer = setTimeout(() => setPlaying(false), 4000);
      void send(courseId, { stageSeen: stage });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [evolved, stage, courseId]);

  const species = SPECIES[data.species];
  const stageName = stage === 4 ? `${STAGE_NAMES[4]}・${species.mythicName}` : STAGE_NAMES[stage];
  const next = stage === 1 ? { name: STAGE_NAMES[2], gate: data.gates.grown } : stage === 2 ? { name: STAGE_NAMES[3], gate: data.gates.final } : null;

  return (
    <div ref={root} className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" data-testid="my-companion">
      <section aria-labelledby="companion-name" className={`${card} self-start bg-linear-to-b from-indigo-50 to-white dark:from-indigo-500/15 dark:to-zinc-900`}>
        {evolved && (
          <p role="status" data-testid="evolved" className="mb-2 rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white">
            {stageSeen === 0 ? `${data.name}孵化了！` : `${data.name}進化成${stageName}了！`}
          </p>
        )}
        <CompanionView species={data.species} stage={stage} label={`${data.name}，${species.name}，${stageName}`} action={playing ? "celebrate-special" : "idle"} rotatable className="mx-auto aspect-square w-full max-w-72" />
        <NameEditor courseId={courseId} name={data.name} onSaved={() => router.refresh()} />
        <p className="mt-1 text-center text-sm text-zinc-600 dark:text-zinc-400" data-testid="companion-stage">
          {species.name} · {stageName}
        </p>
        <ol aria-label="進化階段" className="mt-4 flex justify-center gap-2">
          {([1, 2, 3, ...(mythic || stage === 4 ? [4] : [])] as CompanionStage[]).map((item) => (
            <li key={item} className={`flex w-16 flex-col items-center text-center text-[11px] leading-tight ${item <= stage ? "text-indigo-800 dark:text-indigo-200" : "text-zinc-500"}`}>
              {/* Not reached yet: only the outline, so there is something to look forward to. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- small local picture */}
              <img src={companionImage(data.species, item)} alt="" className={`size-12 ${item <= stage ? "" : "opacity-30 brightness-0 dark:invert"}`} />
              {STAGE_NAMES[item]}
              <span className="sr-only">{item <= stage ? "（已達成）" : "（尚未達成）"}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="space-y-5">
        <section aria-labelledby="growth-heading" className={card}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="growth-heading" className="font-semibold">
              成長進度
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              經驗值 <span data-testid="companion-xp" className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{data.xp.toLocaleString("zh-TW")}</span>
            </p>
          </div>
          {stage === 0 && (
            <div className="mt-3 text-sm">
              <p className="text-zinc-700 dark:text-zinc-300">做完起點檢測，或在檢測頁按「先略過」，蛋就會孵化。之前累積的經驗值都會保留。</p>
              <Link href={placementHref} className="mt-3 inline-block rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                去做起點檢測
              </Link>
            </div>
          )}
          {next && (
            <div className="mt-3 space-y-3" data-testid="next-stage">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">兩項都達到就會進化成「{next.name}」：</p>
              <Progress label="經驗值" value={data.xp} max={next.gate.xp} />
              <Progress label="作答後掌握的知識點" value={data.mastered} max={next.gate.concepts} />
            </div>
          )}
          {stage >= 3 && <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">{stage === 4 ? "已經是最高階段，恭喜！" : mythic ? "已經是完全體。接下來的目標是神獸級完全體，看下方的考試紀錄。" : "已經是這門課的最高階段，恭喜！"}</p>}
        </section>

        {mythic && <MythicCard courseId={courseId} stage={stage} mythic={mythic} isPublic={data.mythicPublic} onSaved={() => router.refresh()} />}

        <section aria-labelledby="sources-heading" className={card}>
          <h2 id="sources-heading" className="font-semibold">
            經驗值從哪裡來
          </h2>
          {data.sources.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">還沒有經驗值。完成第一題作業（通過測試並結束作答）就會開始累積。</p>
          ) : (
            <>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="xp-sources">
                {data.sources.map((item) => (
                  <li key={item.kind} className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {XP_KIND_LABELS[item.kind]} · {item.count} 次
                    </p>
                    <p className="font-semibold tabular-nums">{item.points.toLocaleString("zh-TW")}</p>
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 text-xs font-medium text-zinc-500">最近獲得</h3>
              <ul className="mt-1 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
                {data.recent.map((item) => (
                  <li key={`${item.kind}-${item.label}`} className="flex items-baseline justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">
                      {XP_KIND_LABELS[item.kind]}：{item.label}
                    </span>
                    <span className="shrink-0 tabular-nums text-zinc-600 dark:text-zinc-400">
                      +{item.points} · {item.date}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer rounded font-medium text-indigo-700 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-indigo-300">經驗值怎麼算？</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-600 dark:text-zinc-400">
              <li>完成作業題目（通過全部測試並結束作答）：20 點，加上每顆星 10 點；沒標難易度的題目當 3 顆星。</li>
              <li>通過後認真回答三個回顧問題：10 點。</li>
              <li>第一次掌握一個知識點：40 點。曾經卡住、後來學會的知識點：再加 30 點。</li>
              <li>完成自學模式的複習題：20 點。</li>
              <li>老師公佈作業成績後：總分的三成，例如 80 分得 24 點。</li>
              <li>同一件事只給一次，經驗值不會減少。它不是成績，只有你自己和授課老師、助教看得到。</li>
            </ul>
          </details>
        </section>
      </div>
    </div>
  );
}

async function send(courseId: string, body: Record<string, unknown>): Promise<string | null> {
  try {
    const response = await fetch(`/api/courses/${courseId}/companion`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) return null;
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    return data.error ?? "儲存失敗，請稍後再試。";
  } catch {
    return "連線中斷，請檢查網路後再試一次。";
  }
}

function NameEditor({ courseId, name, onSaved }: { courseId: string; name: string; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const button = "rounded-lg px-2.5 py-1 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:opacity-60 dark:text-indigo-300 dark:hover:bg-indigo-500/10";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const problem = await send(courseId, { name: new FormData(event.currentTarget).get("name") });
    setBusy(false);
    setError(problem);
    if (problem) return;
    setEditing(false);
    onSaved();
  }

  if (!editing) {
    return (
      <div className="mt-2 flex items-center justify-center gap-1">
        <h2 id="companion-name" className="text-lg font-semibold">
          {name}
        </h2>
        <button type="button" onClick={() => setEditing(true)} className={button}>
          改名
        </button>
      </div>
    );
  }
  return (
    <form onSubmit={save} className="mt-2 flex flex-wrap items-center justify-center gap-1">
      <h2 id="companion-name" className="sr-only">
        {name}
      </h2>
      <input
        name="name"
        aria-label="夥伴的名字"
        defaultValue={name}
        maxLength={COMPANION_NAME_CHARS}
        required
        autoFocus
        autoComplete="off"
        className="w-40 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950"
      />
      <button type="submit" disabled={busy} className={button}>
        儲存
      </button>
      <button type="button" onClick={() => setEditing(false)} className={button}>
        取消
      </button>
      {error && (
        <p role="alert" className="w-full text-center text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </form>
  );
}

function Progress({ label, value, max }: { label: string; value: number; max: number }) {
  const shown = Math.min(value, max);
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
          {value.toLocaleString("zh-TW")} / {max.toLocaleString("zh-TW")}
        </span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuenow={shown} aria-valuemin={0} aria-valuemax={max} className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${max > 0 ? (shown / max) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

const MARK_STYLE = {
  0: "border-dashed border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-600",
  1: "border-amber-300 text-amber-500 dark:border-amber-500/40 dark:text-amber-500/70",
  2: "border-amber-400 bg-amber-50 text-amber-600 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-400",
  3: "border-amber-500 bg-amber-100 text-amber-700 shadow-[0_0_14px] shadow-amber-400/50 dark:bg-amber-500/25 dark:text-amber-300",
} as const;

function MythicCard({ courseId, stage, mythic, isPublic, onSaved }: { courseId: string; stage: CompanionStage; mythic: StudentMythic; isPublic: boolean; onSaved: () => void }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <section aria-labelledby="mythic-heading" className={card} data-testid="mythic-card">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="mythic-heading" className="font-semibold">
          神獸級完全體
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          神獸經驗值 <span data-testid="mythic-xp" className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{mythic.xp.toLocaleString("zh-TW")}</span> / 1,000
        </p>
      </div>
      <ul className="mt-3 flex flex-wrap gap-4" aria-label="神獸紋">
        {mythic.exams.map((exam) => (
          <li key={exam.id} className="flex w-20 flex-col items-center gap-1 text-center text-xs" data-testid="mythic-mark" data-lit={exam.score !== null}>
            <span aria-hidden className={`grid size-12 place-items-center rounded-full border-2 text-xl ${MARK_STYLE[exam.score === null ? 0 : markLevel(exam.score)]}`}>
              ✦
            </span>
            <span className="line-clamp-2">{exam.title}</span>
            <span className="tabular-nums text-zinc-500">{exam.score === null ? "尚未公佈" : `${exam.score} 分`}</span>
          </li>
        ))}
      </ul>
      {stage === 4 ? (
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            defaultChecked={isPublic}
            onChange={async (event) => {
              const input = event.currentTarget;
              const problem = await send(courseId, { mythicPublic: input.checked });
              setError(problem);
              if (problem) input.checked = !input.checked;
              else onSaved();
            }}
            className="mt-0.5 size-4 accent-indigo-600"
          />
          讓同班同學看到我的姓名和神獸（預設不公開，可以隨時改）
        </label>
      ) : (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          考試成績公佈後會點亮一枚神獸紋，並累積神獸經驗值。期末由老師結算一次，成為神獸要先達到完全體，再依神獸經驗值選出全班約 10–15%。缺考的考試以 0 分計，因違規而鎖定的考試要先由老師解鎖。
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      {mythic.classmates.length > 0 && (
        <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <h3 className="text-xs font-medium text-zinc-500">同學公開的神獸</h3>
          <ul className="mt-2 flex flex-wrap gap-4">
            {mythic.classmates.map((item) => (
              <li key={`${item.studentName}-${item.companionName}`} className="flex w-24 flex-col items-center text-center text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local picture */}
                <img src={companionImage(item.species, 4)} alt="" className="size-16" />
                <span className="font-medium">{item.companionName}</span>
                <span className="text-zinc-500">{item.studentName}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** Shown where the companion would be, until the student chooses one. */
export function CompanionInvite({ href }: { href: string }) {
  return (
    <section data-testid="companion-invite" className="flex flex-wrap items-center gap-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
      <span aria-hidden className="flex -space-x-3">
        {(["star-fox", "cloud-dragon", "forge-bear"] as const).map((id) => (
          // eslint-disable-next-line @next/next/no-img-element -- small local picture
          <img key={id} src={companionImage(id, 1)} alt="" className="size-14" />
        ))}
      </span>
      <div className="min-w-48 flex-1 text-sm">
        <p className="font-semibold">選一位學習夥伴</p>
        <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">夥伴會陪你解題，隨著你的學習成果成長進化。之前完成的作業也會算進經驗值。</p>
      </div>
      <Link href={href} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        選夥伴
      </Link>
    </section>
  );
}
