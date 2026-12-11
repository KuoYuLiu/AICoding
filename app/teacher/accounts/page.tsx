import { Suspense } from "react";
import { AccountsManager } from "@/components/teacher/accounts-manager";
import { TeacherHeader } from "@/components/teacher-header";
import { listAccounts } from "@/lib/accounts/repository";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { requireAdmin } from "@/lib/auth/teacher";
import { switchViewAs } from "@/lib/auth/view-as-action";
import { VIEW_AS_ROLES } from "@/lib/auth/view-as";
import { PageLoading } from "@/components/ui/loading-progress";

export default function AccountsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Accounts />
    </Suspense>
  );
}

/** What each role can do; the pages and APIs enforce the same rules (lib/auth, lib/courses/access.ts). */
const MATRIX: { feature: string; admin: string; teacher: string; ta: string }[] = [
  { feature: "帳號管理（匯入、變更角色）", admin: "✓", teacher: "—", ta: "—" },
  { feature: "切換視角檢查各角色", admin: "✓", teacher: "—", ta: "—" },
  { feature: "看得到的課程", admin: "所有老師的課", teacher: "自己開的課、被加為助教的課", ta: "被加為助教的課" },
  { feature: "開課、課程設定與 AI prompt", admin: "✓", teacher: "✓", ta: "—" },
  { feature: "名單、作業、參考資料", admin: "✓", teacher: "✓ 自己的課", ta: "只能查看" },
  { feature: "指派助教", admin: "✓", teacher: "✓ 自己的課", ta: "—" },
  { feature: "審核、修改與確認成績", admin: "✓", teacher: "✓", ta: "✓ 被指派的課" },
  { feature: "公佈成績、解鎖考試", admin: "✓", teacher: "✓", ta: "—" },
  { feature: "匯出成績 CSV", admin: "✓", teacher: "✓", ta: "✓ 被指派的課" },
  { feature: "題庫出題、用量與一致率", admin: "✓", teacher: "✓", ta: "—" },
];

async function Accounts() {
  const user = await requireAdmin();
  const accounts = await listAccounts();

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="accounts" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">帳號管理</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">管理可以使用教師功能的 Google 帳號。學生不用建立帳號，用課程代碼自己加入課程。</p>
        </div>

        <AccountsManager accounts={accounts} selfId={user.id} />

        <section aria-labelledby="role-matrix" className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 id="role-matrix" className="text-sm font-semibold">各角色可以做的事</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            用下面的按鈕（或頁首的「視角」）切換成其他角色，網站會照那個角色的權限顯示與執行；畫面上方會有提示，按「回到系統管理者」就恢復。以助教視角看自己開的課，就是助教看到的樣子。
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm" data-testid="role-matrix">
              <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">功能</th>
                  <th scope="col" className="px-4 py-2 font-medium">{ROLE_LABELS.ADMIN}</th>
                  <th scope="col" className="px-4 py-2 font-medium">{ROLE_LABELS.TEACHER}</th>
                  <th scope="col" className="px-4 py-2 font-medium">{ROLE_LABELS.TA}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {MATRIX.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="py-2 pr-4 font-normal">{row.feature}</th>
                    <td className="px-4 py-2">{row.admin}</td>
                    <td className="px-4 py-2">{row.teacher}</td>
                    <td className="px-4 py-2">{row.ta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {VIEW_AS_ROLES.map((role) => (
              <form key={role} action={switchViewAs}>
                <input type="hidden" name="role" value={role} />
                <button
                  type="submit"
                  className="rounded-lg border border-violet-300 px-3.5 py-2 text-sm font-medium text-violet-800 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:border-violet-500/40 dark:text-violet-200 dark:hover:bg-violet-500/10"
                >
                  以{ROLE_LABELS[role]}視角檢視
                </button>
              </form>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
