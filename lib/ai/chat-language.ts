/**
 * The AI assistant's conversation language. Students pick it themselves in the chat box (English for
 * international students); it is kept on the account. No server-only imports here: the browser uses it too.
 */
import { GREETING, REFLECTION_OPENER, SELF_STUDY_GREETING, reviewOpener } from "./chat-constants";

export const CHAT_LANGUAGES = ["zh", "en"] as const;
export type ChatLanguage = (typeof CHAT_LANGUAGES)[number];

export function isChatLanguage(value: unknown): value is ChatLanguage {
  return typeof value === "string" && (CHAT_LANGUAGES as readonly string[]).includes(value);
}

/** The database enum (ZH／EN) and the API value (zh／en). */
export function chatLanguageFromDb(value: string | null | undefined): ChatLanguage {
  return value === "EN" ? "en" : "zh";
}
export function chatLanguageToDb(language: ChatLanguage): "ZH" | "EN" {
  return language === "en" ? "EN" : "ZH";
}

export const GREETING_EN =
  "Hi! I'm the AI assistant for this problem. I won't give you the answer, but I'll help you work it out step by step. To start, tell me in your own words: what does this problem ask you to do?";

export const SELF_STUDY_GREETING_EN =
  "Hi! I'm the AI assistant for this problem. This is self-study mode: before you start coding, I'll list the key points of this problem and check them with you one by one, then help you solve it step by step. I won't give you the answer. Tell me when you're ready, or first tell me in your own words: what does this problem ask you to do?";

export const REFLECTION_OPENER_EN =
  "Congratulations, you passed all the hidden tests! 🎉 Let's take a few minutes to look back on this problem. There are three questions. First question: in three sentences, explain how your program solves this problem.";

export function reviewOpenerEn(conceptName: string): string {
  return `You passed all the tests of this review problem! 🎉 One last question: in a sentence or two, what is "${conceptName}" used for, and how did you use it here? When you're done, press "Finish review" to go back to the original problem.`;
}

/** Shown when even the rewritten reply fails the output check. */
export const SAFE_FALLBACK_REPLY_EN =
  "I'd like you to try this step yourself! Let's make it smaller: what do you think the next line of your program should do? Describe it in your own words first.";

/** Shown when the model refuses or returns nothing. */
export const REFUSAL_REPLY_EN = "I can't answer that one. Let's get back to the problem: which step are you stuck on?";

/** Added when a review problem was promised but none could be given. */
export const NO_REVIEW_NOTE_EN = "(I couldn't find a suitable practice problem this time, so let's keep practising on this one.)";

export function greetingFor(language: ChatLanguage, selfStudy: boolean): string {
  if (language === "en") return selfStudy ? SELF_STUDY_GREETING_EN : GREETING_EN;
  return selfStudy ? SELF_STUDY_GREETING : GREETING;
}

export function reflectionOpenerFor(language: ChatLanguage): string {
  return language === "en" ? REFLECTION_OPENER_EN : REFLECTION_OPENER;
}

export function reviewOpenerFor(language: ChatLanguage, conceptName: string): string {
  return language === "en" ? reviewOpenerEn(conceptName) : reviewOpener(conceptName);
}

/** Either language's reflection opener: a student may switch languages during an attempt. */
export const REFLECTION_OPENERS: readonly string[] = [REFLECTION_OPENER, REFLECTION_OPENER_EN];
