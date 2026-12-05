/** What a teacher may use in a course prompt. No server imports: the course form shows these too. */
export type PromptKind = "assistant" | "grader";

export const PROMPT_MAX_CHARS = 12_000;

/** Placeholders the code fills in, with what each becomes. */
export const PROMPT_PLACEHOLDERS: Record<PromptKind, Record<string, string>> = {
  assistant: {
    課程名稱: "課程名稱",
    題目敘述: "題目說明",
    範例測資: "範例測資（學生看得到的）",
    講義檢索結果: "課程參考資料",
    變化題提示: "題目的變化題提示",
    老師補充: "老師對本題的補充說明",
    目前階段: "學生目前的引導階段",
    學生程式碼: "學生目前的程式碼",
    執行結果: "最近一次執行結果",
    測資結果摘要: "測資通過情形（不含隱藏測資內容）",
    作答模式: "課程模式（知識點診斷與補強）或考試模式（只引導解題）的規則；省略時系統自動附在最後",
    先前較弱的知識點: "學生在本課程先前作業較弱的知識點（只有課程模式）",
    已掌握的知識點: "學生在本課程先前作業已掌握的知識點（只有課程模式）",
  },
  grader: {
    課程名稱: "課程名稱",
    評量尺規: "五面向評量尺規",
    題目敘述: "題目說明",
    測資結果摘要: "測資通過情形（不含隱藏測資內容）",
    最終程式碼: "學生最後的程式碼",
    對話紀錄: "學生與 AI 助理的完整對話",
    編輯歷程摘要: "編輯歷程摘要",
    老師意見: "老師重改時的意見",
  },
};

/** Placeholders a prompt must keep, or the AI would not see the work it is about. */
export const REQUIRED_PLACEHOLDERS: Record<PromptKind, string[]> = {
  assistant: ["題目敘述"],
  grader: ["評量尺規", "題目敘述", "最終程式碼", "對話紀錄"],
};

export const PROMPT_LABEL: Record<PromptKind, string> = { assistant: "AI 助理 prompt", grader: "AI 評分 prompt" };
