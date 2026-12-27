import type { ChatLanguage } from "@/lib/ai/chat-language";
import type { CompanionStage, SpeciesId } from "./species";

/** What the companion does when 提交測試 comes back. Fixed words, no AI. Browser-safe. */

/** 待機、聆聽、思考、鼓勵、慶祝一、慶祝二、特別慶祝. */
export const COMPANION_ACTIONS = ["idle", "listen", "think", "encourage", "celebrate-1", "celebrate-2", "celebrate-special"] as const;
export type CompanionAction = (typeof COMPANION_ACTIONS)[number];

/** The attempt's submissions so far. */
export interface SubmitHistory {
  passedBefore: boolean;
  /** Submissions that did not pass everything, before the first full pass. */
  failed: number;
  /** Tests passed by the latest submission; null before the first. */
  lastPassed: number | null;
}

export const NO_SUBMITS: SubmitHistory = { passedBefore: false, failed: 0, lastPassed: null };

export type SubmitCount = { passed: number; total: number };

export function submitHistory(submits: readonly SubmitCount[]): SubmitHistory {
  return submits.reduce(nextHistory, NO_SUBMITS);
}

const passedAll = (submit: SubmitCount) => submit.total > 0 && submit.passed === submit.total;

export function nextHistory(history: SubmitHistory, submit: SubmitCount): SubmitHistory {
  const passed = passedAll(submit);
  return { passedBefore: history.passedBefore || passed, failed: history.failed + (passed || history.passedBefore ? 0 : 1), lastPassed: submit.passed };
}

/** Failed submissions before the first pass that make it a special celebration. */
export const PERSISTENCE_SUBMITS = 3;

export type Moment = { kind: "first-pass" } | { kind: "persistent-pass" } | { kind: "pass-again" } | { kind: "progress"; more: number };

/** The moment to show for a submission, or null to keep listening: no progress is never shown as disappointment. */
export function momentFor(history: SubmitHistory, submit: SubmitCount): Moment | null {
  if (passedAll(submit)) {
    if (history.passedBefore) return { kind: "pass-again" };
    return { kind: history.failed >= PERSISTENCE_SUBMITS ? "persistent-pass" : "first-pass" };
  }
  if (history.lastPassed !== null && submit.passed > history.lastPassed) return { kind: "progress", more: submit.passed - history.lastPassed };
  return null;
}

export const MOMENT_MS: Record<Moment["kind"], number> = { "first-pass": 3000, "persistent-pass": 4000, "pass-again": 1000, progress: 1000 };
/** The words stay a little longer than the movement, so they can be read. */
export const MOMENT_TEXT_MS = 6000;

/** `turn`: how many first passes this browser has celebrated, so the two celebrations take turns. */
export function actionFor(moment: Moment, turn: number): CompanionAction {
  if (moment.kind === "persistent-pass") return "celebrate-special";
  if (moment.kind === "first-pass") return turn % 2 === 0 ? "celebrate-1" : "celebrate-2";
  return "encourage";
}

const MOMENT_TEXT: Record<ChatLanguage, { first: string[]; persistent: string; again: string; progress: (more: number) => string }> = {
  zh: {
    first: ["全部通過！你做到了！", "漂亮！測資全部過關！"],
    persistent: "試了這麼多次都沒放棄，終於全部通過了！",
    again: "還是全部通過，很穩！",
    progress: (more) => `比上次多通過 ${more} 筆，繼續！`,
  },
  en: {
    first: ["All tests passed! You did it!", "Beautiful! Every test is green!"],
    persistent: "You kept trying and never gave up. All tests passed!",
    again: "Still all passing. Solid!",
    progress: (more) => `${more} more ${more === 1 ? "test" : "tests"} passed than last time. Keep going!`,
  },
  vi: {
    first: ["Vượt qua tất cả rồi! Bạn làm được rồi!", "Tuyệt vời! Tất cả các test đều đạt!"],
    persistent: "Bạn đã thử nhiều lần mà không bỏ cuộc. Cuối cùng cũng vượt qua tất cả!",
    again: "Vẫn đạt tất cả. Rất vững!",
    progress: (more) => `Nhiều hơn lần trước ${more} test. Tiếp tục nhé!`,
  },
};

export function momentText(moment: Moment, language: ChatLanguage, turn: number): string {
  const text = MOMENT_TEXT[language];
  switch (moment.kind) {
    case "first-pass":
      return text.first[turn % text.first.length];
    case "persistent-pass":
      return text.persistent;
    case "pass-again":
      return text.again;
    case "progress":
      return text.progress(moment.more);
  }
}

/** The companion as the solving screen needs it. */
export interface WorkspaceCompanion {
  species: SpeciesId;
  name: string;
  stage: CompanionStage;
  /** Submissions made before the page opened. */
  history: SubmitHistory;
  /** Experience this attempt gave; only after it ended. */
  gained: { label: string; points: number }[];
}
