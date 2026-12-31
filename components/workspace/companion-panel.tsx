"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CompanionView } from "@/components/companion/companion-view";
import { nextCelebrationTurn, setCompanionDisplay, useCompanionDisplay } from "@/components/companion/preference";
import type { ChatLanguage } from "@/lib/ai/chat-language";
import {
  actionFor,
  momentFor,
  MOMENT_MS,
  MOMENT_TEXT_MS,
  momentText,
  nextHistory,
  type CompanionAction,
  type SubmitCount,
  type WorkspaceCompanion,
} from "@/lib/companion/celebrate";

const TEXT = {
  zh: {
    region: "學習夥伴",
    idle: "我在這裡陪你，慢慢來。",
    listen: "說說看，我在聽。",
    think: "讓我想一想…",
    skip: "略過動畫",
    hide: "收合夥伴",
    show: "展開夥伴",
    still: "改用靜態圖",
    move: "改用動畫",
    gained: (points: number) => `這題帶來 ${points} 點經驗值`,
  },
  en: {
    region: "Study companion",
    idle: "I'm right here with you. Take your time.",
    listen: "Tell me, I'm listening.",
    think: "Let me think…",
    skip: "Skip animation",
    hide: "Hide companion",
    show: "Show companion",
    still: "Use a still picture",
    move: "Use animation",
    gained: (points: number) => `This problem gave ${points} XP`,
  },
  vi: {
    region: "Bạn đồng hành",
    idle: "Mình ở đây với bạn, cứ từ từ nhé.",
    listen: "Bạn nói đi, mình đang nghe.",
    think: "Để mình nghĩ một chút…",
    skip: "Bỏ qua hoạt hình",
    hide: "Ẩn bạn đồng hành",
    show: "Hiện bạn đồng hành",
    still: "Dùng ảnh tĩnh",
    move: "Dùng hoạt hình",
    gained: (points: number) => `Bài này mang lại ${points} điểm kinh nghiệm`,
  },
} as const;

export interface PlayingMoment {
  id: number;
  action: CompanionAction;
  text: string;
  /** The movement is still going; afterwards only the words stay for a while. */
  moving: boolean;
}

/** What the companion celebrates: call `onSubmit` with every submission's result. */
export function useCompanionMoments(companion: WorkspaceCompanion | null, language: ChatLanguage) {
  const history = useRef(companion?.history);
  const [moment, setMoment] = useState<PlayingMoment | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const onSubmit = useCallback(
    (submit: SubmitCount) => {
      if (!history.current) return;
      const next = momentFor(history.current, submit);
      history.current = nextHistory(history.current, submit);
      clear();
      if (!next) {
        setMoment(null);
        return;
      }
      const turn = next.kind === "first-pass" ? nextCelebrationTurn() : 0;
      setMoment({ id: Date.now(), action: actionFor(next, turn), text: momentText(next, language, turn), moving: true });
      timers.current = [
        setTimeout(() => setMoment((current) => current && { ...current, moving: false }), MOMENT_MS[next.kind]),
        setTimeout(() => setMoment(null), Math.max(MOMENT_TEXT_MS, MOMENT_MS[next.kind])),
      ];
    },
    [clear, language],
  );
  const skip = useCallback(() => {
    clear();
    setMoment(null);
  }, [clear]);
  return { moment, onSubmit, skip };
}

/**
 * The companion above the AI assistant: listens while the student types, thinks while the assistant does,
 * and celebrates a passed submission. Appearance only. It never covers the code, the results or the chat.
 */
export function CompanionPanel({
  companion,
  moment,
  thinking,
  language,
  onSkip,
  children,
}: {
  companion: WorkspaceCompanion;
  moment: PlayingMoment | null;
  thinking: boolean;
  language: ChatLanguage;
  onSkip: () => void;
  /** The assistant pane below. */
  children: ReactNode;
}) {
  const display = useCompanionDisplay();
  const [typing, setTyping] = useState(false);
  const text = TEXT[language];
  const action: CompanionAction = moment?.moving ? moment.action : thinking ? "think" : typing ? "listen" : "idle";
  const gained = companion.gained.reduce((sum, item) => sum + item.points, 0);
  const words = moment ? moment.text : gained > 0 ? text.gained(gained) : thinking ? text.think : typing ? text.listen : text.idle;
  const control =
    "rounded px-1.5 py-0.5 text-xs text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section aria-label={text.region} data-testid="companion-panel" data-moment={moment?.action ?? ""} className="shrink-0 border-b border-zinc-200 bg-linear-to-r from-indigo-50/70 to-transparent dark:border-zinc-800 dark:from-indigo-500/10">
        <div className={`flex items-center gap-3 px-3 ${display === "hidden" ? "py-1.5" : "py-2"}`}>
          {display !== "hidden" && (
            <CompanionView species={companion.species} stage={companion.stage} label={companion.name} action={action} actionKey={moment?.id} still={display === "image"} className="size-24 shrink-0 sm:size-28" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{companion.name}</p>
              <div className="flex shrink-0 gap-0.5">
                {display !== "hidden" && (
                  <button type="button" className={control} onClick={() => setCompanionDisplay(display === "image" ? "3d" : "image")}>
                    {display === "image" ? text.move : text.still}
                  </button>
                )}
                <button type="button" aria-expanded={display !== "hidden"} className={control} onClick={() => setCompanionDisplay(display === "hidden" ? "3d" : "hidden")}>
                  {display === "hidden" ? text.show : text.hide}
                </button>
              </div>
            </div>
            {(display !== "hidden" || moment || gained > 0) && (
              <p role="status" data-testid="companion-words" className={`mt-1 text-sm leading-snug ${moment ? "font-medium text-indigo-800 dark:text-indigo-200" : "text-zinc-600 dark:text-zinc-400"}`}>
                {words}
              </p>
            )}
            {gained > 0 && !moment && (
              <ul data-testid="companion-gained" className="mt-1 flex flex-wrap gap-1">
                {companion.gained.map((item) => (
                  <li key={item.label} className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium tabular-nums text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                    {item.label} +{item.points}
                  </li>
                ))}
              </ul>
            )}
            {moment?.moving && display !== "hidden" && (
              <button type="button" className={`mt-0.5 -ml-1.5 ${control}`} onClick={onSkip}>
                {text.skip}
              </button>
            )}
          </div>
        </div>
      </section>
      <div
        className="min-h-0 flex-1"
        onFocusCapture={(event) => setTyping(event.target instanceof HTMLTextAreaElement)}
        onBlurCapture={() => setTyping(false)}
      >
        {children}
      </div>
    </div>
  );
}
