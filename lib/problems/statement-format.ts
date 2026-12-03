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
  return HEADINGS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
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
  // A leading line that is just the problem title (often "# Title" or the PDF's first line).
  const firstIndex = lines.findIndex((line) => line.trim() !== "");
  if (title && firstIndex >= 0 && headingText(lines[firstIndex]) === title.trim()) lines.splice(firstIndex, 1);

  const sections = new Map<StatementSection, string[]>();
  const add = (section: StatementSection, line: string) => sections.set(section, [...(sections.get(section) ?? []), line]);
  let current: Kind = "題目敘述";
  let found = false;
  let insideFence = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) insideFence = !insideFence;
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
    if (!insideFence && LIMIT_LINE.test(line.trim())) {
      add("解題限制", line.trim());
      continue;
    }
    add(current, line);
  }
  if (!found && !sections.has("解題限制")) return tidy(lines);

  return STATEMENT_SECTIONS.flatMap((section) => {
    const body = tidy(sections.get(section) ?? []);
    return body ? [`## ${section}\n\n${body}`] : [];
  }).join("\n\n");
}
