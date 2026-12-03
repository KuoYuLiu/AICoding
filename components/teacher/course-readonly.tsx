import type { TeacherAssignment } from "@/lib/courses/assignments";
import type { MaterialView } from "@/lib/courses/materials";
import { formatAssignmentWindow, formatTaipeiShort } from "@/lib/format/time";
import type { RosterView } from "@/lib/roster/repository";

/** What an assistant sees on a course page: the same information as the teacher, without the controls. */

const card = "rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const STATE_TEXT = { upcoming: "未開始", open: "進行中", closed: "已截止" } as const;

export function ReadOnlyNote() {
  return (
    <p data-testid="readonly-note" className="rounded-lg bg-sky-50 px-4 py-2.5 text-sm text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
      你是這門課的助教：可以查看課程資料、審核與確認成績、匯出成績；修改課程、名單、作業與參考資料，以及公佈成績，由開課老師處理。
    </p>
  );
}

export function AssignmentsReadOnly({ assignments }: { assignments: TeacherAssignment[] }) {
  if (assignments.length === 0) return <p className="text-sm text-zinc-500">這門課還沒有作業。</p>;
  return (
    <ul className="space-y-3">
      {assignments.map((assignment) => (
        <li key={assignment.id} className={`${card} p-4`}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{assignment.title}</p>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{assignment.mode === "EXAM" ? "考試" : "作業"}</span>
            <span className="text-xs text-zinc-500">{STATE_TEXT[assignment.state]}</span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{formatAssignmentWindow(assignment.startsAt, assignment.endsAt)}</p>
          <p className="mt-1 text-sm">{assignment.problems.map((problem) => problem.title).join("、") || "（沒有題目）"}</p>
        </li>
      ))}
    </ul>
  );
}

export function RosterReadOnly({ entries }: { entries: RosterView[] }) {
  if (entries.length === 0) return <p className="text-sm text-zinc-500">還沒有匯入名單。</p>;
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">學號</th>
            <th scope="col" className="px-4 py-2.5 font-medium">姓名</th>
            <th scope="col" className="px-4 py-2.5 font-medium">綁定的 Google 帳號</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td className="px-4 py-2.5 tabular-nums">{entry.studentNumber}</td>
              <td className="px-4 py-2.5">{entry.name}</td>
              <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">{entry.boundEmail ? `${entry.boundEmail}（${formatTaipeiShort(entry.boundAt ?? "")}）` : "尚未綁定"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MaterialsReadOnly({ materials }: { materials: MaterialView[] }) {
  if (materials.length === 0) return <p className="text-sm text-zinc-500">這門課還沒有參考資料。</p>;
  return (
    <ul className="space-y-3">
      {materials.map((material) => (
        <li key={material.id} className={`${card} p-4`}>
          <p className="font-medium">{material.title}</p>
          {material.url && (
            <a href={material.url} target="_blank" rel="noreferrer" className="text-sm break-all text-indigo-700 underline dark:text-indigo-300">
              {material.url}
            </a>
          )}
          {material.content && <p className="mt-1 line-clamp-3 text-sm whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{material.content}</p>}
        </li>
      ))}
    </ul>
  );
}
