"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode, type SyntheticEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MAX_MESSAGE_CHARS as MAX_CHARS, type ChatMessageView } from "@/lib/ai/chat-constants";
import { greetingFor, type ChatLanguage } from "@/lib/ai/chat-language";
import type { KeyPoint } from "@/lib/self-study/key-points";
import { STAGES, stageText } from "./stages";
import type { ChatState } from "./use-chat";
import type { BlockedInput } from "./code-editor";
import { isProbe } from "@/lib/attempts/integrity-probe";
import { insertedText, TypingMonitor, type Suspect } from "@/lib/attempts/paste-detect";
import { anomalyStart, SnapshotHistory } from "@/lib/attempts/revert";
import type { BuiltinMaterial } from "@/lib/materials/source";

const STARTERS: Record<ChatLanguage, string[]> = {
  zh: ["我不太懂這題要做什麼", "我不知道要用什麼語法", "我的程式跑出錯誤了"],
  en: ["I don't understand what this problem asks", "I don't know which syntax to use", "My program shows an error"],
  vi: ["Mình chưa hiểu bài này yêu cầu gì", "Mình không biết nên dùng cú pháp nào", "Chương trình của mình bị lỗi"],
};

/** The chat box's own words in English／Vietnamese mode; the rest of the screen stays in Chinese. */
const TEXT = {
  zh: {
    title: "AI 助理",
    stage: "階段",
    stagesLabel: "解題階段",
    currentStage: "（目前階段）",
    log: "對話紀錄",
    starters: "建議的開場",
    passed: "測資全部通過！",
    reflectThenFinish: "回答完 AI 的回顧問題後，就可以結束作答。",
    reflectThenBack: (label: string) => `回答完 AI 的問題後，按「${label}」回到原來的題目。`,
    inputLabel: "輸入訊息給 AI 助理",
    placeholder: "說說你的想法或卡住的地方…",
    ended: "作答已結束",
    help: "Enter 送出，Shift + Enter 換行，不能貼上",
    send: "送出",
    dismiss: "關閉錯誤訊息",
    speaker: "AI 助理：",
    thinking: "AI 助理正在思考…",
    reference: "參考教材，點開閱讀",
  },
  en: {
    title: "AI Assistant",
    stage: "Stage",
    stagesLabel: "Solving stages",
    currentStage: " (current stage)",
    log: "Conversation",
    starters: "Suggested openers",
    passed: "All tests passed!",
    reflectThenFinish: "Answer the AI's reflection questions, then you can finish.",
    reflectThenBack: (label: string) => `Answer the AI's question, then press "${label}" to go back to the original problem.`,
    inputLabel: "Message to the AI assistant",
    placeholder: "Share your idea or where you're stuck…",
    ended: "This attempt has ended",
    help: "Enter to send, Shift + Enter for a new line, no pasting",
    send: "Send",
    dismiss: "Dismiss error",
    speaker: "AI assistant:",
    thinking: "The AI assistant is thinking…",
    reference: "Reference material, open to read",
  },
  vi: {
    title: "Trợ lý AI",
    stage: "Giai đoạn",
    stagesLabel: "Các giai đoạn giải bài",
    currentStage: " (giai đoạn hiện tại)",
    log: "Cuộc trò chuyện",
    starters: "Gợi ý mở đầu",
    passed: "Đã vượt qua tất cả các test!",
    reflectThenFinish: "Trả lời xong các câu hỏi nhìn lại của AI là bạn có thể kết thúc.",
    reflectThenBack: (label: string) => `Trả lời xong câu hỏi của AI, bấm "${label}" để quay lại bài gốc.`,
    inputLabel: "Tin nhắn gửi trợ lý AI",
    placeholder: "Chia sẻ ý tưởng hoặc chỗ bạn đang bị kẹt…",
    ended: "Bài làm đã kết thúc",
    help: "Enter để gửi, Shift + Enter để xuống dòng, không dán được",
    send: "Gửi",
    dismiss: "Đóng thông báo lỗi",
    speaker: "Trợ lý AI:",
    thinking: "Trợ lý AI đang suy nghĩ…",
    reference: "Tài liệu tham khảo, bấm để đọc",
  },
} as const;

/** The finish button in English／Vietnamese mode. */
const FINISH_TEXT: Record<Exclude<ChatLanguage, "zh">, Record<string, string>> = {
  en: { 結束作答: "Finish", 完成複習: "Finish review" },
  vi: { 結束作答: "Kết thúc", 完成複習: "Hoàn thành ôn tập" },
};

/** The key point list's words. */
const KEY_POINT_TEXT: Record<ChatLanguage, { title: string; done: string; checking: string; passed: string; pending: string }> = {
  zh: { title: "解題重點", done: "：都確認了，開始解題", checking: "：逐一確認後開始解題", passed: "（已確認）", pending: "（待確認）" },
  en: { title: "Key points", done: ": all checked, start solving", checking: ": check each one, then start solving", passed: " (checked)", pending: " (not checked yet)" },
  vi: { title: "Ý chính", done: ": đã kiểm tra hết, bắt đầu giải", checking: ": kiểm tra từng ý rồi bắt đầu giải", passed: " (đã kiểm tra)", pending: " (chưa kiểm tra)" },
};

interface AssistantPaneProps {
  chat: ChatState;
  disabled: boolean;
  onSend: (message: string) => Promise<boolean>;
  onDismissError: () => void;
  /** Called when the student tries to paste or drop text into the message box (refused). */
  onBlockedInput?: (kind: BlockedInput) => void;
  /** Called when text got in that likely was not typed (an extension lifted the paste block or typed it). */
  onSuspectInput?: (suspect: Suspect) => void;
  /** Opens the finish dialog. Left out once the attempt has ended. */
  onFinish?: () => void;
  /** The finish button's words: 「完成複習」 on a self-study review problem. */
  finishLabel?: string;
  /** Shown in place of the message box once the attempt has ended. */
  closedNotice?: ReactNode;
  /** Self-study homework: the assistant checks the problem's key points before guiding. */
  selfStudy?: boolean;
  /** The assignment's reference materials: a reply that points to one shows a button that opens it. */
  references?: BuiltinMaterial[];
  onOpenReference?: (material: BuiltinMaterial) => void;
  /** The conversation language the student chose (kept on their account). */
  language?: ChatLanguage;
  /** Switches the conversation language; left out, the switch is not shown. */
  onLanguageChange?: (language: ChatLanguage) => void;
}

export function AssistantPane({
  chat,
  disabled,
  onSend,
  onDismissError,
  onBlockedInput,
  onSuspectInput,
  onFinish,
  finishLabel = "結束作答",
  closedNotice,
  selfStudy = false,
  references = [],
  onOpenReference,
  language = "zh",
  onLanguageChange,
}: AssistantPaneProps) {
  const text = TEXT[language];
  const finishText = language === "zh" ? finishLabel : (FINISH_TEXT[language][finishLabel] ?? finishLabel);
  const referenceOf = (id: string | null | undefined) => (id ? references.find((material) => material.conceptId === id) : undefined);
  const current = STAGES.find((item) => item.id === chat.stage) ?? STAGES[0];
  const currentText = stageText(current, language);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const tooLong = draft.length > MAX_CHARS;
  const canSend = !disabled && !chat.sending && draft.trim().length > 0 && !tooLong;

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [chat.messages.length, chat.sending]);

  // A hidden pane (phone tabs) has no height; jump to the newest message once it is shown.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let wasHidden = list.clientHeight === 0;
    const observer = new ResizeObserver(() => {
      const hidden = list.clientHeight === 0;
      if (wasHidden && !hidden) list.scrollTop = list.scrollHeight;
      wasHidden = hidden;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // Grow the input with its content, up to about six lines.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    // A hidden pane measures 0; leave the natural one-line height then.
    if (input.scrollHeight > 0) input.style.height = `${Math.min(input.scrollHeight, 144)}px`;
  }, [draft]);

  // Native listeners: React's beforeinput carries no inputType. Paste that still gets in (a browser
  // extension can remove the block) is reported with what appeared.
  const open = !closedNotice;
  const callbacks = useRef({ onBlockedInput, onSuspectInput });
  useEffect(() => {
    callbacks.current = { onBlockedInput, onSuspectInput };
  });
  useEffect(() => {
    const input = inputRef.current;
    if (!open || !input) return;
    const monitor = new TypingMonitor();
    let before = input.value;
    // What the box held a moment ago: likely-pasted text is taken out by going back to before it appeared.
    const history = new SnapshotHistory(input.value, Date.now());
    const refuseInsertFrom = (event: InputEvent) => {
      before = input.value;
      if (event.inputType === "insertFromPaste" || event.inputType === "insertFromPasteAsQuotation" || event.inputType === "insertFromDrop") {
        event.preventDefault();
        callbacks.current.onBlockedInput?.(event.inputType === "insertFromDrop" ? "drop" : "paste");
      }
    };
    const watch = (event: Event) => {
      const inputType = (event as InputEvent).inputType ?? "";
      const text = insertedText(before, input.value);
      before = input.value;
      const fromClipboard = inputType.startsWith("insertFrom") && inputType !== "insertFromComposition";
      const at = Date.now();
      const suspect = monitor.push({ at, text, fromClipboard });
      if (suspect) {
        const back = history.valueAt(anomalyStart(at, suspect.kind));
        history.push(at, back);
        before = back;
        // After React has taken the box's new value from this same input event.
        setTimeout(() => setDraft(back), 0);
        callbacks.current.onSuspectInput?.(suspect);
      } else history.push(at, input.value);
    };
    input.addEventListener("beforeinput", refuseInsertFrom, true);
    input.addEventListener("input", watch, true);
    return () => {
      input.removeEventListener("beforeinput", refuseInsertFrom, true);
      input.removeEventListener("input", watch, true);
    };
  }, [open]);

  const submit = async (text: string) => {
    if (disabled || chat.sending || !text.trim() || text.length > MAX_CHARS) return;
    const accepted = await onSend(text);
    if (accepted) setDraft((value) => (value === text ? "" : value));
  };

  // No pasting or dropping text in, as in the editor: students put questions in their own words,
  // not answers copied from another AI.
  const refuse = (kind: BlockedInput) => (event: SyntheticEvent) => {
    event.preventDefault();
    // The integrity check's test paste: refused as usual, without telling the student.
    if (!isProbe(event.nativeEvent)) onBlockedInput?.(kind);
  };
  const refusePaste = refuse("paste");
  const refuseDrop = refuse("drop");
  const refuseDrag = (event: DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "none";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends; Shift+Enter adds a line. Never send while an input method is composing (注音、倉頡).
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit(draft);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
              AI
            </span>
            {text.title}
          </h2>
          <div className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
            {onLanguageChange && !closedNotice && <LanguageSwitch language={language} onChange={onLanguageChange} />}
            <span className="text-xs text-zinc-500" data-testid="stage-label">
              {text.stage} {current.id} / {STAGES.length}
            </span>
            {onFinish && chat.stage < 5 && (
              <button
                type="button"
                onClick={onFinish}
                className="rounded-md px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                {finishText}
              </button>
            )}
          </div>
        </div>
        <ol className="mt-3 flex gap-1" aria-label={text.stagesLabel}>
          {STAGES.map((item) => (
            <li key={item.id} className="flex-1" title={`${item.id}. ${stageText(item, language).name}`}>
              <span
                className={`block h-1.5 rounded-full transition-colors duration-500 ${
                  item.id < current.id
                    ? "bg-indigo-500"
                    : item.id === current.id
                      ? "bg-indigo-300 dark:bg-indigo-400/60"
                      : "bg-zinc-200 dark:bg-zinc-800"
                }`}
              />
              <span className="sr-only">
                {stageText(item, language).name}
                {item.id === current.id ? text.currentStage : ""}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-800 dark:text-zinc-200">{currentText.name}</span>
          {language === "zh" ? `：${currentText.hint}` : `: ${currentText.hint}`}
        </p>
        {selfStudy && chat.keyPoints && <KeyPointList points={chat.keyPoints} language={language} />}
      </div>

      <div ref={listRef} role="log" aria-label={text.log} aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <Bubble role="assistant" content={greetingFor(language, selfStudy)} text={text} />
        {chat.messages.map((message) => (
          <Bubble key={message.id} role={message.role} content={message.content} reference={referenceOf(message.referenceId)} onOpenReference={onOpenReference} text={text} />
        ))}
        {chat.sending && <TypingIndicator label={text.thinking} />}
        {chat.messages.length === 0 && !chat.sending && !disabled && (
          <div className="flex flex-wrap gap-2 pl-8" aria-label={text.starters}>
            {STARTERS[language].map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => void submit(starter)}
                className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
              >
                {starter}
              </button>
            ))}
          </div>
        )}
      </div>

      {onFinish && chat.stage >= 5 && (
        <div
          data-testid="reflection-banner"
          className="mx-3 mb-2 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10"
        >
          <p className="flex-1 text-emerald-900 dark:text-emerald-100">
            <span className="font-medium">{text.passed}</span>
            {language === "zh" ? "" : " "}
            {finishLabel === "結束作答" ? text.reflectThenFinish : text.reflectThenBack(finishText)}
          </p>
          <button
            type="button"
            onClick={onFinish}
            className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-500"
          >
            {finishText}
          </button>
        </div>
      )}

      {chat.error && (
        <div
          role="alert"
          className="mx-3 mb-2 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <span className="flex-1">{chat.error}</span>
          <button type="button" onClick={onDismissError} aria-label={text.dismiss} className="rounded px-1 text-rose-500 hover:text-rose-700 dark:hover:text-rose-100">
            ✕
          </button>
        </div>
      )}

      {closedNotice ? (
        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">{closedNotice}</div>
      ) : (
      <form
        className="border-t border-zinc-200 p-3 dark:border-zinc-800"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(draft);
        }}
      >
        <label htmlFor="assistant-input" className="sr-only">
          {text.inputLabel}
        </label>
        <div
          className={`flex items-end gap-2 rounded-xl border bg-white px-3 py-2 transition focus-within:ring-2 dark:bg-zinc-900 ${
            tooLong
              ? "border-rose-400 focus-within:ring-rose-500/30"
              : "border-zinc-300 focus-within:border-indigo-400 focus-within:ring-indigo-500/20 dark:border-zinc-700"
          }`}
        >
          <textarea
            id="assistant-input"
            ref={inputRef}
            rows={1}
            value={draft}
            disabled={disabled}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={refusePaste}
            onDrop={refuseDrop}
            onDragOver={refuseDrag}
            placeholder={disabled ? text.ended : text.placeholder}
            aria-describedby="assistant-input-help"
            className="max-h-36 min-w-0 flex-1 resize-none bg-transparent py-1 text-sm leading-6 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label={text.send}
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.155.75.75 0 0 0 0-1.114A28.897 28.897 0 0 0 3.105 2.288Z" />
            </svg>
          </button>
        </div>
        <p id="assistant-input-help" className="mt-1.5 flex justify-between text-[11px] text-zinc-400">
          <span>{text.help}</span>
          {draft.length > MAX_CHARS * 0.8 && (
            <span className={tooLong ? "font-medium text-rose-500" : ""}>
              {draft.length} / {MAX_CHARS}
            </span>
          )}
        </p>
      </form>
      )}
    </div>
  );
}

function Bubble({
  role,
  content,
  reference,
  onOpenReference,
  text,
}: {
  role: ChatMessageView["role"];
  content: string;
  reference?: BuiltinMaterial;
  onOpenReference?: (material: BuiltinMaterial) => void;
  text: (typeof TEXT)[ChatLanguage];
}) {
  if (role === "student") {
    return (
      <div className="flex justify-end" data-testid="chat-student">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-indigo-600 px-3.5 py-2 text-sm leading-relaxed text-white">
          {content}
        </p>
      </div>
    );
  }
  return (
    <div className="flex gap-2" data-testid="chat-assistant">
      <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
        AI
      </span>
      <div className="prose prose-sm prose-zinc min-w-0 max-w-[85%] rounded-2xl rounded-tl-md bg-zinc-100 px-3.5 py-2 leading-relaxed dark:prose-invert prose-p:my-1 prose-pre:my-2 prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-ul:my-1 prose-ol:my-1 prose-code:before:content-none prose-code:after:content-none dark:bg-zinc-800/70">
        <span className="sr-only">{text.speaker}</span>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        {reference && onOpenReference && (
          <button
            type="button"
            data-testid="chat-reference"
            onClick={() => onOpenReference(reference)}
            className="not-prose mt-2 mb-1 flex w-full items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-left text-sm text-indigo-800 transition hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-indigo-500/40 dark:bg-zinc-900 dark:text-indigo-200 dark:hover:bg-indigo-500/10"
          >
            <span aria-hidden>📖</span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-indigo-600 dark:text-indigo-300">{text.reference}</span>
              <span className="block font-medium">{reference.title}</span>
            </span>
            <span aria-hidden className="text-indigo-400">›</span>
          </button>
        )}
      </div>
    </div>
  );
}

function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex gap-2" data-testid="chat-typing">
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
        AI
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-zinc-100 px-3.5 py-3 dark:bg-zinc-800/70">
        <span className="sr-only">{label}</span>
        {[0, 150, 300].map((delay) => (
          <span key={delay} aria-hidden className="size-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </div>
    </div>
  );
}

/** Self-study: the problem's key points and which ones the student has shown they know. */
function KeyPointList({ points, language }: { points: KeyPoint[]; language: ChatLanguage }) {
  const words = KEY_POINT_TEXT[language];
  const passed = points.filter((point) => point.passed).length;
  const done = passed === points.length;
  return (
    <details
      key={done ? "done" : "checking"}
      open={!done}
      data-testid="key-points"
      className="mt-3 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs dark:border-amber-500/30 dark:bg-amber-500/10"
    >
      <summary className="cursor-pointer rounded font-medium text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:text-amber-200">
        {words.title} {passed} / {points.length}
        <span className="font-normal text-amber-800/80 dark:text-amber-300/80">
          {done ? words.done : words.checking}
        </span>
      </summary>
      <ol className="mt-2 space-y-1">
        {points.map((point, index) => (
          <li key={index} className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
            <span
              aria-hidden
              className={`mt-px inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                point.passed ? "bg-emerald-500 text-white" : "border border-zinc-300 text-zinc-500 dark:border-zinc-600"
              }`}
            >
              {point.passed ? "✓" : index + 1}
            </span>
            <span className={point.passed ? "text-zinc-500 dark:text-zinc-400" : undefined}>
              {point.text}
              <span className="sr-only">{point.passed ? words.passed : words.pending}</span>
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

const LANGUAGE_OPTIONS: { id: ChatLanguage; label: string }[] = [
  { id: "zh", label: "中文" },
  { id: "en", label: "English" },
  { id: "vi", label: "Tiếng Việt" },
];

/** 中文／English／Tiếng Việt: the student's conversation language, kept on their account for every chat box. */
function LanguageSwitch({ language, onChange }: { language: ChatLanguage; onChange: (language: ChatLanguage) => void }) {
  return (
    <label className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400" title="對話語言 · Conversation language · Ngôn ngữ trò chuyện">
      <span aria-hidden>🌐</span>
      <span className="sr-only">對話語言 Conversation language Ngôn ngữ trò chuyện</span>
      <select
        data-testid="chat-language"
        value={language}
        onChange={(event) => {
          const next = event.target.value;
          const option = LANGUAGE_OPTIONS.find((item) => item.id === next);
          if (option && option.id !== language) onChange(option.id);
        }}
        className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.id} value={option.id} lang={option.id === "zh" ? "zh-Hant" : option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
