"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import type { AccountChange, CourseImportPlan, CourseImportResult, ImportPerson } from "@/lib/courses/import";
import { COURSE_IMPORT_TEMPLATE } from "@/lib/courses/import-template";

const button =
  "rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60";
const primary = `${button} bg-indigo-600 text-white shadow-sm hover:bg-indigo-500`;
const secondary = `${button} border border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800`;
const pill = "rounded-full px-2 py-0.5 text-xs font-medium";

const ROLE_NAMES = { ADMIN: "系統管理者", TEACHER: "教師", TA: "助教", STUDENT: "學生" } as const;

type ErrorState = { text: string; lines?: { line: number; message: string }[] };

async function post(body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const response = await fetch("/api/teacher/courses/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as Record<string, unknown> };
  } catch {
    return { ok: false, data: { error: "連線中斷，請檢查網路後再試一次。" } };
  }
}

/** Excel opens UTF-8 CSV correctly only with a BOM. */
function download(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

function ChangeBadge({ change }: { change: AccountChange }) {
  if (change.kind === "new") return <span className={`${pill} bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200`}>新建{ROLE_NAMES[change.role]}帳號</span>;
  if (change.kind === "raise")
    return (
      <span className={`${pill} bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200`}>
        {ROLE_NAMES[change.from]}→{ROLE_NAMES[change.to]}
      </span>
    );
  return null;
}

function Person({ person }: { person: ImportPerson }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span>{person.name ? `${person.name}（${person.email}）` : person.email}</span>
      <ChangeBadge change={person.change} />
    </span>
  );
}

export function CourseImport() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"preview" | "import" | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [plan, setPlan] = useState<CourseImportPlan | null>(null);
  const [result, setResult] = useState<CourseImportResult | null>(null);

  function edit(value: string) {
    setText(value);
    setPlan(null);
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) edit(await file.text());
    event.target.value = "";
  }

  async function send(action: "preview" | "import") {
    setBusy(action);
    setError(null);
    const { ok, data } = await post({ action, text });
    if (!ok) {
      setPlan(null);
      setError({ text: typeof data.error === "string" ? data.error : "匯入失敗，請稍後再試。", lines: Array.isArray(data.lines) ? (data.lines as ErrorState["lines"]) : undefined });
    } else if (action === "preview") {
      setPlan(data as unknown as CourseImportPlan);
      setResult(null);
    } else {
      setResult(data as unknown as CourseImportResult);
      setPlan(null);
      setText("");
      router.refresh();
    }
    setBusy(null);
  }

  function downloadCodes(created: CourseImportResult) {
    const rows = created.rows.filter((row) => row.status === "create");
    const lines = rows.map((row) => {
      const code = created.created.find((course) => course.line === row.line)?.joinCode ?? "";
      return [row.name, row.term ?? "", row.languageName, row.teacher.email, row.teacher.name ?? "", code].map(csvCell).join(",");
    });
    download("課程代碼.csv", ["課程名稱,學期,程式語言,授課教師Gmail,教師姓名,課程代碼", ...lines].join("\r\n"));
  }

  return (
    <div className="space-y-4" data-testid="course-import">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        每行一門課：<code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">課程名稱,學期,程式語言,授課教師Gmail,教師姓名,助教Gmail,自學模式</code>。
        多位助教用分號隔開（整格加上雙引號）；自學模式填「是」或「否」。還沒有帳號的教師與助教會一併建立帳號，對方用這個 Google 帳號登入就有權限。每門課會自動產生課程代碼，學生可以馬上加入。名稱、學期與授課教師都相同的課已經存在時會略過。
      </p>
      <label htmlFor="course-import-text" className="sr-only">
        課程清單
      </label>
      <textarea
        id="course-import-text"
        value={text}
        onChange={(event) => edit(event.target.value)}
        rows={6}
        placeholder={COURSE_IMPORT_TEMPLATE}
        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={primary} disabled={busy !== null || !text.trim()} onClick={() => void send("preview")}>
          {busy === "preview" ? "檢查中…" : "預覽"}
        </button>
        <label className={`${secondary} cursor-pointer`}>
          選擇 CSV 檔
          <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={(event) => void readFile(event)} />
        </label>
        <button type="button" className={secondary} onClick={() => download("課程匯入範本.csv", COURSE_IMPORT_TEMPLATE.replace(/\n/g, "\r\n"))}>
          下載範本
        </button>
      </div>

      {error && (
        <div role="alert" data-testid="course-import-error" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          <p>{error.text}</p>
          {error.lines && (
            <ul className="mt-1 list-disc pl-5">
              {error.lines.map((line) => (
                <li key={line.line}>{line.line > 0 ? `第 ${line.line} 行：${line.message}` : line.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {plan && (
        <div className="space-y-3" data-testid="course-import-preview">
          <p className="text-sm">
            將建立 <strong>{plan.courses}</strong> 門課
            {plan.skipped > 0 && `，略過 ${plan.skipped} 門已存在的課`}
            {plan.newAccounts > 0 && `，新建 ${plan.newAccounts} 個帳號`}
            {plan.raisedAccounts > 0 && `，${plan.raisedAccounts} 個帳號會提高角色`}。
          </p>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">行</th>
                  <th scope="col" className="px-3 py-2 font-medium">課程</th>
                  <th scope="col" className="px-3 py-2 font-medium">授課教師</th>
                  <th scope="col" className="px-3 py-2 font-medium">助教</th>
                  <th scope="col" className="px-3 py-2 font-medium">結果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {plan.rows.map((row) => (
                  <tr key={row.line} data-testid="course-import-row" className={row.status === "exists" ? "text-zinc-400" : undefined}>
                    <td className="px-3 py-2 tabular-nums">{row.line}</td>
                    <td className="px-3 py-2">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-zinc-500">{[row.term, row.languageName, row.selfStudy ? "自學模式" : null].filter(Boolean).join(" · ")}</p>
                    </td>
                    <td className="px-3 py-2">
                      <Person person={row.teacher} />
                    </td>
                    <td className="px-3 py-2">
                      {row.assistants.length === 0 ? (
                        "—"
                      ) : (
                        <ul className="space-y-0.5">
                          {row.assistants.map((assistant) => (
                            <li key={assistant.email}>
                              <Person person={assistant} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {row.status === "create" ? (
                        <span className={`${pill} bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300`}>建立</span>
                      ) : (
                        <span className={`${pill} bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400`}>已存在，略過</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {plan.raisedAccounts > 0 && <p className="text-xs text-rose-700 dark:text-rose-300">標示「學生→教師」等的帳號會提高角色。角色只會提高，不會降低。</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={busy !== null || plan.courses === 0} onClick={() => void send("import")}>
              {busy === "import" ? "建立中…" : `確認建立 ${plan.courses} 門課`}
            </button>
            <button type="button" className={secondary} disabled={busy !== null} onClick={() => setPlan(null)}>
              取消
            </button>
          </div>
        </div>
      )}

      {result && (
        <div role="status" data-testid="course-import-result" className="space-y-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200">
          <p>
            已建立 {result.created.length} 門課{result.skipped > 0 && `，略過 ${result.skipped} 門已存在的課`}
            {result.newAccounts > 0 && `，新建 ${result.newAccounts} 個帳號`}。
          </p>
          <ul className="list-disc pl-5">
            {result.created.map((course) => (
              <li key={course.id}>
                <Link href={`/teacher/courses/${course.id}`} className="underline underline-offset-2">
                  {course.name}
                </Link>
                ：課程代碼 <code className="font-mono">{course.joinCode}</code>
              </li>
            ))}
          </ul>
          {result.created.length > 0 && (
            <button type="button" className={secondary} onClick={() => downloadCodes(result)}>
              下載課程代碼清單
            </button>
          )}
        </div>
      )}
    </div>
  );
}
