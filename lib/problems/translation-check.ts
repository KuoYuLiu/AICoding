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

const HAN = /[\u3400-\u9fff]+/g;
const QUOTED = /`[^`\n]+`|「[^」\n]+」|"[^"\n]+"/g;
const hanRuns = (text: string) => text.match(HAN) ?? [];

/**
 * Chinese in the statement that the program really prints or reads, so a translation must keep it.
 * The rest, such as `戶名 餘額` for "owner and balance", only names what goes there and is translated.
 * `testTexts` (every test's input and output) is only compared with here; what is returned is always
 * text of the statement itself.
 */
export function literalText(statement: string, testTexts: string[]): string[] {
  const tested = new Set(testTexts.flatMap(hanRuns));
  const quoted = new Set((statement.match(QUOTED) ?? []).flatMap(hanRuns));
  const literal = new Set([...tested].filter((run) => quoted.has(run) || (run.length > 1 && statement.includes(run))));
  // `答案是` when the output reads 答案是偶數: part of a longer text the statement does not spell out.
  const unspelled = [...tested].filter((run) => !statement.includes(run));
  for (const run of quoted) if (unspelled.some((text) => text.includes(run))) literal.add(run);
  return [...literal];
}

/**
 * What is wrong with a translation, in words for the rewrite request; null when it can be shown.
 * A translation may never change what the student has to write: code, numbers and the text the
 * program prints must all still be there, and no other Chinese is left for the reader to guess at.
 */
export function translationProblem(source: ProblemText, translated: ProblemText, language: ForeignChatLanguage, literals: string[] = []): string | null {
  const { title, statement } = translated;
  if (!title.trim() || !statement.trim()) return "題目名稱或說明是空的";
  if (!/\p{Script=Latin}/u.test(title)) return "題目名稱沒有翻譯";
  if (language === "en" ? notInEnglish(statement) : notInVietnamese(statement)) return `說明沒有完整翻譯成${language === "en" ? "英文" : "越南文"}`;

  const blocks = (source.statement.match(FENCE) ?? []).filter((block) => !statement.includes(block));
  if (blocks.length > 0) return "程式碼區塊被改動或漏掉，必須原樣保留";
  const spans = [...source.statement.replace(FENCE, "").matchAll(INLINE)].map((match) => match[1]);
  const missing = [...new Set(spans)].filter((span) => hanRuns(span).length === 0 && !statement.includes(`\`${span}\``));
  if (missing.length > 0) return `這些行內程式碼被改動或漏掉：${missing.map((span) => `\`${span}\``).join("、")}`;
  const lost = literals.filter((text) => !statement.includes(text));
  if (lost.length > 0) return `程式要印出或讀入的文字必須保留原文：${lost.map((text) => `「${text}」`).join("、")}`;
  const left = [...new Set(hanRuns(statement.replace(FENCE, "")))].filter((run) => !literals.some((text) => text.includes(run) || run.includes(text)));
  if (left.length > 0) return `這些中文是說明或欄位名稱，不是要印出的文字，要翻譯：${left.map((text) => `「${text}」`).join("、")}`;
  const kept = numbersIn(statement);
  const numbers = [...numbersIn(source.statement)].filter((number) => !kept.has(number));
  if (numbers.length > 0) return `這些數字漏掉了：${numbers.join("、")}`;
  return null;
}
