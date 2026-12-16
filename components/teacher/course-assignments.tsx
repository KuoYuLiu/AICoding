"use client";

import { AUTO_PUBLISH_DEFAULTS } from "@/lib/grading/auto-publish-rules";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { DifficultyStars } from "@/components/difficulty-stars";
import { ProblemPreviewDialog, type PreviewTarget } from "@/components/teacher/problem-preview-dialog";
import { getConceptCatalog, getConceptUnits } from "@/lib/concepts/catalog";
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from "@/lib/problems/difficulty";
import type { ApplyChoice, BankChoice, TeacherAssignment } from "@/lib/courses/assignments";
import { formatAssignmentWindow } from "@/lib/format/time";
import { LoadingProgress } from "@/components/ui/loading-progress";
import { fetchJsonWithProgress } from "@/lib/progress/fetch";
import { expectedMsForItems } from "@/lib/progress/progress";
import { ASSISTANT_COST_PER_ATTEMPT_USD, ASSISTANT_MODEL_CHOICES, type AssistantModelChoice } from "@/lib/ai/models";
import { effectiveReferences, ReferencePicker, splitReferences, type ReferenceChoice } from "@/components/teacher/reference-picker";

/** About how many problems a language has in the bank, for the loading estimate before the size is known. */
const BANK_SIZE_GUESS = 500;

type Mode = TeacherAssignment["mode"];

interface Draft {
  title: string;
  mode: Mode;
  startsAt: string;
  endsAt: string;
  leaveGuard: boolean;
  leaveLimit: string;
  testWeight: string;
  codeHints: boolean;
  selfStudy: boolean;
  assistantModel: AssistantModelChoice;
  autoPublish: boolean;
  autoPublishHigh: string;
  autoPublishLow: string;
  sebOnly: boolean;
  sebConfigKey: string;
  problemIds: string[];
  /** Other classes that get a synced copy. */
  applyTo: string[];
  /** Saved references of the assignment being edited; null for a new one (start from the problems). */
  references: string[] | null;
}

const EMPTY: Omit<Draft, "assistantModel" | "selfStudy"> = { title: "", mode: "HOMEWORK", startsAt: "", endsAt: "", leaveGuard: false, leaveLimit: "3", testWeight: "30", codeHints: true, autoPublish: false, autoPublishHigh: String(AUTO_PUBLISH_DEFAULTS.high), autoPublishLow: String(AUTO_PUBLISH_DEFAULTS.low), sebOnly: false, sebConfigKey: "", problemIds: [], applyTo: [], references: null };

const field =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-950";
const card = "rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const primary =
  "rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60";
const secondary =
  "rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800";

const MODE_LABELS: Record<Mode, string> = { HOMEWORK: "作業", EXAM: "考試" };
const STATE_LABELS: Record<TeacherAssignment["state"], { text: string; className: string }> = {
  upcoming: { text: "尚未開始", className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" },
  open: { text: "進行中", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" },
  closed: { text: "已截止", className: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300" },
};

/** "2026-12-10T10:00" in the browser's time zone, for a datetime-local input. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** The teacher groups problems of the bank into homework or exams, each with a start and an end time. */
export function CourseAssignments({
  courseId,
  languageId,
  assignments,
  referenceChoices = [],
  defaultAssistantModel = "haiku",
  defaultSelfStudy = false,
}: {
  courseId: string;
  languageId: string;
  assignments: TeacherAssignment[];
  /** The platform's assistant model, preselected for a new assignment and for ones saved before the choice existed. */
  defaultAssistantModel?: AssistantModelChoice;
  /** The course's default for self-study, preselected for a new homework assignment. */
  defaultSelfStudy?: boolean;
  /** The language's built-in reference materials; empty when it has none yet. */
  referenceChoices?: ReferenceChoice[];
}) {
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // The bank is read when the form opens, not with the page: a language can have hundreds of problems.
  const [bank, setBank] = useState<BankChoice[] | null>(null);
  const [applyChoices, setApplyChoices] = useState<ApplyChoice[]>([]);
  const [bankError, setBankError] = useState(false);
  const [bankProgress, setBankProgress] = useState<number | null>(null);
  const [bankTry, setBankTry] = useState(0);
  const needBank = editing !== null && bank === null;
  const [preview, setPreview] = useState<PreviewTarget | null>(null);

  useEffect(() => {
    if (!needBank) return;
    let cancelled = false;
    // A language's bank is a few hundred problems; the bar follows the bytes once the server says the size.
    fetchJsonWithProgress<{ bank: BankChoice[]; applyChoices?: ApplyChoice[] }>(`/api/teacher/courses/${courseId}/assignments`, {
      expectedMs: expectedMsForItems(BANK_SIZE_GUESS),
      onProgress: (fraction) => {
        if (!cancelled) setBankProgress(fraction);
      },
    })
      .then((data) => {
        if (cancelled) return;
        setApplyChoices(data.applyChoices ?? []);
        setBank(data.bank);
      })
      .catch(() => {
        if (!cancelled) setBankError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [needBank, courseId, bankTry]);

  function startEdit(assignment: TeacherAssignment) {
    setNotice(null);
    setEditing({
      id: assignment.id,
      draft: {
        title: assignment.title,
        mode: assignment.mode,
        startsAt: toLocalInput(assignment.startsAt),
        endsAt: toLocalInput(assignment.endsAt),
        leaveGuard: assignment.leaveGuard,
        leaveLimit: String(assignment.leaveLimit),
        testWeight: String(assignment.testWeight),
        codeHints: assignment.codeHints,
        selfStudy: assignment.selfStudy,
        assistantModel: assignment.assistantModel ?? defaultAssistantModel,
        autoPublish: assignment.autoPublish,
        autoPublishHigh: String(assignment.autoPublishHigh),
        autoPublishLow: String(assignment.autoPublishLow),
        sebOnly: assignment.sebOnly,
        sebConfigKey: assignment.sebConfigKey ?? "",
        problemIds: assignment.problems.map((problem) => problem.id),
        applyTo: assignment.appliedTo.map((target) => target.courseId),
        references: assignment.referenceConcepts,
      },
    });
  }

  return (
    <div className="space-y-4">
      <section aria-labelledby="course-assignments" className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="course-assignments" className="text-sm font-semibold">作業</h2>
            <p className="mt-1 text-xs text-zinc-500">從題庫挑題目組成作業或考試，設定開始與截止時間。開始前學生看不到題目；截止時仍在作答的學生會自動送出。</p>
            <p className="mt-1 text-xs text-zinc-500">考試要全螢幕作答，切換分頁、視窗或離開全螢幕都會記一次；達到容忍次數，該題 0 分並鎖定。</p>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setEditing({ id: null, draft: { ...EMPTY, assistantModel: defaultAssistantModel, selfStudy: defaultSelfStudy } });
              }}
              className={primary}
            >
              ＋ 建立作業
            </button>
          )}
        </div>
        {notice && (
          <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">
            {notice}
          </p>
        )}
      </section>

      {editing && bank === null && (
        <section className={card} aria-busy={!bankError}>
          {bankError ? (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
              題庫載入失敗。
              <button type="button" onClick={() => {
                  setBankError(false);
                  setBankProgress(null);
                  setBankTry((value) => value + 1);
                }} className={secondary}>
                再試一次
              </button>
              <button type="button" onClick={() => setEditing(null)} className={secondary}>
                取消
              </button>
            </p>
          ) : (
            <LoadingProgress label="載入題庫中" fraction={bankProgress} expectedMs={expectedMsForItems(BANK_SIZE_GUESS)} className="!mx-0" />
          )}
        </section>
      )}

      {editing && bank !== null && (
        <AssignmentForm
          key={editing.id ?? "new"}
          courseId={courseId}
          assignmentId={editing.id}
          initial={editing.draft}
          languageId={languageId}
          bank={bank}
          applyChoices={applyChoices}
          assignments={assignments}
          referenceChoices={referenceChoices}
          onPreview={setPreview}
          onDone={(text) => {
            setEditing(null);
            // Which assignment holds each problem may have changed; read the bank again next time.
            setBank(null);
            setBankProgress(null);
            if (text) setNotice(text);
          }}
        />
      )}

      {assignments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">還沒有作業。按「建立作業」從題庫挑題目。</p>
      ) : (
        <ul className="space-y-3">
          {assignments.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              courseId={courseId}
              assignment={assignment}
              disabled={editing !== null}
              referenceTitles={referenceChoices}
              onEdit={() => startEdit(assignment)}
              onDeleted={() => setNotice(`已刪除「${assignment.title}」。`)}
              onPreview={setPreview}
            />
          ))}
        </ul>
      )}

      <ProblemPreviewDialog target={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function AssignmentCard({
  courseId,
  assignment,
  disabled,
  onEdit,
  onDeleted,
  onPreview,
  referenceTitles,
}: {
  courseId: string;
  assignment: TeacherAssignment;
  disabled: boolean;
  referenceTitles: ReferenceChoice[];
  onEdit: () => void;
  onPreview: (target: PreviewTarget) => void;
  onDeleted: () => void;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const state = STATE_LABELS[assignment.state];

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/teacher/courses/${courseId}/assignments/${assignment.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(assignment.source ? "移除失敗，請稍後再試。" : "刪除失敗，請稍後再試。");
        return;
      }
      onDeleted();
      router.refresh();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li data-testid="assignment-card" className={card} aria-labelledby={`assignment-${assignment.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`assignment-${assignment.id}`} className="font-semibold">
              {assignment.title}
            </h3>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${assignment.mode === "EXAM" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"}`}>
              {MODE_LABELS[assignment.mode]}
            </span>
            <span data-testid="assignment-state" className={`rounded-full px-2 py-0.5 text-xs font-medium ${state.className}`}>
              {state.text}
            </span>
          </div>
          {assignment.source && (
            <p data-testid="assignment-source" className="mt-1 text-sm text-sky-800 dark:text-sky-300">
              由「{assignment.source.courseName}」（{assignment.source.ownerName}）套用：內容與時間跟著原作業，本班不能編輯。
            </p>
          )}
          {assignment.appliedTo.length > 0 && (
            <p data-testid="assignment-applied" className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              已套用到：{assignment.appliedTo.map((target) => target.courseName).join("、")}
            </p>
          )}
          <p data-testid="assignment-window" className="mt-1 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
            {formatAssignmentWindow(assignment.startsAt, assignment.endsAt)}
          </p>
          <p data-testid="assignment-hints" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            語法提示：{assignment.codeHints ? "開" : "關"}
          </p>
          {assignment.mode === "HOMEWORK" && assignment.selfStudy && (
            <p data-testid="assignment-self-study" className="mt-0.5 text-sm text-sky-800 dark:text-sky-300">
              自學模式：開（AI 助理會講解觀念、出複習題）
            </p>
          )}
          {assignment.autoPublish && (
            <p data-testid="assignment-auto-publish" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              直接套用 AI 評分（{assignment.autoPublishHigh} 分以上、{assignment.autoPublishLow} 分以下或有疑慮的留給老師審核）
            </p>
          )}
          {assignment.assistantModel && (
            <p data-testid="assignment-model" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              AI 助理：{ASSISTANT_MODEL_CHOICES[assignment.assistantModel].name}
            </p>
          )}
          {referenceTitles.length > 0 && (
            <p data-testid="assignment-references" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              參考教材：
              {assignment.referenceConcepts.length === 0
                ? "無"
                : referenceTitles
                    .filter((choice) => assignment.referenceConcepts.includes(choice.id))
                    .map((choice) => choice.title)
                    .join("、")}
            </p>
          )}
          {assignment.mode === "EXAM" && (
            <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              容忍違規 {assignment.leaveLimit} 次 · 測資 {assignment.testWeight}% · 思路 {100 - assignment.testWeight}%
            </p>
          )}
          {assignment.mode === "EXAM" && assignment.sebOnly && (
            <p data-testid="assignment-seb" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              只能用 Safe Exam Browser 作答{assignment.sebConfigKey ? "（驗證 Config Key）" : "（只檢查瀏覽器名稱）"}
            </p>
          )}
          {assignment.mode === "HOMEWORK" && assignment.leaveGuard && (
            <p data-testid="assignment-guard" className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              限制離開作答畫面：容忍違規 {assignment.leaveLimit} 次
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {confirming ? (
            <>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {assignment.source
                  ? "只從本班移除，學生的作答與成績會保留。"
                  : assignment.appliedTo.length > 0
                    ? `套用的 ${assignment.appliedTo.length} 個班級也會一起移除；學生的作答與成績會保留。`
                    : "學生的作答與成績會保留。"}
              </span>
              <button type="button" onClick={remove} disabled={busy} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-60">
                {busy ? "移除中…" : assignment.source ? "確定移出本班" : "確定刪除"}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={secondary}>
                取消
              </button>
            </>
          ) : (
            <>
              {!assignment.source && (
                <button type="button" onClick={onEdit} disabled={disabled} className={`${secondary} disabled:opacity-50`} aria-label={`編輯「${assignment.title}」`}>
                  編輯
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={disabled}
                className="rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                aria-label={assignment.source ? `把「${assignment.title}」移出本班` : `刪除「${assignment.title}」`}
              >
                {assignment.source ? "移出本班" : "刪除"}
              </button>
            </>
          )}
        </div>
      </div>
      <ol className="mt-3 divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
        {assignment.problems.map((problem, index) => (
          <li key={problem.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span>
              <span className="mr-2 text-zinc-400 tabular-nums">{index + 1}.</span>
              {problem.title}
            </span>
            <button
              type="button"
              onClick={() => onPreview({ slug: problem.slug, title: problem.title })}
              className="rounded-md px-2.5 py-1 text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
              aria-label={`預覽「${problem.title}」`}
            >
              預覽
            </button>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </li>
  );
}

function AssignmentForm({
  courseId,
  assignmentId,
  initial,
  languageId,
  bank,
  applyChoices,
  assignments,
  referenceChoices,
  onDone,
  onPreview,
}: {
  courseId: string;
  assignmentId: string | null;
  initial: Draft;
  languageId: string;
  bank: BankChoice[];
  applyChoices: ApplyChoice[];
  assignments: TeacherAssignment[];
  referenceChoices: ReferenceChoice[];
  onDone: (notice: string | null) => void;
  onPreview: (target: PreviewTarget) => void;
}) {
  const router = useRouter();
  const ids = useId();
  const [draft, setDraft] = useState<Draft>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const titleOf = (id: string | null) => assignments.find((assignment) => assignment.id === id)?.title;
  // Narrows the list while picking; problems already picked stay picked when hidden.
  const [conceptFilter, setConceptFilter] = useState<string[]>([]);
  const usedConcepts = new Set(bank.flatMap((problem) => problem.concepts.map((concept) => concept.id)));
  const units = getConceptUnits(languageId).filter((unit) => unit.concepts.some((concept) => usedConcepts.has(concept.id)));
  const [unitFilter, setUnitFilter] = useState("");
  const unitOf = new Map(getConceptCatalog(languageId).map((concept) => [concept.id, concept.unit as string]));
  const conceptChoices = getConceptCatalog(languageId).filter((concept) => usedConcepts.has(concept.id) && (unitFilter === "" || concept.unit === unitFilter));
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const visible = bank.filter(
    (problem) =>
      // A unit keeps problems whose main knowledge point is in it.
      (unitFilter === "" || unitOf.get(problem.primaryConceptId ?? "") === unitFilter) &&
      conceptFilter.every((id) => problem.concepts.some((concept) => concept.id === id)) &&
      (difficultyFilter === "" || (difficultyFilter === "unset" ? problem.difficulty === null : problem.difficulty === Number(difficultyFilter))),
  );
  const narrowed = unitFilter !== "" || conceptFilter.length > 0 || difficultyFilter !== "";

  // References follow the picked problems (none for an exam); the teacher's changes are kept on top.
  const conceptsOf = new Map(bank.map((problem) => [problem.id, problem.concepts.map((concept) => concept.id)]));
  const autoReferences = (mode: Mode, problemIds: string[]) =>
    mode === "EXAM" ? [] : effectiveReferences(referenceChoices, problemIds.flatMap((id) => conceptsOf.get(id) ?? []), [], []);
  const [referenceEdits, setReferenceEdits] = useState(() =>
    initial.references === null ? { added: [], removed: [] } : splitReferences(autoReferences(initial.mode, initial.problemIds), initial.references),
  );
  const autoRefs = autoReferences(draft.mode, draft.problemIds);

  function toggle(problemId: string) {
    set("problemIds", draft.problemIds.includes(problemId) ? draft.problemIds.filter((id) => id !== problemId) : [...draft.problemIds, problemId]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.problemIds.length === 0) {
      setError("請至少選一題。");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(assignmentId ? `/api/teacher/courses/${courseId}/assignments/${assignmentId}` : `/api/teacher/courses/${courseId}/assignments`, {
        method: assignmentId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          mode: draft.mode,
          startsAt: draft.startsAt ? new Date(draft.startsAt).toISOString() : null,
          endsAt: draft.endsAt ? new Date(draft.endsAt).toISOString() : null,
          leaveGuard: draft.mode === "EXAM" || draft.leaveGuard,
          leaveLimit: Number(draft.leaveLimit),
          testWeight: Number(draft.testWeight),
          codeHints: draft.codeHints,
          selfStudy: draft.mode === "HOMEWORK" && draft.selfStudy,
          assistantModel: draft.assistantModel,
          autoPublish: draft.autoPublish,
          autoPublishHigh: Number(draft.autoPublishHigh),
          autoPublishLow: Number(draft.autoPublishLow),
          sebOnly: draft.mode === "EXAM" && draft.sebOnly,
          sebConfigKey: draft.mode === "EXAM" && draft.sebOnly ? draft.sebConfigKey : "",
          problemIds: draft.problemIds,
          applyTo: draft.applyTo,
          referenceConcepts: referenceChoices.length > 0 ? effectiveReferences(referenceChoices, autoRefs, referenceEdits.added, referenceEdits.removed) : null,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "儲存失敗，請稍後再試。");
        return;
      }
      const applied = draft.applyTo.length > 0 ? `，並套用到 ${draft.applyTo.length} 個班級` : "";
      onDone(assignmentId ? `已更新「${draft.title.trim()}」${applied}。` : `已建立「${draft.title.trim()}」，共 ${draft.problemIds.length} 題${applied}。`);
      router.refresh();
    } catch {
      setError("連線中斷，請檢查網路後再試一次。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} aria-labelledby={`${ids}-heading`} className={`${card} space-y-5`} aria-busy={busy}>
      <h2 id={`${ids}-heading`} className="text-sm font-semibold">
        {assignmentId ? "編輯作業" : "建立作業"}
      </h2>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="text-sm">
          作業名稱
          <input value={draft.title} onChange={(event) => set("title", event.target.value)} maxLength={80} required className={field} placeholder="例如：第 3 週 迴圈練習" />
        </label>
        <label className="text-sm sm:w-36">
          類型
          <select
            value={draft.mode}
            onChange={(event) => {
              const mode = event.target.value as Mode;
              // Exams start without suggestions, homework with them; the teacher can still change it.
              setDraft((current) => ({ ...current, mode, codeHints: mode !== "EXAM" }));
            }}
            className={field}
          >
            <option value="HOMEWORK">作業</option>
            <option value="EXAM">考試</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          開始時間
          <input type="datetime-local" value={draft.startsAt} onChange={(event) => set("startsAt", event.target.value)} className={field} />
          <span className="mt-1 block text-xs text-zinc-500">留空表示建立後立刻開放。</span>
        </label>
        <label className="text-sm">
          截止時間
          <input type="datetime-local" value={draft.endsAt} onChange={(event) => set("endsAt", event.target.value)} className={field} />
          <span className="mt-1 block text-xs text-zinc-500">時間到會自動送出仍在作答的學生；留空表示不截止。</span>
        </label>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={draft.codeHints} onChange={(event) => set("codeHints", event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" />
        <span>
          編輯器語法提示
          <span className="block text-xs text-zinc-500">學生打字時列出關鍵字、常用函式和自己用過的名稱，按 Tab 套用。考試預設關閉。</span>
        </span>
      </label>
      {draft.mode === "HOMEWORK" && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" data-testid="assignment-self-study-toggle" checked={draft.selfStudy} onChange={(event) => set("selfStudy", event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" />
          <span>
            自學模式
            <span className="block text-xs text-zinc-500">
              AI 助理除了提問引導，也會教：先整理解題重點並確認學生會了，學生不會的觀念直接講解並示範與題目無關的範例（6 行以內）；講解後仍卡住，自動出一題較簡單的複習題（每題最多 2 題，題庫沒有合適的由 AI 出題並驗證測資，標「AI 出題・待審」）。複習的表現算進原題的「語法理解」與「學習反饋」。關閉時助理只用提問引導。考試不套用。
            </span>
          </span>
        </label>
      )}
      <AssistantModelField value={draft.assistantModel} onChange={(value) => set("assistantModel", value)} />
      <div data-testid="auto-publish-box" className="space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.autoPublish}
            onChange={(event) => set("autoPublish", event.target.checked)}
            data-testid="auto-publish"
            className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          />
          <span>
            直接套用 AI 評分
            <span className="block text-xs text-zinc-500">
              AI 評完直接公佈給學生，不用逐份確認。下列情況仍留在「AI 已評」等你審核：分數達高分門檻以上或低分門檻以下、AI 評分信心低或提出提醒、疑似貼上、離開畫面或防弊紀錄、解題過程幾乎沒和助理對話、沒通過全部測資、自學複習題沒完成。公佈後成績就不能再改。
            </span>
          </span>
        </label>
        {draft.autoPublish && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              高分門檻（含）
              <input type="number" min={0} max={100} value={draft.autoPublishHigh} onChange={(event) => set("autoPublishHigh", event.target.value)} required className={field} />
              <span className="mt-1 block text-xs text-zinc-500">總分在這個分數以上留給你審核。</span>
            </label>
            <label className="text-sm">
              低分門檻（含）
              <input type="number" min={0} max={100} value={draft.autoPublishLow} onChange={(event) => set("autoPublishLow", event.target.value)} required className={field} />
              <span className="mt-1 block text-xs text-zinc-500">總分在這個分數以下留給你審核。</span>
            </label>
          </div>
        )}
      </div>
      {draft.mode === "HOMEWORK" && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={draft.leaveGuard} onChange={(event) => set("leaveGuard", event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" />
          <span>
            限制離開作答畫面
            <span className="block text-xs text-zinc-500">和考試一樣全螢幕作答：切換分頁或視窗、被其他視窗蓋住、離開全螢幕、疑似貼上都算違規一次，達到次數本題以 0 分鎖定（老師可解鎖）。</span>
          </span>
        </label>
      )}
      {draft.mode === "HOMEWORK" && draft.leaveGuard && (
        <label className="block text-sm sm:w-1/2">
          可違規次數
          <input type="number" min={1} max={20} value={draft.leaveLimit} onChange={(event) => set("leaveLimit", event.target.value)} required className={field} />
          <span className="mt-1 block text-xs text-zinc-500">設 1 表示第一次違規就以 0 分鎖定。</span>
        </label>
      )}
      {draft.mode === "EXAM" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            可違規次數
            <input type="number" min={1} max={20} value={draft.leaveLimit} onChange={(event) => set("leaveLimit", event.target.value)} required className={field} />
            <span className="mt-1 block text-xs text-zinc-500">切換視窗、被蓋住、離開全螢幕、疑似貼上各算一次；設 1 表示第一次就以 0 分鎖定。</span>
          </label>
          <label className="text-sm">
            測資占幾分（%）
            <input type="number" min={0} max={100} value={draft.testWeight} onChange={(event) => set("testWeight", event.target.value)} required className={field} />
            <span className="mt-1 block text-xs text-zinc-500">思路尺規占 {100 - (Number(draft.testWeight) || 0)}%。</span>
          </label>
        </div>
      )}
      {draft.mode === "EXAM" && (
        <div className="space-y-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={draft.sebOnly} onChange={(event) => set("sebOnly", event.target.checked)} data-testid="seb-only" className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" />
            <span>
              只能用 Safe Exam Browser 作答
              <span className="block text-xs text-zinc-500">學生要在電腦安裝 Safe Exam Browser（免費，Windows／macOS），打開老師提供的考試設定檔進入；一般瀏覽器只會看到「只能用 Safe Exam Browser 作答」。考試前請自己先完整試一次。</span>
            </span>
          </label>
          {draft.sebOnly && (
            <>
              <label className="block text-sm">
                Config Key（建議填）
                <input
                  value={draft.sebConfigKey}
                  onChange={(event) => set("sebConfigKey", event.target.value)}
                  placeholder="64 個英數字，在 SEB 設定工具的 Exam 頁籤複製"
                  spellCheck={false}
                  autoComplete="off"
                  className={`${field} font-mono`}
                />
                <span className="mt-1 block text-xs text-zinc-500">填了才能確認學生用的是你這份設定；留空只檢查瀏覽器名稱，懂技術的學生可以偽裝。</span>
              </label>
              <details className="text-xs text-zinc-600 dark:text-zinc-400">
                <summary className="cursor-pointer font-medium text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-300">怎麼設定 Safe Exam Browser</summary>
                <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed">
                  <li>到 safeexambrowser.org 下載安裝 Safe Exam Browser，打開 SEB Config Tool（設定工具）。</li>
                  <li>General 頁籤的 Start URL 填這門課的學生課程頁：網站網址後面加上 <code className="font-mono">/courses/{courseId}</code>，學生登入後點考試題目作答。</li>
                  <li>Exam 頁籤勾選「Use Browser Exam Key and Configuration Key (send in HTTP header)」，複製下方顯示的 Configuration Key 貼到上面欄位。</li>
                  <li>存成 .seb 設定檔（Use for: starting an exam）發給學生，學生雙擊開啟就會進入考試。之後改了任何設定，Config Key 會變，要重新複製。</li>
                  <li>學生要在 SEB 裡用 Google 登入；請先自己試一次，若 Google 擋登入，在 Network 頁籤或 Browser 頁籤調整（例如允許彈出視窗）後再試。</li>
                </ol>
              </details>
            </>
          )}
        </div>
      )}

      <ApplyToField choices={applyChoices} value={draft.applyTo} onChange={(value) => set("applyTo", value)} />

      <fieldset>
        <legend className="text-sm font-semibold">
          題目
          <span className="ml-2 text-xs font-normal text-zinc-500">已選 {draft.problemIds.length} 題</span>
        </legend>
        {bank.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">
            題庫裡還沒有這個語言的題目。到
            <Link href="/teacher/problems" className="mx-1 text-indigo-600 underline dark:text-indigo-400">
              題庫
            </Link>
            新增。
          </p>
        ) : (
          <>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              {units.length > 1 && (
                <label className="flex items-center gap-2">
                  單元
                  <select
                    value={unitFilter}
                    onChange={(event) => {
                      const unit = event.target.value;
                      setUnitFilter(unit);
                      if (unit) setConceptFilter(conceptFilter.filter((id) => unitOf.get(id) === unit));
                    }}
                    className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                    data-testid="picker-unit"
                  >
                    <option value="">全部</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-2">
                難易度
                <select
                  value={difficultyFilter}
                  onChange={(event) => setDifficultyFilter(event.target.value)}
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <option value="">全部</option>
                  {DIFFICULTY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {"★".repeat(level)} {DIFFICULTY_LABELS[level]}
                    </option>
                  ))}
                  <option value="unset">未設定</option>
                </select>
              </label>
              {narrowed && <span data-testid="picker-count">符合 {visible.length} 題，共 {bank.length} 題</span>}
            </div>
            {conceptChoices.length > 0 && (
              <div className="mt-2">
                <p id={`${ids}-concepts`} className="text-xs text-zinc-500">
                  依知識點篩選（列出包含所有勾選知識點的題目{unitFilter === "" && units.length > 1 ? "；先選單元可以只看該單元的知識點" : ""}）
                </p>
                <ul aria-labelledby={`${ids}-concepts`} className="mt-1.5 flex flex-wrap gap-1.5">
                  {conceptChoices.map((concept) => {
                    const checked = conceptFilter.includes(concept.id);
                    return (
                      <li key={concept.id}>
                        <label
                          title={concept.description}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 ${
                            checked
                              ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-100"
                              : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setConceptFilter(checked ? conceptFilter.filter((id) => id !== concept.id) : [...conceptFilter, concept.id])}
                            className="sr-only"
                            aria-label={`篩選知識點：${concept.name}`}
                          />
                          {checked && <span aria-hidden>✓</span>}
                          {concept.name}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {visible.length === 0 && <p className="mt-2 text-sm text-zinc-500">沒有符合篩選的題目。</p>}
            <ul className="mt-2 max-h-80 divide-y divide-zinc-100 overflow-auto rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {visible.map((problem) => {
                const elsewhere = problem.assignmentId !== null && problem.assignmentId !== assignmentId ? titleOf(problem.assignmentId) : undefined;
                return (
                  <li key={problem.id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <label className={`flex items-center gap-3 text-sm ${elsewhere ? "text-zinc-400" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        checked={draft.problemIds.includes(problem.id)}
                        disabled={elsewhere !== undefined}
                        onChange={() => toggle(problem.id)}
                        className="size-4 rounded border-zinc-300 accent-indigo-600"
                      />
                      <span>
                        <span className="font-medium">{problem.title}</span>
                        {problem.difficulty !== null && (
                          <span className="ml-2">
                            <DifficultyStars value={problem.difficulty} size="xs" />
                          </span>
                        )}
                        {elsewhere && <span className="ml-2 text-xs">已在「{elsewhere}」</span>}
                        {problem.concepts.length > 0 && (
                          <span className="mt-0.5 block text-xs text-zinc-500">{problem.concepts.map((concept) => concept.name).join("、")}</span>
                        )}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onPreview({ slug: problem.slug, title: problem.title })}
                      className="shrink-0 rounded-md px-2.5 py-1 text-sm text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
                      aria-label={`預覽「${problem.title}」`}
                    >
                      預覽
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {assignmentId && <p className="mt-2 text-xs text-zinc-500">取消勾選會把題目移出這門課，學生已有的作答與成績都會保留。</p>}
      </fieldset>

      {referenceChoices.length > 0 && (
        <ReferencePicker choices={referenceChoices} auto={autoRefs} added={referenceEdits.added} removed={referenceEdits.removed} onChange={setReferenceEdits} />
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={primary}>
          {busy ? "儲存中…" : "儲存作業"}
        </button>
        <button type="button" onClick={() => onDone(null)} className={secondary}>
          取消
        </button>
      </div>
    </form>
  );
}

const MODEL_NOTES: Record<AssistantModelChoice, string> = {
  haiku: "費用低。引導大致可以，但偶爾會算錯行號、跳過或拖長學習反饋。",
  sonnet: "引導較細緻、較能照規則收尾。費用約 Haiku 的 4 倍。",
};

const usd = (amount: number) => `US$${amount.toFixed(2)}`;

/** The assistant's model for the assignment, with what each costs per student and problem. */
function AssistantModelField({ value, onChange }: { value: AssistantModelChoice; onChange: (value: AssistantModelChoice) => void }) {
  const choices = Object.keys(ASSISTANT_MODEL_CHOICES) as AssistantModelChoice[];
  return (
    <fieldset className="text-sm">
      <legend>AI 助理模型</legend>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        {choices.map((choice) => (
          <label
            key={choice}
            className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-indigo-500/40 ${
              value === choice ? "border-indigo-500 bg-indigo-50/60 dark:border-indigo-400 dark:bg-indigo-500/10" : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <input type="radio" name="assistant-model" value={choice} checked={value === choice} onChange={() => onChange(choice)} data-testid={`assistant-model-${choice}`} className="mt-0.5 h-4 w-4 border-zinc-300 text-indigo-600" />
            <span>
              <span className="font-medium">{ASSISTANT_MODEL_CHOICES[choice].name}</span>
              <span className="block text-xs text-zinc-500">{MODEL_NOTES[choice]}</span>
              <span className="block text-xs text-zinc-500 tabular-nums">
                每位學生每題約 {usd(ASSISTANT_COST_PER_ATTEMPT_USD[choice])}；40 人各 2 題約 {usd(ASSISTANT_COST_PER_ATTEMPT_USD[choice] * 80)}
              </span>
            </span>
          </label>
        ))}
      </div>
      <span className="mt-1 block text-xs text-zinc-500">費用依試辦用量估計，實際依對話長短而定，可在「AI 用量」頁查看。AI 評分固定用 Claude Opus 5.5，不受這裡影響。</span>
    </fieldset>
  );
}

/** Other classes of the same language that get this assignment, kept in step with it and not editable there. */
function ApplyToField({ choices, value, onChange }: { choices: ApplyChoice[]; value: string[]; onChange: (value: string[]) => void }) {
  if (choices.length === 0) return null;
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return (
    <fieldset className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800" data-testid="apply-to">
      <legend className="px-1 font-semibold">
        套用到其他班級
        {value.length > 0 && <span className="ml-2 text-xs font-normal text-zinc-500">已選 {value.length} 班</span>}
      </legend>
      <p className="text-xs text-zinc-500">
        勾選的班級會出現同一份作業：題目、設定和時間都跟著這份作業，之後在這裡修改會一起更新，那些班的老師不能編輯（可以移出自己的班）。名單、作答、成績與審核各班分開。取消勾選會把作業移出該班，學生的作答與成績保留。
      </p>
      <ul className="mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
        {choices.map((choice) => (
          <li key={choice.id}>
            <label className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/60">
              <input
                type="checkbox"
                checked={value.includes(choice.id)}
                onChange={() => toggle(choice.id)}
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              />
              <span>
                {choice.name}
                {choice.term && <span className="ml-1 text-xs text-zinc-500">{choice.term}</span>}
                <span className="block text-xs text-zinc-500">{choice.ownerName}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
