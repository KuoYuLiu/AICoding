import type { ForeignChatLanguage } from "@/lib/ai/chat-language";
import { notInEnglish, notInVietnamese } from "@/lib/ai/guards";

export interface ProblemText {
  title: string;
  statement: string;
}

const FENCE = /```[\s\S]*?```/g;
const INLINE = /`([^`\n]+)`/g;

/** The numbers in a text, with 1,000 read as 1000. */
export function numbersIn(text: string): Set<string> {
  return new Set(text.replace(/(\d)[,，](?=\d{3}(?!\d))/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []);
}

/** Chinese text the program has to print, as the sample outputs show it. A translation must keep it as it is. */
export function requiredOutputText(statement: string, sampleOutputs: string[]): string[] {
  const runs = sampleOutputs.flatMap((output) => output.match(/[\u4e00-\u9fff]+/g) ?? []);
  return [...new Set(runs)].filter((run) => statement.includes(run));
}

/**
 * What is wrong with a translation, in words for the rewrite request; null when it can be shown.
 * A translation may never change what the student has to write: code, numbers and the text the
 * program prints must all still be there.
 */
export function translationProblem(source: ProblemText, translated: ProblemText, language: ForeignChatLanguage, sampleOutputs: string[] = []): string | null {
  const { title, statement } = translated;
  if (!title.trim() || !statement.trim()) return "題目名稱或說明是空的";
  if (!/\p{Script=Latin}/u.test(title)) return "題目名稱沒有翻譯";
  if (language === "en" ? notInEnglish(statement) : notInVietnamese(statement)) return `說明沒有完整翻譯成${language === "en" ? "英文" : "越南文"}`;

  const blocks = (source.statement.match(FENCE) ?? []).filter((block) => !statement.includes(block));
  if (blocks.length > 0) return "程式碼區塊被改動或漏掉，必須原樣保留";
  const spans = [...source.statement.replace(FENCE, "").matchAll(INLINE)].map((match) => match[1]);
  const missing = [...new Set(spans)].filter((span) => !statement.includes(`\`${span}\``));
  if (missing.length > 0) return `這些行內程式碼被改動或漏掉：${missing.map((span) => `\`${span}\``).join("、")}`;
  const outputs = requiredOutputText(source.statement, sampleOutputs).filter((text) => !statement.includes(text));
  if (outputs.length > 0) return `程式要印出的文字必須保留原文：${outputs.map((text) => `「${text}」`).join("、")}`;
  const kept = numbersIn(statement);
  const numbers = [...numbersIn(source.statement)].filter((number) => !kept.has(number));
  if (numbers.length > 0) return `這些數字漏掉了：${numbers.join("、")}`;
  return null;
}
