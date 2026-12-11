/** Chat values shared by the server and the browser. No server-only imports here. */

export const MAX_MESSAGE_CHARS = 1000;

export const GREETING = "嗨！我是這一題的 AI 助理。我不會直接給你答案，但會陪你一步步想出來。先用你自己的話告訴我：這一題要你做什麼？";

/** Self-study homework: the assistant first lists the problem's key points and checks each one. */
export const SELF_STUDY_GREETING =
  "嗨！我是這一題的 AI 助理。這門課是自學模式：開始寫程式前，我會先幫你整理這題的解題重點，一個一個確認你都會了，再陪你一步步解題。我不會直接給你答案。準備好了就跟我說一聲，或先用你自己的話告訴我：這一題要你做什麼？";

/** Sent by the platform when every hidden test passes; the first of the three reflection questions. */
export const REFLECTION_OPENER =
  "恭喜你通過所有隱藏測資！🎉 我們花幾分鐘回顧一下這一題，一共三個問題。第一個問題：請用三句話說明你的程式是怎麼解出這題的。";

/** Self-study review problem: sent when its hidden tests all pass, asking the student to put the knowledge point in words. */
export function reviewOpener(conceptName: string): string {
  return `複習題全部通過了！🎉 最後一個問題：請用一兩句話說說，「${conceptName}」是做什麼用的、這題你怎麼用上它？說完就可以按「完成複習」回到原來的題目。`;
}

export interface ChatMessageView {
  id: string;
  role: "student" | "assistant";
  content: string;
  createdAt: string;
  /** The reference material (a knowledge point id of the assignment's references) the assistant pointed to. */
  referenceId?: string | null;
}
