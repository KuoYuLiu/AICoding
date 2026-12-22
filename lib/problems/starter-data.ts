/**
 * Data a problem spells out in its statement (a Morse code table, a price list, a built-in array), as
 * code the student can start from instead of typing it all in. Used by starter-code.ts.
 */

/** Words that say the data is given to the program, not an illustration. */
const GIVEN = /內建|已有|已知|提供|給定|程式[裡中]|有一個|有[^，。]{0,4}(字典|陣列|串列|清單|元組)|字典|對照|對應|編碼|密碼表|價目表|代碼表/;
const ILLUSTRATION = /例如|譬如|比如|像是|同學|觀察|表示|印出|輸出|輸入/;

const LITERAL_REST = /^(?:[\s\d.,:+\-()[\]{}]|True|False|None|true|false)*$/;
const STRINGS = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g;

/** Only strings, numbers and brackets, with at least two items: data, not an expression. */
const isData = (literal: string) => literal.includes(",") && LITERAL_REST.test(literal.replace(STRINGS, "0"));

/** The clause before `index`, which says what the span after it is. */
const clauseBefore = (text: string, index: number) => text.slice(0, index).split(/[。；\n]/).at(-1) ?? "";

const isPython = (languageId: string) => languageId === "python-3";
const inClass = (languageId: string) => languageId === "java" || languageId === "csharp";

const isNumber = (value: string) => /^-?\d+(\.\d+)?$/.test(value);
/** A number with leading zeros (a phone or product code) must stay text. */
const isPlainNumber = (value: string) => isNumber(value) && !/^-?0\d/.test(value);
const quote = (value: string) => JSON.stringify(value);

/** Items on lines of at most about 60 characters, which fit the editor column on a laptop. */
function wrapped(open: string, items: string[], close: string, indent = "    "): string {
  const single = `${open}${items.join(", ")}${close}`;
  if (single.length <= 60) return single;
  const lines: string[] = [];
  let line = "";
  for (const item of items) {
    if (line && indent.length + line.length + item.length + 3 > 60) {
      lines.push(line);
      line = "";
    }
    line += `${line ? " " : ""}${item},`;
  }
  // C-family initialisers and Python literals both allow a trailing comma.
  return `${open}\n${[...lines, line].map((text) => indent + text).join("\n")}\n${close}`;
}

function arrayCode(name: string, values: string[], languageId: string): string {
  const numbers = values.every(isPlainNumber);
  // Single letters as characters: compared directly with the characters of the input.
  const letters = !numbers && values.every((value) => /^[A-Za-z0-9]$/.test(value));
  const items = numbers ? values : letters ? values.map((value) => `'${value}'`) : values.map(quote);
  const type = numbers ? (values.some((value) => value.includes(".")) ? "double" : "int") : letters ? "char" : "text";
  if (languageId === "java") return wrapped(`static ${type === "text" ? "String" : type}[] ${name} = {`, items, "};");
  if (languageId === "csharp") return wrapped(`static ${type === "text" ? "string" : type}[] ${name} = {`, items, "};");
  return wrapped(`${type === "text" ? "const char *" : `${type} `}${name}[] = {`, items, "};");
}

/** A table as code: a dictionary in Python, two arrays in the same order elsewhere. */
function tableCode(pairs: [string, string][], languageId: string): string {
  const keys = pairs.map(([key]) => key);
  const values = pairs.map(([, value]) => value);
  if (!isPython(languageId)) return `${arrayCode("keys", keys, languageId)}\n${arrayCode("values", values, languageId)}`;
  const asCode = (all: string[]) => (all.every(isPlainNumber) ? all : all.map(quote));
  const [keyCode, valueCode] = [asCode(keys), asCode(values)];
  return wrapped("table = {", keyCode.map((key, index) => `${key}: ${valueCode[index]}`), "}");
}

/** Literals in inline code: `price = {"tea": 30, …}`, `{"小明": "0912", …}`, `int a[] = {1, 2, 3};`. */
function literals(text: string, languageId: string): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(/`([^`\n]+)`/g)) {
    const before = clauseBefore(text, match.index);
    if (!GIVEN.test(before) || ILLUSTRATION.test(before)) continue;
    const span = match[1].trim();
    if (isPython(languageId)) {
      const parts = /^(?:([A-Za-z_]\w*)\s*=\s*)?([[{(][\s\S]*[\]})])$/.exec(span);
      if (parts && isData(parts[2])) found.push(`${parts[1] ?? "data"} = ${parts[2]}`);
      continue;
    }
    const named = /^(?:static\s+)?((?:const\s+)?\w+[\s*]*(?:\[\])*\s*\w+\s*(?:\[\d*\])*\s*=\s*)(\{[\s\S]*\})\s*;?$/.exec(span);
    if (named && isData(named[2])) found.push(`${inClass(languageId) ? "static " : ""}${named[1]}${named[2]};`);
    else if (/^\{[^{}]*\}$/.test(span) && isData(span)) {
      const items = span.slice(1, -1).match(/"(?:[^"\\]|\\.)*"|[^,\s]+/g) ?? [];
      found.push(arrayCode("data", items.map((item) => (item.startsWith('"') ? (JSON.parse(item) as string) : item)), languageId));
    }
  }
  return found;
}

const KEY = String.raw`(?:\x60([^\x60\n]{1,12})\x60|["“]?([A-Za-z0-9]{1,12}|[\u3400-\u9fff]{1,8})["”]?)`;
const CODED = String.raw`\s*[=:：→]?\s*\x60([^\x60\n]{1,30})\x60`;
const PLAIN_NUMBER = String.raw`(?:\s*[=:：→]\s*|\s+)(-?\d+(?:\.\d+)?)(?:\s*元)?(?![\w.])`;
const PLAIN_TEXT = String.raw`[ \t]*[=:：→][ \t]*([^\s\x60、，,;；。()（）|]{1,20})`;
const PAIR = String.raw`${KEY}(?:${CODED}|${PLAIN_NUMBER}|${PLAIN_TEXT})`;
const SEPARATOR = String.raw`(?:\s*[、，,;；]\s*|[ \t]*\n+[ \t]*(?:[-*+]\s+)?)`;
const TABLE = new RegExp(`${PAIR}(?:${SEPARATOR}${PAIR}){2,}`, "g");

/** This many pairs is a table even when no word nearby says so. */
const SURE_PAIRS = 8;

function usablePairs(pairs: [string, string][], before: string): boolean {
  const keys = new Set(pairs.map(([key]) => key));
  if (pairs.length < 3 || keys.size !== pairs.length || ILLUSTRATION.test(before)) return false;
  // 「偶數印 `even`」 says what to print and 「移入加 1」 what to do; neither is a table.
  if (pairs.some(([key]) => /[印為是加減乘除到]$/.test(key))) return false;
  return pairs.length >= SURE_PAIRS || GIVEN.test(before);
}

/** Tables written as text: "A `.-`、B `-...`", "A=10, B=11", "蘋果 30、香蕉 15", one pair a line, or a two-column Markdown table. */
function tables(text: string, languageId: string): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(TABLE)) {
    const pairs = [...match[0].matchAll(new RegExp(PAIR, "g"))].map((pair): [string, string] => [pair[1] ?? pair[2], pair[3] ?? pair[4] ?? pair[5]]);
    if (usablePairs(pairs, introduction(text, match.index))) found.push(tableCode(pairs, languageId));
  }
  for (const match of text.matchAll(/^[ \t]*\|[^\n]*\|[ \t]*\n[ \t]*\|[\s:|-]+\|[ \t]*\n((?:[ \t]*\|[^\n]*\|[ \t]*(?:\n|$))+)/gm)) {
    const rows = match[1].trim().split("\n").map((row) => row.trim().slice(1, -1).split("|").map((cell) => cell.trim().replace(/^`(.*)`$/, "$1")));
    if (!rows.every((row) => row.length === 2 && row[0] && row[1])) continue;
    const pairs = rows.map((row): [string, string] => [row[0], row[1]]);
    if (usablePairs(pairs, headingLine(text, match.index))) found.push(tableCode(pairs, languageId));
  }
  return found;
}

/** What comes before a list: its own clause, or the line above when it starts a line (with or without a bullet). */
function introduction(text: string, index: number): string {
  const lineStart = text.lastIndexOf("\n", index - 1) + 1;
  if (/^\s*(?:[-*+]\s*)?$/.test(text.slice(lineStart, index))) return headingLine(text, lineStart);
  return clauseBefore(text, index);
}

/** The last line with text before `index`: what introduces a table that starts on its own line. */
function headingLine(text: string, index: number): string {
  return text.slice(0, index).trimEnd().split("\n").at(-1) ?? "";
}

/** The data the prose gives, as code; empty when it gives none. */
export function dataDefinitions(prose: string, languageId: string): string[] {
  const all = [...literals(prose, languageId), ...tables(prose.replace(/`[^`\n]*[{[(][^`\n]*`/g, "。"), languageId)];
  // Names would clash: with several unnamed pieces only the author can say what each is.
  const names = all.map((code) => /(\w+)\s*(?:\[\d*\]\s*)*=/.exec(code)?.[1]);
  return all.filter((_, index) => names.indexOf(names[index]) === index);
}

/** Java and C# need a class around the data: a program that compiles, with an empty main. */
export function wrapInMain(fields: string[], languageId: string): string {
  const body = fields.join("\n").replace(/^(?=.)/gm, "    ");
  return languageId === "java"
    ? `public class Main {\n${body}\n\n    public static void main(String[] args) {\n        \n    }\n}`
    : `class Program\n{\n${body}\n\n    static void Main()\n    {\n        \n    }\n}`;
}
