import { LoadingProgress } from "@/components/ui/loading-progress";

export function WorkspaceSkeleton() {
  return (
    <div className="relative flex h-screen flex-col" aria-busy="true" aria-label="載入解題畫面">
      <div className="h-12 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />
      <div className="grid flex-1 animate-pulse gap-2 p-2 lg:grid-cols-[28fr_44fr_28fr]">
        <div className="rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
        <div className="hidden rounded-lg bg-zinc-200/70 lg:block dark:bg-zinc-800/70" />
        <div className="hidden rounded-lg bg-zinc-200/70 lg:block dark:bg-zinc-800/70" />
      </div>
      <div className="absolute inset-x-0 top-1/3 px-4">
        <div className="mx-auto max-w-sm rounded-xl border border-zinc-200 bg-white/95 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/95">
          <LoadingProgress label="解題畫面載入中" expectedMs={2000} track />
        </div>
      </div>
    </div>
  );
}
