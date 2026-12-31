"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import type { AttemptView } from "@/lib/attempts/repository";
import type { LatestRunViews, RunKind } from "@/lib/attempts/run";
import type { EditSample } from "@/lib/attempts/edit-history";
import type { Suspect } from "@/lib/attempts/paste-detect";
import { isProbe } from "@/lib/attempts/integrity-probe";
import type { ChatMessageView } from "@/lib/ai/chat-constants";
import { REFLECTION_OPENERS, type ChatLanguage } from "@/lib/ai/chat-language";
import type { MaterialView } from "@/lib/courses/materials";
import { localizeMaterial, type ShownMaterial, type TranslatableMaterial } from "@/lib/materials/localized";
import { MaterialDialog } from "./material-dialog";
import type { PublicProblem } from "@/lib/problems/public";
import type { PublishedGradeView } from "@/lib/grading/student";
import type { ReviewLink } from "@/lib/self-study/reviews";
import { AssistantPane } from "./assistant-pane";
import { ClosedNotice } from "./closed-notice";
import { CompanionPanel, useCompanionMoments } from "./companion-panel";
import type { WorkspaceCompanion } from "@/lib/companion/celebrate";
import { ExamGuard, type ViolationNotice, type WarningKind } from "./exam-guard";
import { anomalyStart, SnapshotHistory } from "@/lib/attempts/revert";
import type { CompletionEntry } from "@/lib/languages";
import { CodeEditor, type BlockedInput } from "./code-editor";
import { FinishDialog } from "./finish-dialog";
import { finishCheck, reflectionRemaining, submitPassed } from "@/lib/attempts/finish-check";
import { OutputPane } from "./output-pane";
import { ProblemPane } from "./problem-pane";
import { useProblemLanguage, type Translations } from "./use-problem-language";
import { ReviewBanner } from "./review-banner";
import { useAutosave, type CountedViolation, type SaveStatus } from "./use-autosave";
import { useChat } from "./use-chat";
import { useRunner } from "./use-runner";
import { useIntegrity } from "./use-integrity";
import type { IntegrityKind } from "@/lib/attempts/integrity";

export interface WorkspaceLanguage {
  name: string;
  editorMode: string;
  fileName: string;
  limits: { timeSec: number; memoryMb: number };
  /** Editor suggestions; null when the assignment turns them off. */
  completions: CompletionEntry[] | null;
}

interface WorkspaceProps {
  problem: PublicProblem;
  attempt: AttemptView;
  language: WorkspaceLanguage;
  initialResults: LatestRunViews;
  initialChat: ChatMessageView[];
  /** The published grade, if any. Unpublished grades never reach the student's browser. */
  grade: PublishedGradeView | null;
  /** The course's reference materials; empty in a teacher's preview. */
  materials?: MaterialView[];
  /** The assignment's platform reference materials (作業參考教材). */
  references?: TranslatableMaterial[];
  /** Set when leaving the screen is limited: always in an exam, in homework when the teacher turned it on. */
  exam?: { leaveLimit: number; endsAt: string | null; isExam: boolean } | null;
  /** A student's attempt: copying (and cutting) out of the page is refused, like pasting in; the integrity checks run. */
  noCopy?: boolean;
  /** Set when the page passed the Safe Exam Browser check: kept in a cookie for the attempt's API calls. */
  sebToken?: string | null;
  /** Look for automated browsers and scripted input (off only in the end-to-end tests). */
  automationCheck?: boolean;
  /** When the assignment ends (ISO time); at that moment the page locks and reloads. Null: no end time. */
  deadline?: string | null;
  /** Self-study homework: the review problems given so far; null when self-study is off. */
  reviews?: ReviewLink[] | null;
  /** Set on a self-study review problem: what it practises and the original problem to go back to. */
  reviewOf?: { conceptName: string; href: string; title: string } | null;
  /** The conversation language the student chose for the AI assistant (kept on their account). */
  chatLanguage?: ChatLanguage;
  /** The student's companion in this course; null in exams and before they chose one. */
  companion?: WorkspaceCompanion | null;
  /** The language the student reads problems in; null: the same as the assistant's. */
  problemLanguage?: ChatLanguage | null;
  /** The problem's versions in other languages written so far. */
  translations?: Translations;
}

function useMediaQuery(query: string): boolean | null {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => null,
  );
}

const MOBILE_TABS = [
  { id: "problem", label: "題目" },
  { id: "code", label: "程式" },
  { id: "assistant", label: "AI 助理" },
] as const;
type MobileTab = (typeof MOBILE_TABS)[number]["id"];

/**
 * True once the deadline has passed by this browser's clock. The server decides for real (it refuses
 * running, submitting and chatting after the end time); this only stops the student typing on.
 */
function useTimeUp(deadline: string | null): boolean {
  const [timeUp, setTimeUp] = useState(false);
  useEffect(() => {
    if (!deadline) return;
    const end = new Date(deadline).getTime();
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const left = end - Date.now();
      if (left <= 0) setTimeUp(true);
      // Re-check at least every minute: long timeouts drift while a laptop sleeps.
      else timer = setTimeout(check, Math.min(left, 60_000));
    };
    timer = setTimeout(check, 0);
    return () => clearTimeout(timer);
  }, [deadline]);
  return timeUp;
}

export function Workspace({ problem, attempt, language, initialResults, initialChat, grade, materials = [], references = [], exam = null, deadline = null, noCopy = false, automationCheck = true, sebToken = null, reviews = null, reviewOf = null, chatLanguage: initialChatLanguage = "zh", problemLanguage = null, translations = {}, companion = null }: WorkspaceProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const dark = useMediaQuery("(prefers-color-scheme: dark)") ?? false;
  const [mobileTab, setMobileTab] = useState<MobileTab>("code");
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const latestCode = useRef(attempt.code);
  const router = useRouter();
  const refresh = useCallback(() => router.refresh(), [router]);
  // Anomalies (likely-pasted text, leaving the screen, integrity findings) put the code back to how it
  // was just before; where violations are limited they are counted and warned about with what is left.
  const history = useRef<SnapshotHistory | null>(null);
  if (history.current === null) history.current = new SnapshotHistory(attempt.code);
  const restoreCode = useRef<((code: string) => void) | null>(null);
  const [notice, setNotice] = useState<ViolationNotice | null>(null);
  const [lockedBy, setLockedBy] = useState<WarningKind | null>(null);
  const lastPasteReverted = useRef(false);
  const guarded = Boolean(exam) && attempt.status === "IN_PROGRESS";
  // The reference material the student opened from an assistant reply.
  const [openReference, setOpenReference] = useState<ShownMaterial | null>(null);
  const onPasteCounted = useCallback((counted: CountedViolation) => {
    if (counted.locked) setLockedBy("paste");
    else setNotice({ id: Date.now(), kind: "paste", leaveCount: counted.leaveCount, reverted: lastPasteReverted.current });
  }, []);
  const { status, savedAt, record, saveNow } = useAutosave(attempt.id, attempt.updatedAt, refresh, onPasteCounted);
  const timeUp = useTimeUp(attempt.status === "IN_PROGRESS" ? deadline : null);
  const readOnly = attempt.status !== "IN_PROGRESS" || status === "closed" || timeUp;
  // Time is up: reload until the server has finished the attempt (its clock decides).
  useEffect(() => {
    if (!timeUp || attempt.status !== "IN_PROGRESS") return;
    router.refresh();
    const interval = setInterval(() => router.refresh(), 5_000);
    return () => clearInterval(interval);
  }, [timeUp, attempt.status, router]);
  const [finishOpen, setFinishOpen] = useState(false);
  // Reviews given during this visit; what the server sends wins for the same review (it may have ended since).
  const [addedReviews, setAddedReviews] = useState<ReviewLink[]>([]);
  const addReview = useCallback((review: ReviewLink) => setAddedReviews((current) => [...current.filter((item) => item.attemptId !== review.attemptId), review]), []);
  const reviewList = [...(reviews ?? []), ...addedReviews.filter((item) => !(reviews ?? []).some((known) => known.attemptId === item.attemptId))];
  const [chatLanguage, setChatLanguage] = useState<ChatLanguage>(initialChatLanguage);
  // Saved on the account: every chat box afterwards opens in the chosen language.
  const changeChatLanguage = useCallback((next: ChatLanguage) => {
    setChatLanguage(next);
    void fetch("/api/me/chat-language", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: next }) }).catch(() => undefined);
  }, []);
  const reading = useProblemLanguage(attempt.id, chatLanguage, problemLanguage, translations);
  // The reference materials follow the language the problem is read in.
  const shownReferences = references.map((material) => localizeMaterial(material, reading.language));
  const { state: chat, send, append, dismissError } = useChat(attempt.id, { messages: initialChat, stage: attempt.stage, keyPoints: attempt.keyPoints }, addReview, chatLanguage);
  const openReflection = useCallback(
    (message: ChatMessageView) => {
      append(message, 5);
      setMobileTab("assistant");
    },
    [append],
  );
  const { moment, onSubmit: celebrate, skip: skipMoment } = useCompanionMoments(companion, chatLanguage);
  const { state: runner, execute, codeChanged } = useRunner(attempt.id, initialResults, attempt.code, openReflection, celebrate);
  const [outputTab, setOutputTab] = useState<RunKind>(initialResults.submit && !initialResults.run ? "submit" : "run");
  // The terminal's input box; starts with the input of the last terminal run.
  const [terminalInput, setTerminalInput] = useState(initialResults.terminal?.kind === "terminal" ? initialResults.terminal.result.input : "");

  const startRun = useCallback(
    (kind: RunKind, stdin = "") => {
      setOutputTab(kind);
      setMobileTab("code");
      void execute(kind, latestCode.current, stdin);
    },
    [execute],
  );
  const runSamples = useCallback(() => startRun("run"), [startRun]);
  const askAboutError = useCallback(
    (question: string) => {
      setMobileTab("assistant");
      void send(question);
    },
    [send],
  );

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  /** Puts the code back to how it was at `at`; returns whether that changed it. Only on a student's attempt. */
  const revertTo = useCallback(
    (at: number): boolean => {
      if (!noCopy || !history.current) return false;
      const target = history.current.valueAt(at);
      if (target === latestCode.current) return false;
      // After the editor has finished the change it is reporting.
      setTimeout(() => restoreCode.current?.(target), 0);
      return true;
    },
    [noCopy],
  );
  const revertNow = useCallback(() => revertTo(Date.now()), [revertTo]);

  const handleChange = useCallback(
    (code: string, edits: EditSample[]) => {
      const suspect = edits.find((edit) => edit.kind === "edit" && edit.suspect);
      // Read before this change is added: "before the anomaly" must not include it.
      const reverted = suspect ? revertTo(anomalyStart(suspect.at, suspect.suspect)) : false;
      history.current?.push(Date.now(), code);
      latestCode.current = code;
      record(code, edits);
      codeChanged(code);
      if (!suspect || !noCopy) return;
      lastPasteReverted.current = reverted;
      // Counted right away where violations are limited (the warning waits for the count); otherwise told here.
      saveNow();
      if (!guarded) setToast({ id: Date.now(), text: `偵測到疑似貼上的文字，${reverted ? "已移除並回到貼上前的程式，" : ""}並已記錄給老師。請自己動手輸入。` });
    },
    [record, codeChanged, revertTo, saveNow, noCopy, guarded],
  );

  const getLatestCode = useCallback(() => latestCode.current, []);

  const handleBlocked = useCallback((kind: BlockedInput) => {
    setToast({
      id: Date.now(),
      text: kind === "paste" ? "這裡不能貼上程式碼，請自己動手輸入。" : "這裡不能拖放文字，請自己動手輸入。",
    });
  }, []);
  // Text that got into the message box despite the block (the box already removed it): saved for the
  // teacher, and counted where violations are limited.
  const reportChatSuspect = useCallback(
    async (suspect: Suspect) => {
      try {
        const response = await fetch(`/api/attempts/${attempt.id}/paste`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ suspect: suspect.kind, chars: suspect.chars, text: suspect.text }),
        });
        const data = (await response.json().catch(() => ({}))) as { locked?: boolean; leaveCount?: number };
        if (data.locked) {
          setLockedBy("paste");
          router.refresh();
          return;
        }
        if (typeof data.leaveCount === "number") {
          setNotice({ id: Date.now(), kind: "paste", leaveCount: data.leaveCount, reverted: true });
          return;
        }
      } catch {
        // Offline: nothing to do; the message itself still goes through the usual checks.
      }
      setToast({ id: Date.now(), text: "偵測到疑似貼上的文字，已從對話框移除並記錄給老師。請用自己的話打出想法。" });
    },
    [attempt.id, router],
  );
  const handleChatBlocked = useCallback((kind: BlockedInput) => {
    setToast({
      id: Date.now(),
      text: kind === "paste" ? "對話框不能貼上，請用自己的話打出想法。" : "對話框不能拖放文字，請用自己的話打出想法。",
    });
  }, []);

  // Safe Exam Browser on macOS may leave its header off fetch requests; this cookie says the page passed.
  useEffect(() => {
    if (!sebToken) return;
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `seb_${attempt.id}=${encodeURIComponent(sebToken)}; path=/api/attempts/${attempt.id}; max-age=${12 * 60 * 60}; samesite=strict${secure}`;
  }, [sebToken, attempt.id]);

  // The blocks above still working, and no robot at the keyboard: findings go to the teacher.
  const reportIntegrity = useCallback(
    async (kind: IntegrityKind, detail: string) => {
      const reverted = revertNow();
      try {
        const response = await fetch(`/api/attempts/${attempt.id}/integrity`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind, detail }),
        });
        const data = (await response.json().catch(() => ({}))) as { leaveCount?: number; leaveLimit?: number; locked?: boolean };
        if (data.locked) {
          setLockedBy(kind);
          router.refresh();
          return;
        }
        if (typeof data.leaveCount === "number") {
          setNotice({ id: Date.now(), kind, leaveCount: data.leaveCount, reverted });
          return;
        }
      } catch {
        // Offline: the next check finds it again after a reload.
      }
      setToast({
        id: Date.now(),
        text:
          kind === "tamper"
            ? "偵測到禁止複製貼上的功能被關閉（可能是瀏覽器外掛），已記錄給老師。請停用外掛後重新整理。"
            : "偵測到自動化程式在操作這個頁面，已記錄給老師。",
      });
    },
    [attempt.id, router, revertNow],
  );
  useIntegrity({ active: noCopy && !readOnly, noCopy, automationCheck, onFound: reportIntegrity });

  // No copying out either (problem, code, chat): nothing goes to another AI. Capture phase, before Monaco.
  useEffect(() => {
    if (!noCopy) return;
    const refuse = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      // The integrity check's test copy: refused as usual, without telling the student.
      if (!isProbe(event)) setToast({ id: Date.now(), text: "作答畫面不能複製，請自己動手寫。" });
    };
    const refuseDrag = (event: DragEvent) => {
      // Dragging selected text out of the page is copying too.
      if (event.target instanceof Text || window.getSelection()?.toString()) refuse(event);
    };
    document.addEventListener("copy", refuse, true);
    document.addEventListener("cut", refuse, true);
    document.addEventListener("dragstart", refuseDrag, true);
    return () => {
      document.removeEventListener("copy", refuse, true);
      document.removeEventListener("cut", refuse, true);
      document.removeEventListener("dragstart", refuseDrag, true);
    };
  }, [noCopy]);

  if (isDesktop === null) {
    return <div className="flex-1" aria-busy="true" />;
  }

  const terminalControls = readOnly
    ? undefined
    : { input: terminalInput, onInputChange: setTerminalInput, onRun: () => startRun("terminal", terminalInput), disabled: runner.running !== null };

  const problemPane = (
    <ProblemPane problem={problem} languageName={language.name} limits={language.limits} materials={materials} references={shownReferences} externalLinks={!guarded} reading={reading} />
  );
  const editorPane = (
    <EditorPane
      fileName={language.fileName}
      status={status}
      savedAt={savedAt}
      running={runner.running}
      disabled={readOnly}
      onRun={runSamples}
      onSubmit={() => startRun("submit")}
    >
      <CodeEditor
        initialValue={getLatestCode}
        language={language.editorMode}
        dark={dark}
        readOnly={readOnly}
        onChange={handleChange}
        onBlockedInput={handleBlocked}
        onRunShortcut={runSamples}
        completions={language.completions}
        restoreRef={restoreCode}
      />
    </EditorPane>
  );
  const chatPane = (
    <AssistantPane
      chat={chat}
      disabled={readOnly}
      onSend={send}
      onDismissError={dismissError}
      onBlockedInput={handleChatBlocked}
      onSuspectInput={reportChatSuspect}
      onFinish={readOnly ? undefined : () => setFinishOpen(true)}
      finishLabel={reviewOf ? "完成複習" : undefined}
      selfStudy={reviews !== null && !reviewOf}
      references={shownReferences}
      onOpenReference={setOpenReference}
      language={chatLanguage}
      onLanguageChange={changeChatLanguage}
      closedNotice={readOnly ? reviewOf ? <ReviewClosedNotice href={reviewOf.href} title={reviewOf.title} /> : <ClosedNotice status={attempt.status} grade={grade} timeUp={timeUp} /> : undefined}
    />
  );
  const assistantPane = companion ? (
    <CompanionPanel companion={companion} moment={moment} thinking={chat.sending || runner.running === "submit"} language={chatLanguage} onSkip={skipMoment}>
      {chatPane}
    </CompanionPanel>
  ) : (
    chatPane
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <MaterialDialog material={openReference} externalLinks={!guarded} onClose={() => setOpenReference(null)} />
      <FinishDialog
        open={finishOpen}
        check={finishCheck(runner.submit, runner.outdated.submit, runner.running)}
        lastPassed={submitPassed(runner.submit)}
        attemptId={attempt.id}
        onClose={() => setFinishOpen(false)}
        onSubmitNow={() => {
          setFinishOpen(false);
          startRun("submit");
        }}
        review={Boolean(reviewOf)}
        reflectionLeft={reflectionRemaining(chat.messages, REFLECTION_OPENERS)}
        onFinished={() => {
          setFinishOpen(false);
          if (reviewOf) {
            router.push(reviewOf.href);
            router.refresh();
          } else router.refresh();
        }}
      />
      <ReviewBanner reviews={readOnly ? [] : reviewList} reviewOf={reviewOf} />
      {exam && !readOnly && (
        <ExamGuard
          attemptId={attempt.id}
          leaveLimit={exam.leaveLimit}
          endsAt={exam.isExam ? exam.endsAt : null}
          initialLeaveCount={attempt.leaveCount}
          isExam={exam.isExam}
          notice={notice}
          onLeave={revertNow}
          onLocked={() => setLockedBy("hidden")}
        />
      )}
      {lockedBy && exam && <LockedDialog leaveLimit={exam.leaveLimit} onClose={() => setLockedBy(null)} />}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          data-testid="blocked-toast"
          className="animate-toast-in pointer-events-none absolute inset-x-0 bottom-6 z-20 mx-auto w-fit max-w-[90%] rounded-lg bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
        >
          {toast.text}
        </div>
      )}

      {isDesktop ? (
        <Group orientation="horizontal" className="flex-1 p-2">
          <Panel defaultSize="28%" minSize={260}>
            <Card>{problemPane}</Card>
          </Panel>
          <ResizeHandle orientation="vertical" />
          <Panel defaultSize="44%" minSize={360}>
            <Group orientation="vertical">
              <Panel defaultSize="68%" minSize={160}>
                <Card>{editorPane}</Card>
              </Panel>
              <ResizeHandle orientation="horizontal" />
              <Panel defaultSize="32%" minSize={96}>
                <Card>
                  <OutputPane state={runner} tab={outputTab} onTabChange={setOutputTab} onAskAboutError={readOnly ? undefined : askAboutError} terminal={terminalControls} />
                </Card>
              </Panel>
            </Group>
          </Panel>
          <ResizeHandle orientation="vertical" />
          <Panel defaultSize="28%" minSize={280}>
            <Card>{assistantPane}</Card>
          </Panel>
        </Group>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div role="tablist" aria-label="解題區塊" className="flex border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            {MOBILE_TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={mobileTab === tab.id}
                aria-controls={`mobile-panel-${tab.id}`}
                onClick={() => setMobileTab(tab.id)}
                className={`flex-1 border-b-2 py-2.5 text-sm font-medium transition-colors ${
                  mobileTab === tab.id ? "border-indigo-500 text-zinc-900 dark:text-zinc-100" : "border-transparent text-zinc-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {/* Panels stay mounted so the editor keeps its state when switching tabs. */}
          <div id="mobile-panel-problem" role="tabpanel" hidden={mobileTab !== "problem"} className="min-h-0 flex-1 bg-white dark:bg-zinc-950">
            {problemPane}
          </div>
          <div id="mobile-panel-code" role="tabpanel" hidden={mobileTab !== "code"} className="flex min-h-0 flex-1 flex-col gap-2 p-2">
            <Card className="min-h-0 flex-[2]">{editorPane}</Card>
            <Card className="min-h-0 flex-1">
              <OutputPane state={runner} tab={outputTab} onTabChange={setOutputTab} onAskAboutError={readOnly ? undefined : askAboutError} terminal={terminalControls} />
            </Card>
          </div>
          <div id="mobile-panel-assistant" role="tabpanel" hidden={mobileTab !== "assistant"} className="min-h-0 flex-1 bg-white dark:bg-zinc-950">
            {assistantPane}
          </div>
        </div>
      )}
    </div>
  );
}

function Card({ children, className = "h-full" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950 ${className}`}>
      {children}
    </section>
  );
}

function ResizeHandle({ orientation }: { orientation: "vertical" | "horizontal" }) {
  return (
    <Separator
      className={`group relative flex items-center justify-center outline-none ${orientation === "vertical" ? "w-2" : "h-2"}`}
    >
      <span
        className={`rounded-full bg-zinc-300 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[separator=active]:opacity-100 dark:bg-zinc-700 ${
          orientation === "vertical" ? "h-8 w-1" : "h-1 w-8"
        }`}
      />
    </Separator>
  );
}

const STATUS_TEXT: Record<SaveStatus, string> = {
  saved: "已儲存",
  pending: "尚未儲存",
  saving: "儲存中…",
  error: "儲存失敗，稍後自動重試",
  closed: "作答已結束，無法修改",
};

interface EditorPaneProps {
  fileName: string;
  status: SaveStatus;
  savedAt: string;
  running: RunKind | null;
  disabled: boolean;
  onRun: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

function EditorPane({ fileName, status, savedAt, running, disabled, onRun, onSubmit, children }: EditorPaneProps) {
  const time = new Date(savedAt).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false });
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{fileName}</span>
          <span
            data-testid="save-status"
            data-status={status}
            aria-live="polite"
            className={`flex items-center gap-1.5 truncate text-xs ${status === "error" || status === "closed" ? "text-rose-600 dark:text-rose-400" : "text-zinc-500"}`}
          >
            <span
              aria-hidden
              className={`size-1.5 shrink-0 rounded-full ${
                status === "saved" ? "bg-emerald-500" : status === "error" || status === "closed" ? "bg-rose-500" : "bg-amber-400"
              }`}
            />
            {STATUS_TEXT[status]}
            {status === "saved" && ` · ${time}`}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRun}
            disabled={disabled || running !== null}
            title={`用範例測資執行（${isMac ? "⌘" : "Ctrl"} + Enter）`}
            className="flex items-center gap-1.5 rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {running === "run" ? <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <span aria-hidden>▶</span>}
            執行
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={disabled || running !== null}
            title="用隱藏測資測試"
            className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running === "submit" && <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            提交測試
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

function ReviewClosedNotice({ href, title }: { href: string; title: string }) {
  return (
    <div data-testid="closed-notice" className="rounded-lg bg-zinc-50 px-3 py-3 text-sm dark:bg-zinc-900">
      <p className="font-medium">這題複習已經結束</p>
      <a href={href} className="mt-1 inline-block text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-300">
        回到「{title}」
      </a>
    </div>
  );
}

/** The attempt reached the violation limit: shown over the (now read-only) page until the student closes it. */
function LockedDialog({ leaveLimit, onClose }: { leaveLimit: number; onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus(), []);
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="locked-title" aria-describedby="locked-text" data-testid="locked-dialog" className="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900">
        <h2 id="locked-title" className="text-lg font-semibold text-rose-700 dark:text-rose-300">本題已鎖定</h2>
        <p id="locked-text" className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          違規次數已達 {leaveLimit} 次，本題已鎖定，不能再作答與提交，並以 0 分計。如有特殊狀況請找老師，老師可以解鎖讓你繼續作答。
        </p>
        <button
          ref={button}
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          我知道了
        </button>
      </div>
    </div>
  );
}
