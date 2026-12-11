"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const retryKey = () => `seb-retry:${location.pathname}`;
const noSubscribe = () => () => undefined;

/**
 * Shown instead of an exam that allows only Safe Exam Browser. Inside SEB the check can fail on a page
 * opened by an in-app link (the URL SEB hashed differs), so the page reloads once before giving up.
 */
export function SebRequired({ inSeb, title, courseId }: { inSeb: boolean; title: string; courseId: string }) {
  const retried = useSyncExternalStore(noSubscribe, () => sessionStorage.getItem(retryKey()) !== null, () => false);
  useEffect(() => {
    if (!inSeb || retried) return;
    sessionStorage.setItem(retryKey(), "1");
    location.reload();
  }, [inSeb, retried]);

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-3 px-6 text-center" data-testid="seb-required">
      <h1 className="text-xl font-semibold">「{title}」只能用 Safe Exam Browser 作答</h1>
      {inSeb ? (
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {retried ? "你的 Safe Exam Browser 設定和這份考試的設定不一樣。請關閉 Safe Exam Browser，改用老師提供的設定檔重新開啟。" : "正在確認 Safe Exam Browser 設定…"}
        </p>
      ) : (
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          這份考試不能用一般瀏覽器作答。請安裝 Safe Exam Browser，再打開老師提供的考試設定檔（.seb）進入考試。
        </p>
      )}
      <Link href={`/courses/${courseId}`} className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        回到課程
      </Link>
    </main>
  );
}
