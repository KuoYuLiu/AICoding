/**
 * The code a problem hands out, put in the student's editor when they open it. An author can write it
 * in the problem form (`Problem.starterCode`); otherwise it is read from the statement: its code
 * blocks in the problem's language, or else the declarations it gives inline (`struct Point {…}`,
 * `int square(int x)`) and the data it spells out (a code table, a price list; starter-data.ts). Pure functions, also used in the browser by the problem form.
 */

import { dataDefinitions, wrapInMain } from "./starter-data";

const FENCE_TAGS: Record<string, string[]> = {
  "python-3": ["python", "python3", "py"],
  "c-gcc": ["c"],
  "cpp-gpp": ["cpp", "c++", "cc", "cxx", "c"],
  java: ["java"],
  csharp: ["csharp", "cs", "c#"],
};

/** Input and output formats, samples and hints: code there is an illustration, not something to start from. */
const SKIPPED_SECTION = /輸入|輸出|範例|樣例|提示|備註|sample|example|input|output|hint|note/i;

const PYTHON_CODE = /^\s*((def|class|for|while|if|elif|else|try|except|with)\b.*:\s*(#.*)?$|(from\s+\w[\w.]*\s+)?import\s+\w|print\(|\w+\s*=\s*.*\binput\()/m;
const C_FAMILY_CODE = /^\s*#\s*include\b|^\s*(using|import|package)\s+[\w.]+\s*;|[;{]\s*(\/\/.*)?$/m;

const isPython = (languageId: string) => languageId === "python-3";

/** The statement without the skipped sections. Headings inside code blocks (Python comments) are not headings. */
function usableText(statement: string): string {
  const kept: string[] = [];
  let skipping = false;
  let fenced = false;
  for (const line of statement.replace(/\r\n?/g, "\n").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^\s*#{1,6}\s+(.*)$/.exec(line);
    if (heading) skipping = SKIPPED_SECTION.test(heading[1]);
    if (!skipping) kept.push(line);
  }
  return kept.join("\n");
}

function fencedCode(text: string, languageId: string): string[] {
  const blocks: string[] = [];
  for (const match of text.matchAll(/^[ \t]*(```|~~~)[ \t]*([^\s`]*)[^\n]*\n([\s\S]*?)^[ \t]*\1[ \t]*$/gm)) {
    const tag = match[2].toLowerCase();
    const code = match[3].replace(/\s+$/, "");
    if (!code.trim()) continue;
    // Without a language the block may be sample output or a picture made of characters.
    const isCode = tag ? (FENCE_TAGS[languageId] ?? [languageId]).includes(tag) : (isPython(languageId) ? PYTHON_CODE : C_FAMILY_CODE).test(code);
    if (isCode) blocks.push(code);
  }
  return blocks;
}

const C_TYPE = String.raw`(?:(?:const|static|unsigned|signed|struct\s+\w+|enum\s+\w+|void|int|char|long|short|float|double|bool|size_t|(?:std::)?string|(?:std::)?vector<[\w\s:<>*]+>)[\s*&]+)+`;
const C_FUNCTION = new RegExp(String.raw`^${C_TYPE}\w+\s*\(\s*(?:void|${C_TYPE}\w*(?:\[\w*\])*(?:\s*,\s*${C_TYPE}\w*(?:\[\w*\])*)*)?\s*\)$`);
const TYPE_DEFINITION = /^(?:(?:public|static|final|abstract|sealed|typedef)\s+)*(?:struct|class|interface|enum|union)\b[^{}]*\{[\s\S]*\}\s*\w*\s*;?$/;

/** A declaration given in inline code, as code that compiles with an empty body; null when it is anything else. */
function declaration(span: string, languageId: string): { kind: "type" | "function"; code: string } | null {
  if (isPython(languageId)) {
    if (!/^(def\s+\w+\s*\(.*\)(\s*->\s*[^:]+)?|class\s+\w+(\s*\(.*\))?)\s*:?$/.test(span)) return null;
    return { kind: span.startsWith("class") ? "type" : "function", code: `${span.replace(/\s*:$/, "")}:\n    pass` };
  }
  const isC = languageId === "c-gcc" || languageId === "cpp-gpp";
  if (TYPE_DEFINITION.test(span)) return { kind: "type", code: isC && !span.endsWith(";") ? `${span};` : span };
  // In Java and C# a method only compiles inside a class, so a lone signature cannot go in as is.
  const signature = span.replace(/\s*;$/, "");
  return isC && C_FUNCTION.test(signature) && !/\bmain\s*\(/.test(signature) ? { kind: "function", code: `${signature} {\n    \n}` } : null;
}

function inlineDeclarations(prose: string, languageId: string): string[] {
  const found = [...prose.matchAll(/`([^`\n]+)`/g)].flatMap((match) => declaration(match[1].trim(), languageId) ?? []);
  // Types first: the functions may use them.
  const codes = (kind: "type" | "function") => found.filter((item) => item.kind === kind).map((item) => item.code);
  const data = dataDefinitions(prose, languageId);
  const wrapped = data.length > 0 && (languageId === "java" || languageId === "csharp");
  const given = wrapped ? [wrapInMain(data, languageId)] : data.length > 0 ? [data.join("\n")] : [];
  return [...new Set([...codes("type"), ...given, ...codes("function")])];
}

/** The code or declarations the statement gives; "" when it gives none. */
export function starterFromStatement(statement: string, languageId: string): string {
  const text = usableText(statement);
  const blocks = fencedCode(text, languageId);
  const parts = blocks.length > 0 ? blocks : inlineDeclarations(text.replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1[ \t]*$/gm, ""), languageId);
  return parts.length > 0 ? `${parts.join("\n\n")}\n` : "";
}

/** What a student starts with: the author's own choice ("" means an empty editor), otherwise the statement's code. */
export function starterFor(problem: { starterCode: string | null; statement: string; languageId: string }): string {
  return problem.starterCode ?? starterFromStatement(problem.statement, problem.languageId);
}

/** True while the editor holds nothing of the student's own: empty, or only the code the problem handed out. */
export function isUntouched(code: string, starterCode: string | null | undefined): boolean {
  return code.trim() === "" || code.trim() === (starterCode ?? "").trim();
}
