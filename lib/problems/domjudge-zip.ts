import { unzipSync } from "fflate";
import { pdfToText } from "@/lib/courses/pdf";
import { listLanguages } from "@/lib/languages";
import { PROBLEM_LIMITS, type CaseInput } from "./authoring";

/**
 * Reads a DOMjudge / ICPC problem package (.zip) into a draft for the problem form. Nothing is
 * saved here: the teacher reviews the draft, and saving runs the usual reference-solution check.
 * The archive is read in memory only; no file is written to disk.
 */
export const ZIP_LIMITS = {
  /** Uploaded file size. */
  zipBytes: 10 * 1024 * 1024,
  /** Total size once unpacked (guards against zip bombs). */
  unpackedBytes: 30 * 1024 * 1024,
  entries: 500,
} as const;

export interface ProblemDraft {
  title: string;
  languageId: string;
  statement: string;
  variationHint: string | null;
  referenceSolution: string;
  samples: CaseInput[];
  hidden: CaseInput[];
}

export type ZipDraftResult = { ok: true; draft: ProblemDraft; notes: string[] } | { ok: false; error: string };

const decoder = new TextDecoder("utf-8");

/** UTF-8 text with a BOM and Windows line endings removed. */
function text(bytes: Uint8Array): string {
  return decoder.decode(bytes).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

/** Paths inside the archive, without a single top folder that wraps everything (as when zipping a folder). */
function normalisePaths(files: Record<string, Uint8Array>): Map<string, Uint8Array> {
  const entries = Object.entries(files).filter(([name]) => !name.endsWith("/") && !name.startsWith("__MACOSX/") && !name.split("/").some((part) => part === ".." || part === ".DS_Store"));
  const tops = new Set(entries.map(([name]) => name.split("/")[0]));
  const wrapped = tops.size === 1 && entries.every(([name]) => name.includes("/")) && !entries.some(([name]) => name.startsWith("data/"));
  return new Map(entries.map(([name, bytes]) => [(wrapped ? name.slice(name.indexOf("/") + 1) : name).replace(/^\/+/, ""), bytes]));
}

/** `name` from problem.yaml (a plain value, or the first language under it) or domjudge-problem.ini. */
function readTitle(files: Map<string, Uint8Array>): string | null {
  const yaml = files.get("problem.yaml");
  if (yaml) {
    const lines = text(yaml).split("\n");
    const index = lines.findIndex((line) => /^name\s*:/.test(line));
    if (index >= 0) {
      const inline = lines[index].replace(/^name\s*:\s*/, "").trim();
      if (inline) return unquote(inline);
      const nested = lines.slice(index + 1).find((line) => /^\s+\S+\s*:\s*\S/.test(line));
      if (nested) return unquote(nested.replace(/^\s+\S+\s*:\s*/, "").trim());
    }
  }
  const ini = files.get("domjudge-problem.ini");
  if (ini) {
    const match = text(ini).match(/^\s*name\s*=\s*(.+)$/m);
    if (match) return unquote(match[1].trim());
  }
  return null;
}

function unquote(value: string): string {
  return value.replace(/^(['"])(.*)\1$/, "$2").trim();
}

/** Prefers Chinese, then English, then any statement file of the kind. */
function pickStatement(files: Map<string, Uint8Array>, extension: string): [string, Uint8Array] | undefined {
  const candidates = [...files.entries()].filter(([name]) => {
    const lower = name.toLowerCase();
    return lower.endsWith(extension) && (/^(problem_statement|statement)\//.test(lower) || /^problem(\.[a-z-]+)?\.[a-z]+$/.test(lower));
  });
  const rank = (name: string) => (/\.zh/i.test(name) ? 0 : /\.en\./i.test(name) || !/\.[a-z]{2}(-[a-z]+)?\.[a-z]+$/i.test(name) ? 1 : 2);
  return candidates.sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))[0];
}

function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|pre|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function readStatement(files: Map<string, Uint8Array>, notes: string[]): Promise<string> {
  const markdown = pickStatement(files, ".md");
  if (markdown) return text(markdown[1]).trim();
  const html = pickStatement(files, ".html") ?? pickStatement(files, ".htm");
  if (html) {
    notes.push("題目說明由 HTML 轉成純文字，請檢查格式。");
    return htmlToText(text(html[1]));
  }
  const pdf = pickStatement(files, ".pdf");
  if (pdf) {
    const result = await pdfToText(pdf[1]);
    if (result.ok) {
      notes.push("題目說明由 PDF 讀出，請檢查格式，數學式可能需要重打。");
      return result.text.replace(/^--- 第 \d+ 頁 ---\n/gm, "").trim();
    }
    notes.push(`題目說明的 PDF 讀不到文字：${result.error}。請自己貼上題目說明。`);
    return "";
  }
  const tex = pickStatement(files, ".tex");
  if (tex) {
    notes.push("題目說明是 LaTeX 原始檔，已原樣放入，請改成一般文字或 Markdown。");
    return text(tex[1]).trim();
  }
  notes.push("壓縮檔裡沒有題目說明（.md、.html、.pdf 或 .tex），請自己輸入。");
  return "";
}

/** data/<kind>/*.in with a matching .ans, in name order. */
function readCases(files: Map<string, Uint8Array>, kind: "sample" | "secret", notes: string[]): CaseInput[] {
  const prefix = `data/${kind}/`;
  const inputs = [...files.keys()].filter((name) => name.startsWith(prefix) && name.endsWith(".in")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const cases: CaseInput[] = [];
  const missing: string[] = [];
  for (const name of inputs) {
    const answer = files.get(`${name.slice(0, -".in".length)}.ans`);
    if (!answer) {
      missing.push(name.slice(prefix.length));
      continue;
    }
    cases.push({ input: text(files.get(name)!), output: text(answer) });
  }
  if (missing.length > 0) notes.push(`${kind === "sample" ? "範例" : "隱藏"}測資 ${missing.join("、")} 沒有對應的 .ans，已略過。`);
  return cases;
}

/** Keeps what the form allows and says what was dropped. */
function fitCases(cases: CaseInput[], label: string, max: number, notes: string[]): CaseInput[] {
  const tooLong = cases.filter((item) => item.input.length > PROBLEM_LIMITS.caseChars || item.output.length > PROBLEM_LIMITS.caseChars).length;
  const kept = cases.filter((item) => item.input.length <= PROBLEM_LIMITS.caseChars && item.output.length <= PROBLEM_LIMITS.caseChars);
  if (tooLong > 0) notes.push(`${label}有 ${tooLong} 筆超過 ${PROBLEM_LIMITS.caseChars.toLocaleString("en-US")} 字，已略過。`);
  if (kept.length > max) notes.push(`${label}有 ${kept.length} 筆，只保留前 ${max} 筆。`);
  return kept.slice(0, max);
}

/** The first accepted submission in a language this site supports, by file extension. */
function readSolution(files: Map<string, Uint8Array>, notes: string[]): { languageId: string | null; code: string } {
  const languages = listLanguages();
  const extensionOf = (name: string) => name.slice(name.lastIndexOf(".")).toLowerCase();
  const accepted = [...files.keys()].filter((name) => name.startsWith("submissions/accepted/")).sort();
  for (const name of accepted) {
    const language = languages.find((item) => extensionOf(item.fileName) === extensionOf(name));
    if (language) {
      if (accepted.length > 1) notes.push(`有 ${accepted.length} 份正確解答，使用 ${name.slice("submissions/accepted/".length)} 當參考解答。`);
      return { languageId: language.id, code: text(files.get(name)!) };
    }
  }
  notes.push(
    accepted.length > 0
      ? `submissions/accepted 裡沒有本平台支援的語言（${languages.map((item) => item.name).join("、")}），請自己寫參考解答。`
      : "壓縮檔裡沒有 submissions/accepted 的正確解答，請自己寫參考解答。",
  );
  return { languageId: null, code: "" };
}

export async function readDomjudgeZip(bytes: Uint8Array, fileName: string): Promise<ZipDraftResult> {
  if (bytes.length > ZIP_LIMITS.zipBytes) return { ok: false, error: `壓縮檔最大 ${ZIP_LIMITS.zipBytes / 1024 / 1024} MB` };
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) return { ok: false, error: "這不是 zip 檔" };

  let entries = 0;
  let unpacked = 0;
  let tooBig = false;
  let raw: Record<string, Uint8Array>;
  try {
    raw = unzipSync(bytes, {
      filter: (file) => {
        entries += 1;
        unpacked += file.originalSize;
        if (entries > ZIP_LIMITS.entries || unpacked > ZIP_LIMITS.unpackedBytes) tooBig = true;
        return !tooBig;
      },
    });
  } catch {
    return { ok: false, error: "無法解開這個壓縮檔，檔案可能損壞或有加密" };
  }
  if (tooBig) return { ok: false, error: `壓縮檔內容太大（最多 ${ZIP_LIMITS.entries} 個檔案、解開後 ${ZIP_LIMITS.unpackedBytes / 1024 / 1024} MB）` };

  const files = normalisePaths(raw);
  const notes: string[] = [];
  const sample = fitCases(readCases(files, "sample", notes), "範例測資", PROBLEM_LIMITS.samples.max, notes);
  const secret = fitCases(readCases(files, "secret", notes), "隱藏測資", PROBLEM_LIMITS.hidden.max, notes);
  if (sample.length === 0 && secret.length === 0) return { ok: false, error: "壓縮檔裡找不到 data/sample 或 data/secret 的測資（.in 與 .ans），不像是 DOMjudge 題目格式" };
  if (sample.length === 0) notes.push("沒有範例測資，請至少新增一筆學生看得到的範例。");
  if (secret.length === 0) notes.push("沒有隱藏測資，請至少新增一筆。");
  if ([...files.keys()].some((name) => name.startsWith("output_validators/") || name.startsWith("input_validators/"))) {
    notes.push("本平台只比對輸出內容，不支援自訂的輸出檢查程式（output_validators），請確認答案是唯一的。");
  }

  const title = (readTitle(files) ?? fileName.replace(/\.zip$/i, "")).slice(0, PROBLEM_LIMITS.title);
  const statement = (await readStatement(files, notes)).slice(0, PROBLEM_LIMITS.statement);
  const solution = readSolution(files, notes);

  return {
    ok: true,
    draft: {
      title,
      languageId: solution.languageId ?? listLanguages()[0]?.id ?? "",
      statement,
      variationHint: null,
      referenceSolution: solution.code.slice(0, PROBLEM_LIMITS.solution),
      samples: sample.length > 0 ? sample : [{ input: "", output: "" }],
      hidden: secret.length > 0 ? secret : [{ input: "", output: "" }],
    },
    notes,
  };
}
