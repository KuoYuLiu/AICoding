import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { LEGAL_EFFECTIVE_DATE } from "@/lib/legal/contact";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4 sm:px-6">
          <Brand />
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">生效日期：{LEGAL_EFFECTIVE_DATE}</p>
        <div className="mt-8 space-y-8 text-[15px] leading-7 text-zinc-700 dark:text-zinc-300">{children}</div>
      </main>
      <LegalFooter />
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-6">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

const footerLink =
  "rounded underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";

/** Links to the privacy policy and terms; Google's OAuth consent screen requires both to be public. */
export function LegalLinks() {
  return (
    <nav aria-label="政策" className="flex gap-4">
      <Link href="/privacy" className={footerLink}>
        隱私權政策
      </Link>
      <Link href="/terms" className={footerLink}>
        服務條款
      </Link>
    </nav>
  );
}

function LegalFooter() {
  return (
    <footer className="border-t border-zinc-200 py-6 text-xs text-zinc-500 dark:border-zinc-800">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 sm:px-6">
        <p>© 程式問思・AI 問思學院</p>
        <LegalLinks />
      </div>
    </footer>
  );
}
