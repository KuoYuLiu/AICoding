import Link from "next/link";
import { CodingMark } from "@/components/askwise-marks";

/** The 程式問思 lockup: the mark, a small green "AI" tag and the name, with CodeWise underneath. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md text-[#23345C] dark:text-[#FFF6EC]">
      <CodingMark size={30} label={compact ? "程式問思" : undefined} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="flex items-center gap-1.5">
            <span className="rounded-[4px] bg-[#14865F] px-1 py-0.5 text-[10px] font-black leading-none text-white">AI</span>
            <span className="text-[16px] font-black tracking-wide text-zinc-900 dark:text-zinc-50">程式問思</span>
          </span>
          <span className="mt-0.5 pl-0.5 text-[9px] font-extrabold tracking-[0.3em] text-zinc-500 dark:text-zinc-400">CodeWise</span>
        </span>
      )}
    </Link>
  );
}
