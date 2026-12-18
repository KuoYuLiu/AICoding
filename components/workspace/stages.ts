import type { ChatLanguage } from "@/lib/ai/chat-language";

/** The five guidance stages shared by the AI assistant and the rubric. `nameEn`／`hintEn`, `nameVi`／`hintVi`: English and Vietnamese chat modes. */
export const STAGES = [
  {
    id: 1,
    name: "題目理解",
    hint: "用自己的話說出輸入、輸出與要求",
    nameEn: "Understand the problem",
    hintEn: "Say the input, output and requirements in your own words",
    nameVi: "Hiểu đề bài",
    hintVi: "Nói đầu vào, đầu ra và yêu cầu bằng lời của bạn",
  },
  {
    id: 2,
    name: "找尋語法",
    hint: "找出需要用到的語法並說明理由",
    nameEn: "Find the syntax",
    hintEn: "Find the syntax you need and explain why",
    nameVi: "Tìm cú pháp",
    hintVi: "Tìm cú pháp cần dùng và giải thích lý do",
  },
  {
    id: 3,
    name: "組合邏輯",
    hint: "先列步驟，再寫成程式",
    nameEn: "Build the logic",
    hintEn: "List the steps first, then turn them into code",
    nameVi: "Xây dựng logic",
    hintVi: "Liệt kê các bước trước, rồi viết thành code",
  },
  {
    id: 4,
    name: "語法理解",
    hint: "解釋自己程式中的關鍵語法",
    nameEn: "Explain the syntax",
    hintEn: "Explain the key syntax in your own program",
    nameVi: "Hiểu cú pháp",
    hintVi: "Giải thích cú pháp quan trọng trong chương trình của bạn",
  },
  {
    id: 5,
    name: "學習反饋",
    hint: "測資全部通過後回顧整個過程",
    nameEn: "Reflect",
    hintEn: "Look back on the whole process after all tests pass",
    nameVi: "Nhìn lại",
    hintVi: "Nhìn lại cả quá trình sau khi vượt qua tất cả các test",
  },
] as const;

export type Stage = (typeof STAGES)[number];

/** A stage's name and hint in the chat box's language. */
export function stageText(stage: Stage, language: ChatLanguage): { name: string; hint: string } {
  if (language === "en") return { name: stage.nameEn, hint: stage.hintEn };
  if (language === "vi") return { name: stage.nameVi, hint: stage.hintVi };
  return { name: stage.name, hint: stage.hint };
}
