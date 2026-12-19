import { Suspense } from "react";
import { TeacherHeader } from "@/components/teacher-header";
import { PageLoading } from "@/components/ui/loading-progress";
import { requireAdmin } from "@/lib/auth/teacher";
import { platformLabel, studentCountLabel } from "@/lib/trial-requests/parse";
import { listTrialRequests } from "@/lib/trial-requests/store";

export default function TrialRequestsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <TrialRequests />
    </Suspense>
  );
}

const DATE = new Intl.DateTimeFormat("zh-TW", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Taipei" });

/** School trial requests sent from the AI 問思學院 portal (administrators only). */
async function TrialRequests() {
  const user = await requireAdmin();
  const requests = await listTrialRequests();

  return (
    <div className="flex min-h-screen flex-col">
      <TeacherHeader name={user.name ?? user.email} viewer={user} current="trials" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">試用申請</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            學校從入口網 ai-learning.com.tw 送出的試用申請，最新的在最上面（最多列 200 筆）。只有系統管理者看得到。
          </p>
        </div>
        {requests.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">還沒有試用申請。</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">送出時間</th>
                  <th scope="col" className="px-3 py-2 font-medium">學校／單位</th>
                  <th scope="col" className="px-3 py-2 font-medium">聯絡人</th>
                  <th scope="col" className="px-3 py-2 font-medium">Email</th>
                  <th scope="col" className="px-3 py-2 font-medium">平台</th>
                  <th scope="col" className="px-3 py-2 font-medium">學生人數</th>
                  <th scope="col" className="px-3 py-2 font-medium">課程與需求</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {requests.map((request) => (
                  <tr key={request.id} className="align-top text-zinc-800 dark:text-zinc-200">
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-500">{DATE.format(request.createdAt)}</td>
                    <td className="px-3 py-2">
                      {request.school}
                      {request.department && <div className="text-xs text-zinc-500">{request.department}</div>}
                    </td>
                    <td className="px-3 py-2">
                      {request.contactName}
                      {request.jobTitle && <div className="text-xs text-zinc-500">{request.jobTitle}</div>}
                    </td>
                    <td className="px-3 py-2">
                      <a href={`mailto:${request.email}`} className="text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300">
                        {request.email}
                      </a>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{platformLabel(request.platform)}</td>
                    <td className="whitespace-nowrap px-3 py-2">{studentCountLabel(request.studentCount)}</td>
                    <td className="max-w-xs whitespace-pre-wrap px-3 py-2">{request.message ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
