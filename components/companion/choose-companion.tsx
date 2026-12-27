"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { COMPANION_NAME_CHARS, companionImage, SPECIES, SPECIES_LIST, STAGE_NAMES, toStage, type CompanionStage, type SpeciesId } from "@/lib/companion/species";
import { CompanionView } from "./companion-view";

const LOOK_STAGES: CompanionStage[] = [1, 2, 3, 4];

/** The student picks and names the companion for one course. `nextHref`: where to go afterwards. */
export function ChooseCompanion({ courseId, nextHref, laterHref, hasExams }: { courseId: string; nextHref: string; laterHref: string; hasExams: boolean }) {
  const router = useRouter();
  const [species, setSpecies] = useState<SpeciesId>("forge-bear");
  const [stage, setStage] = useState<CompanionStage>(1);
  const [typedName, setTypedName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = SPECIES[species];
  const name = typedName ?? chosen.name;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/courses/${courseId}/companion`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ species, name }) });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "儲存失敗，請稍後再試。");
        setBusy(false);
        return;
      }
      router.push(nextHref);
      router.refresh();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section aria-label="預覽" className="self-start rounded-2xl border border-zinc-200 bg-linear-to-b from-indigo-50 to-white p-4 shadow-sm dark:border-zinc-800 dark:from-indigo-500/15 dark:to-zinc-900">
        <CompanionView species={species} stage={stage} label={`${chosen.name}，${STAGE_NAMES[stage]}`} rotatable className="mx-auto aspect-square w-full max-w-80 lg:max-w-none" />
        <div role="group" aria-label="看各階段的樣子" className="mt-3 flex flex-wrap justify-center gap-1.5">
          {LOOK_STAGES.filter((item) => item < 4 || hasExams).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={stage === item}
              onClick={() => setStage(toStage(item))}
              className={`rounded-full px-3 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
                stage === item ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {STAGE_NAMES[item]}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-6">
        <fieldset>
          <legend className="text-sm font-semibold">選一位夥伴</legend>
          <div className="mt-3 space-y-3">
            {SPECIES_LIST.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-4 rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-indigo-300 has-checked:border-indigo-500 has-checked:ring-2 has-checked:ring-indigo-500/30 has-focus-visible:ring-2 has-focus-visible:ring-indigo-500/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/50"
              >
                <input type="radio" name="species" value={item.id} checked={species === item.id} onChange={() => setSpecies(item.id)} className="sr-only" />
                {/* eslint-disable-next-line @next/next/no-img-element -- small local picture */}
                <img src={companionImage(item.id, 1)} alt="" className="size-16 shrink-0" />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-xs text-indigo-700 dark:text-indigo-300">{item.trait}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">{item.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm font-semibold">
          幫夥伴取名字
          <input
            value={name}
            onChange={(event) => setTypedName(event.target.value)}
            maxLength={COMPANION_NAME_CHARS}
            required
            autoComplete="off"
            className="mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-normal shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <span className="mt-1 block text-xs font-normal text-zinc-500">最多 {COMPANION_NAME_CHARS} 個字，之後可以改。</span>
        </label>

        <p className="text-sm text-zinc-600 dark:text-zinc-400">夥伴只是 AI 助理的外觀，三位的引導方式都一樣，也不影響成績。一門課選一位，選定後不能更換。</p>
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
          >
            {busy ? "儲存中…" : `選${chosen.name}當夥伴`}
          </button>
          <Link href={laterHref} className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:text-zinc-400 dark:hover:text-zinc-100">
            稍後再選
          </Link>
        </div>
      </div>
    </form>
  );
}
