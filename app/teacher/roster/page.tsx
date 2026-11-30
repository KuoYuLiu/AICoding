import { Suspense } from "react";
import { RosterManager } from "@/components/teacher/roster-manager";
import { TeacherHeader } from "@/components/teacher-header";
import { requireTeacher } from "@/lib/auth/teacher";
import { getJoinCode, listRoster } from "@/lib/roster/repository";

export default function RosterPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-zinc-500" aria-busy="true">載入中…</div>}>
      <Roster />
    </Suspense>
  );
}

async function Roster() {
  const user = await requireTeacher();
  const [entries, joinCode] = await Promise.all([listRoster(), getJoinCode()]);
  const bound = entries.filter((entry) => entry.boundEmail !== null).length;

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} role={user.role} current="roster" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">修課名單</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              匯入學號和姓名，再把課程代碼告訴學生。學生第一次用 Google 登入時，輸入課程代碼、學號和姓名就會綁定。
            </p>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            已綁定 <span data-testid="bound-count" className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{bound}</span> / {entries.length} 位
          </p>
        </div>
        <RosterManager entries={entries} joinCode={joinCode} />
      </main>
    </div>
  );
}
