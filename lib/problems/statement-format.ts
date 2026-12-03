/**
 * Turns an imported problem statement (from a DOMjudge / ICPC package: Markdown, HTML, PDF text or
 * LaTeX) into Markdown sections that read well: 題目敘述, 解題限制, 輸入說明, 輸出說明 and 提示.
 * Sample input and output are dropped, because the problem's sample test cases are shown on their own.
 * Section headings are recognised by common English and Chinese names; text it cannot place stays
 * where it is, so the teacher can still fix it in the form.
 */

export const STATEMENT_SECTIONS = ["題目敘述", "解題限制", "輸入說明", "輸出說明", "提示"] as const;
export type StatementSection = (typeof STATEMENT_SECTIONS)[number];
type Kind = StatementSection | "sample";

const HEADINGS: [RegExp, Kind][] = [
  [/^(sample|example)s?(\s*(input|output|in|out))?(\s*#?\s*\d+)?$/i, "sample"],
  [/^((範例|樣例|範例測資|測資範例)\s*(輸入|輸出)?|(輸入|輸出)\s*(範例|樣例))(\s*[0-9一二三四五六七八九十]+)?$/, "sample"],
  [/^(input|input format|input specification|輸入|輸入說明|輸入格式|輸入描述)$/i, "輸入說明"],
  [/^(output|output format|output specification|輸出|輸出說明|輸出格式|輸出描述)$/i, "輸出說明"],
  [/^(constraints?|limits?|limitations?|bounds|subtasks?|限制|解題限制|資料範圍|數據範圍|限制條件|條件限制|測資限制)$/i, "解題限制"],
  [/^(description|problem|problem description|problem statement|statement|task|題目|題目敘述|題目描述|題目說明|問題描述|題目內容)$/i, "題目敘述"],
  [/^(notes?|hints?|explanation|remarks?|提示|備註|附註|補充說明)$/i, "提示"],
];

/** Longer headings that end with a section name, such as 「計算規則與解題限制」. */
const HEADING_ENDINGS: [RegExp, Kind][] = [
  [/(範例輸入|範例輸出|輸入範例|輸出範例)(\s*[0-9一二三四五六七八九十]+)?$/, "sample"],
  [/輸入(說明|格式|描述)$/, "輸入說明"],
  [/輸出(說明|格式|描述)$/, "輸出說明"],
  [/(限制|資料範圍|數據範圍)$/, "解題限制"],
  [/(題目敘述|題目描述|題目說明|問題描述)$/, "題目敘述"],
];

/** Lines such as "Time limit: 1 second" belong with the constraints. */
const LIMIT_LINE = /^(time limit|memory limit|時間限制|記憶體限制|執行時間限制)\s*[:：]?/i;

/** The heading text of a line, without Markdown marks, bold, numbering or a trailing colon. */
function headingText(line: string): string {
  return line
    .trim()
    .replace(/^#{1,6}\s*/, "")
    .replace(/^\*\*(.+)\*\*$/, "$1")
    .replace(/^[（(]?[0-9一二三四五六七八九十]+[)）.、]\s*/, "")
    .replace(/\s*[:：]\s*$/, "")
    .trim();
}

function kindOf(line: string): Kind | null {
  const text = headingText(line);
  if (!text || text.length > 30) return null;
  const exact = HEADINGS.find(([pattern]) => pattern.test(text))?.[1];
  if (exact) return exact;
  // A short line without sentence punctuation that ends with a section name.
  if (text.length > 15 || /[，。、；！？,.;!?]/.test(text)) return null;
  return HEADING_ENDINGS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

/** A short title line in the other script: Latin under a Chinese title, or Chinese under a Latin one. */
function isTranslatedTitle(line: string, title: string): boolean {
  const text = line.trim();
  if (!text || text.length > 40 || kindOf(text) || /[，。：；,.:;!?！？]/.test(text)) return false;
  const latin = (value: string) => /^[A-Za-z0-9 '’&\-]+$/.test(value);
  return CJK.test(title) ? latin(text) : !latin(text) && CJK.test(text) && text.length <= 15;
}

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
/** Whether a line break must stay visible: after a full stop or colon, or around a limit line. */
function endsBlock(previous: string, next: string): boolean {
  if (/^\s*([-*+]|\d+[.)]|\|)/.test(next) && /^\s*([-*+]|\d+[.)]|\|)/.test(previous)) return false;
  return /[。！？：.!?:]$/.test(previous.trimEnd()) || LIMIT_LINE.test(previous.trim()) || LIMIT_LINE.test(next.trim());
}

/** Punctuation inside a Chinese sentence, after which a PDF line break is only a wrap. */
const CJK_INNER_PUNCTUATION = /[，、；：「『（]/;
const LATIN_START = /[A-Za-z0-9$(]/;

/**
 * How to rejoin a PDF line break inside a Chinese sentence: "" between Chinese characters, " " between
 * Chinese and a Latin word or number, or null to keep the break (after a full stop, or between Latin
 * lines, where Markdown already joins them).
 */
function wrapJoin(previous: string, next: string): string | null {
  const last = previous.trimEnd().slice(-1);
  const first = next.trimStart().charAt(0);
  if (!last || !first || LIMIT_LINE.test(previous.trim()) || LIMIT_LINE.test(next.trim())) return null;
  const lastCjk = CJK.test(last) || CJK_INNER_PUNCTUATION.test(last);
  if (lastCjk && CJK.test(first)) return "";
  if ((CJK.test(last) && LATIN_START.test(first)) || (/[A-Za-z0-9)]/.test(last) && CJK.test(first))) return " ";
  return null;
}

/** "輸入說明：一行一個整數" — a heading with its text on the same line (needs a colon). */
function inlineHeading(line: string): { kind: Kind; rest: string } | null {
  const match = /^\s*([^:：]{1,20})[:：]\s*(\S.*)$/.exec(line);
  if (!match) return null;
  const kind = kindOf(match[1]);
  return kind ? { kind, rest: match[2] } : null;
}

/** LaTeX from a problemtools package: section commands become heading lines, sample tables go. */
export function latexToText(tex: string): string {
  return tex
    .replace(/%.*$/gm, "")
    .replace(/\\problemname\{[^}]*\}/g, "")
    .replace(/\\(sub)*section\*?\{([^}]*)\}/g, "\n$2\n")
    .replace(/\\sampletable\{[^}]*\}\{[^}]*\}/g, "")
    .replace(/\\illustration\{[^}]*\}\{[^}]*\}\{[^}]*\}/g, "")
    .replace(/^\s*\\(begin|end)\{[^}]*\}\s*$/gm, "")
    .replace(/\\(textbf|textit|emph|texttt)\{([^}]*)\}/g, "$2")
    .replace(/\\\\\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** HTML to plain text with each heading and block on its own line; sample tables are dropped. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<table[^>]*class="[^"]*sample[^"]*"[\s\S]*?<\/table>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<(h[1-6]|p|div|li|pre|tr|table)\b[^>]*>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|pre|tr|table)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function tidy(lines: string[]): string {
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Splits a statement into the sections above, in that order, each under a "## " heading, and drops
 * sample sections. A first line that only repeats the title is dropped. When no heading is found the
 * text is returned as it was (apart from the title line), since there is nothing to go on.
 */
export function formatStatement(raw: string, title?: string): string {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  // The problem title near the top (often "# Title", or a PDF's banner lines followed by the title):
  // drop it and the banner lines above it.
  if (title) {
    const wanted = title.trim().toLowerCase();
    const top = lines.flatMap((line, index) => (line.trim() ? [index] : [])).slice(0, 6);
    const titleAt = top.filter((index) => headingText(lines[index]).toLowerCase() === wanted).at(-1);
    if (titleAt !== undefined) {
      lines.splice(0, titleAt + 1);
      // A translated title right below it ("好友聚餐分帳" then "Split the Bill").
      const next = lines.findIndex((line) => line.trim() !== "");
      if (next >= 0 && next <= 1 && isTranslatedTitle(lines[next], wanted)) lines.splice(0, next + 1);
    }
  }

  const sections = new Map<StatementSection, string[]>();
  const add = (section: StatementSection, line: string) => {
    const body = sections.get(section) ?? [];
    const previous = body.at(-1);
    // Rejoin a Chinese sentence that a PDF broke across lines, so it renders without a stray space.
    const join = previous !== undefined && !insideFence && !/^\s*([-*+]|\d+[.)]|#|\|)/.test(line) ? wrapJoin(previous, line) : null;
    if (previous !== undefined && join !== null) body[body.length - 1] = previous.trimEnd() + join + line.trimStart();
    else {
      // Markdown runs single-newline lines together; a line that ends a sentence, or a limit line,
      // gets a blank line after it so each shows on its own line.
      if (previous !== undefined && previous.trim() !== "" && line.trim() !== "" && !insideFence && endsBlock(previous, line)) body.push("");
      body.push(line);
    }
    sections.set(section, body);
  };
  let current: Kind = "題目敘述";
  let found = false;
  let insideFence = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) insideFence = !insideFence;
    // "時間限制：2 秒" is a constraint, not a heading (it ends with 限制).
    if (!insideFence && current !== "sample" && LIMIT_LINE.test(line.trim())) {
      add("解題限制", line.trim());
      continue;
    }
    const heading = insideFence ? null : kindOf(line);
    if (heading) {
      current = heading;
      found = true;
      continue;
    }
    const inline = insideFence ? null : inlineHeading(line);
    if (inline) {
      current = inline.kind;
      found = true;
      if (current !== "sample") add(current, inline.rest);
      continue;
    }
    if (current === "sample") continue;
    add(current, line);
  }
  if (!found && !sections.has("解題限制")) return tidy(lines);

  return STATEMENT_SECTIONS.flatMap((section) => {
    const body = tidy(sections.get(section) ?? []);
    return body ? [`## ${section}\n\n${body}`] : [];
  }).join("\n\n");
}
