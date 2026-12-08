/**
 * Sorts a wrong answer into a kind of mistake, so a student can tell why a hidden test failed
 * without seeing its input or expected output. Only the kind (and the first differing line)
 * leaves the server; the outputs themselves never do.
 */
export type MismatchKind =
  /** The program printed nothing. */
  | "no_output"
  /** Same words and numbers; only spaces or blank lines differ. */
  | "whitespace"
  /** Same text apart from upper and lower case. */
  | "letter_case"
  /** Every number rounds to the expected one: too many or too few decimal places (e.g. 97.88000000000001 for 97.9). */
  | "decimal_places"
  /** Same layout and words, but some number is really different. */
  | "numbers_differ"
  /** More lines than expected. */
  | "extra_lines"
  /** Fewer lines than expected. */
  | "missing_lines"
  /** Anything else. */
  | "content";

export interface Mismatch {
  kind: MismatchKind;
  /** 1-based line of the first difference (after ignoring trailing spaces); null when nothing was printed or both outputs are one line. */
  firstDiffLine: number | null;
}

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const NUMBER_SPLIT = /([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/;

function lines(text: string): string[] {
  const trimmed = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd();
  return trimmed === "" ? [] : trimmed.split("\n");
}

/** Words and numbers in order; numbers are split out of words such as 「77.0度」. */
function tokens(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => word.split(NUMBER_SPLIT).filter(Boolean));
}

function decimalsOf(token: string): number {
  const match = /\.(\d+)/.exec(token.replace(/[eE].*$/, ""));
  return match ? match[1].length : 0;
}

/** True when the student's number, rounded to the expected number's decimal places, is the expected number. */
function roundsTo(actual: string, expected: string): boolean {
  const a = Number(actual);
  const e = Number(expected);
  if (!Number.isFinite(a) || !Number.isFinite(e)) return false;
  if (a === e) return true;
  const places = decimalsOf(expected);
  // Half a unit in the last expected place, with room for binary rounding (97.85 stored as 97.8499999…).
  const half = 0.5 * 10 ** -places;
  return Math.abs(a - e) <= half + 1e-9 * Math.max(1, Math.abs(e));
}

/** Call only for a wrong answer: the outputs differ under the judge's own comparison. */
export function diagnoseMismatch(actual: string, expected: string): Mismatch {
  const actualLines = lines(actual);
  const expectedLines = lines(expected);
  if (actualLines.length === 0) return { kind: "no_output", firstDiffLine: null };

  let firstDiff = actualLines.findIndex((line, index) => line !== expectedLines[index]);
  if (firstDiff === -1) firstDiff = actualLines.length;
  // A line number only helps when there is more than one line.
  const firstDiffLine = actualLines.length > 1 || expectedLines.length > 1 ? firstDiff + 1 : null;

  const actualTokens = tokens(actual);
  const expectedTokens = tokens(expected);
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((token, index) => token === b[index]);
  if (same(actualTokens, expectedTokens)) return { kind: "whitespace", firstDiffLine };
  if (same(actualTokens.map((t) => t.toLowerCase()), expectedTokens.map((t) => t.toLowerCase()))) {
    return { kind: "letter_case", firstDiffLine };
  }

  if (actualTokens.length === expectedTokens.length) {
    let layoutMatches = true;
    let allRound = true;
    actualTokens.forEach((token, index) => {
      const other = expectedTokens[index];
      if (token === other) return;
      if (NUMBER.test(token) && NUMBER.test(other)) {
        if (!roundsTo(token, other)) allRound = false;
      } else {
        layoutMatches = false;
      }
    });
    if (layoutMatches) return { kind: allRound ? "decimal_places" : "numbers_differ", firstDiffLine };
  }

  if (actualLines.length > expectedLines.length) return { kind: "extra_lines", firstDiffLine };
  if (actualLines.length < expectedLines.length) return { kind: "missing_lines", firstDiffLine };
  return { kind: "content", firstDiffLine };
}

/** Short Traditional Chinese descriptions, shared by the result panel and the AI assistant's status. */
export const MISMATCH_TEXT: Record<MismatchKind, { title: string; hint: string }> = {
  no_output: { title: "沒有輸出", hint: "程式沒有印出任何東西。檢查是不是忘了印出結果，或印出的程式碼沒有被執行到。" },
  whitespace: { title: "空白或空行不同", hint: "文字和數字都對了，只差空白、對齊或空行。對照題目要求的輸出格式。" },
  letter_case: { title: "英文大小寫不同", hint: "內容對了，只差英文大小寫。對照題目要求的輸出。" },
  decimal_places: {
    title: "小數位數不同",
    hint: "數字算得差不多對，但印出來的小數位數和要求不同（例如多印了一長串小數）。看看題目要求印到小數第幾位，再想想怎麼控制輸出的位數。",
  },
  numbers_differ: { title: "數值不同", hint: "輸出的格式對了，但有數字算出來不一樣。檢查計算公式、運算順序或型別轉換。" },
  extra_lines: { title: "輸出行數太多", hint: "印出的行數比預期多。檢查是不是多印了提示文字、除錯用的輸出，或迴圈多跑了。" },
  missing_lines: { title: "輸出行數太少", hint: "印出的行數比預期少。檢查是不是有情況沒處理到，或迴圈提早結束。" },
  content: { title: "輸出內容不同", hint: "輸出和預期不一樣。想想有哪些特殊情況還沒考慮到，例如最小值、最大值或 0，再用「執行」自己測試看看。" },
};
