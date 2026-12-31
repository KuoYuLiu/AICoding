/**
 * The AI assistant's conversation language. Students pick it themselves in the chat box (English or
 * Vietnamese for international students); it is kept on the account. No server-only imports here: the browser uses it too.
 */
import { GREETING, REFLECTION_OPENER, SELF_STUDY_GREETING, reviewOpener } from "./chat-constants";

export const CHAT_LANGUAGES = ["zh", "en", "vi"] as const;
export type ChatLanguage = (typeof CHAT_LANGUAGES)[number];
/** A language other than Chinese: the platform adds its block to the prompt and checks replies are in it. */
export type ForeignChatLanguage = Exclude<ChatLanguage, "zh">;

export function isChatLanguage(value: unknown): value is ChatLanguage {
  return typeof value === "string" && (CHAT_LANGUAGES as readonly string[]).includes(value);
}

/** The language menus' entries, each in its own language. */
export const LANGUAGE_OPTIONS: { id: ChatLanguage; label: string }[] = [
  { id: "zh", label: "中文" },
  { id: "en", label: "English" },
  { id: "vi", label: "Tiếng Việt" },
];

/** The database enum (ZH／EN／VI) and the API value (zh／en／vi). */
export function chatLanguageFromDb(value: string | null | undefined): ChatLanguage {
  const language = value?.toLowerCase();
  return isChatLanguage(language) ? language : "zh";
}
export function chatLanguageToDb(language: ChatLanguage): "ZH" | "EN" | "VI" {
  return language === "en" ? "EN" : language === "vi" ? "VI" : "ZH";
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

export const GREETING_VI =
  "Chào bạn! Mình là trợ lý AI của bài này. Mình sẽ không đưa đáp án, nhưng sẽ giúp bạn tự giải từng bước. Để bắt đầu, hãy nói bằng lời của bạn: bài này yêu cầu bạn làm gì?";

export const SELF_STUDY_GREETING_VI =
  "Chào bạn! Mình là trợ lý AI của bài này. Đây là chế độ tự học: trước khi viết code, mình sẽ liệt kê các ý chính của bài và cùng bạn kiểm tra từng ý, sau đó giúp bạn giải từng bước. Mình sẽ không đưa đáp án. Khi sẵn sàng thì báo mình nhé, hoặc trước tiên hãy nói bằng lời của bạn: bài này yêu cầu bạn làm gì?";

export const REFLECTION_OPENER_VI =
  "Chúc mừng, bạn đã vượt qua tất cả các test ẩn! 🎉 Mình cùng dành vài phút nhìn lại bài này nhé. Có ba câu hỏi. Câu hỏi thứ nhất: hãy giải thích trong ba câu, chương trình của bạn giải bài này như thế nào.";

export function reviewOpenerVi(conceptName: string): string {
  return `Bạn đã vượt qua tất cả các test của bài ôn tập này! 🎉 Câu hỏi cuối cùng: trong một hai câu, "${conceptName}" dùng để làm gì, và bạn đã dùng nó ở đây như thế nào? Xong rồi thì bấm "Hoàn thành ôn tập" để quay lại bài gốc.`;
}

export const SAFE_FALLBACK_REPLY_VI =
  "Mình muốn bạn tự thử bước này! Mình chia nhỏ ra nhé: theo bạn, dòng tiếp theo trong chương trình nên làm gì? Hãy mô tả bằng lời của bạn trước.";

export const REFUSAL_REPLY_VI = "Câu này mình không trả lời được. Mình quay lại bài nhé: bạn đang bị kẹt ở bước nào?";

export const NO_REVIEW_NOTE_VI = "(Lần này mình chưa tìm được bài luyện tập phù hợp, nên mình tiếp tục luyện với bài này nhé.)";

/** The fixed messages of each language other than Chinese (Chinese ones live with the assistant). */
export const FOREIGN_TEXT: Record<
  ForeignChatLanguage,
  {
    greeting: string;
    selfStudyGreeting: string;
    reflectionOpener: string;
    reviewOpener: (conceptName: string) => string;
    safeFallback: string;
    refusal: string;
    noReviewNote: string;
    /** Stands in for a review problem's concept name that cannot be found. */
    thisConcept: string;
  }
> = {
  en: {
    greeting: GREETING_EN,
    selfStudyGreeting: SELF_STUDY_GREETING_EN,
    reflectionOpener: REFLECTION_OPENER_EN,
    reviewOpener: reviewOpenerEn,
    safeFallback: SAFE_FALLBACK_REPLY_EN,
    refusal: REFUSAL_REPLY_EN,
    noReviewNote: NO_REVIEW_NOTE_EN,
    thisConcept: "this concept",
  },
  vi: {
    greeting: GREETING_VI,
    selfStudyGreeting: SELF_STUDY_GREETING_VI,
    reflectionOpener: REFLECTION_OPENER_VI,
    reviewOpener: reviewOpenerVi,
    safeFallback: SAFE_FALLBACK_REPLY_VI,
    refusal: REFUSAL_REPLY_VI,
    noReviewNote: NO_REVIEW_NOTE_VI,
    thisConcept: "khái niệm này",
  },
};

export function greetingFor(language: ChatLanguage, selfStudy: boolean): string {
  if (language === "zh") return selfStudy ? SELF_STUDY_GREETING : GREETING;
  return selfStudy ? FOREIGN_TEXT[language].selfStudyGreeting : FOREIGN_TEXT[language].greeting;
}

export function reflectionOpenerFor(language: ChatLanguage): string {
  return language === "zh" ? REFLECTION_OPENER : FOREIGN_TEXT[language].reflectionOpener;
}

export function reviewOpenerFor(language: ChatLanguage, conceptName: string): string {
  return language === "zh" ? reviewOpener(conceptName) : FOREIGN_TEXT[language].reviewOpener(conceptName);
}

/** Every language's reflection opener: a student may switch languages during an attempt. */
export const REFLECTION_OPENERS: readonly string[] = [REFLECTION_OPENER, ...Object.values(FOREIGN_TEXT).map((text) => text.reflectionOpener)];

/** Every foreign language's fallback reply (the usage report counts them with the Chinese one). */
export const FOREIGN_FALLBACK_REPLIES: readonly string[] = Object.values(FOREIGN_TEXT).map((text) => text.safeFallback);
