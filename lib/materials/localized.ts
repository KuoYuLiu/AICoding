import type { ChatLanguage, ForeignChatLanguage } from "@/lib/ai/chat-language";
import type { BuiltinMaterial } from "./source";

/** A material with its English and Vietnamese versions, when the platform has them. */
export interface TranslatableMaterial extends BuiltinMaterial {
  translations?: Partial<Record<ForeignChatLanguage, BuiltinMaterial>>;
}

/** The version to show; `language` is the one it is written in. */
export interface ShownMaterial extends BuiltinMaterial {
  language?: ChatLanguage;
}

/** The material in the language the student reads problems in; Chinese when there is no such version. */
export function localizeMaterial({ translations, ...material }: TranslatableMaterial, language: ChatLanguage): ShownMaterial {
  const version = language === "zh" ? undefined : translations?.[language];
  return version ? { ...version, language } : { ...material, language: "zh" };
}

/** HTML `lang` of each reading language. */
export const HTML_LANG: Record<ChatLanguage, string> = { zh: "zh-Hant", en: "en", vi: "vi" };

/** The fixed text around the materials. */
export const MATERIAL_TEXT: Record<ChatLanguage, Record<"heading" | "intro" | "courseIntro" | "label" | "open" | "further" | "readLater" | "newTab" | "close", string>> = {
  zh: {
    heading: "作業參考教材",
    intro: "依這份作業用到的知識點整理的重點講義與官方文件。卡住時點開讀一讀，AI 助理也會在適合的時候推薦你看哪一份。",
    courseIntro: "依每份作業用到的知識點整理的重點講義與官方文件，解題畫面也看得到。",
    label: "參考教材",
    open: "點開閱讀",
    further: "延伸閱讀",
    readLater: "作答中開啟新分頁會算離開畫面，請在作答前或作答後再看。",
    newTab: "（在新分頁開啟）",
    close: "關閉",
  },
  en: {
    heading: "Reference materials",
    intro: "Short notes and official documentation on the topics this assignment uses. Open one when you are stuck; the AI assistant will also suggest one when it helps.",
    courseIntro: "Short notes and official documentation on the topics each assignment uses. You can also read them while solving a problem.",
    label: "Reference material",
    open: "Open to read",
    further: "Further reading",
    readLater: "Opening a new tab while you are working counts as leaving the page. Please read these before or after you work on the problem.",
    newTab: "(opens in a new tab)",
    close: "Close",
  },
  vi: {
    heading: "Tài liệu tham khảo",
    intro: "Ghi chú ngắn và tài liệu chính thức về các kiến thức dùng trong bài tập này. Hãy mở ra đọc khi bị mắc; trợ lý AI cũng sẽ gợi ý tài liệu phù hợp khi cần.",
    courseIntro: "Ghi chú ngắn và tài liệu chính thức về các kiến thức dùng trong từng bài tập. Bạn cũng có thể đọc khi đang giải bài.",
    label: "Tài liệu tham khảo",
    open: "Bấm để đọc",
    further: "Đọc thêm",
    readLater: "Mở thẻ mới trong lúc làm bài sẽ bị tính là rời khỏi trang. Hãy đọc trước hoặc sau khi làm bài.",
    newTab: "(mở trong thẻ mới)",
    close: "Đóng",
  },
};
