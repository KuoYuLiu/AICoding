import path from "node:path";
import { readTextFile } from "@/lib/text-file";
import { NO_MATERIALS } from "@/lib/courses/materials";
import { getLanguage, type LanguageConfig } from "@/lib/languages";
import { composeSystemPrompt } from "./guards";

/** Course name for a teacher's preview outside any course. */
export const COURSE_NAME = process.env.COURSE_NAME || "程式設計";

const STATUS_POINTER = "（見對話最後的「目前狀態」）";

/** Language used when nothing says otherwise (a teacher's preview, older callers). */
export const DEFAULT_LANGUAGE_ID = "python-3";

const TERM_MARKERS: Record<string, keyof LanguageConfig["promptTerms"]> = {
  程式語言: "language",
  關鍵字範例: "keywords",
  填空範例: "fillIn",
  印出語法: "print",
  改動範例: "change",
};

/** Fills the [[…]] markers of a default prompt with the course language's wording. Unknown markers stay as written. */
export function applyLanguageTerms(template: string, languageId: string = DEFAULT_LANGUAGE_ID): string {
  const terms = getLanguage(languageId).promptTerms;
  return template.replace(/\[\[([^\]]+)\]\]/g, (whole, name: string) => {
    const key = TERM_MARKERS[name.trim()];
    return key ? terms[key] : whole;
  });
}

let cachedTemplate: string | null = null;

/** The main prompt: the first ```text block of prompts/assistant.md. */
export function loadAssistantTemplate(source?: string): string {
  if (cachedTemplate && source === undefined) return cachedTemplate;
  const markdown = source ?? readTextFile(path.join(process.cwd(), "prompts", "assistant.md"));
  const match = /## 主 prompt\s+```text\n([\s\S]*?)```/.exec(markdown);
  if (!match) throw new Error("prompts/assistant.md has no main prompt block");
  if (source === undefined) cachedTemplate = match[1];
  return match[1];
}

export interface ProblemForPrompt {
  statement: string;
  samples: { input: string; expectedOutput: string }[];
  variationHint: string | null;
}

const OUTPUT_FORMAT = `# 輸出格式
回覆一個 JSON 物件：
- reply：給學生看的回覆，遵守上面所有規則。
- stage：你判斷學生「現在」所在的階段，只能是 1 到 4。學生還沒達到下一階段的條件時維持原階段，一次最多前進一個階段。`;

/**
 * The stable system prompt for one problem. Everything that changes turn by turn
 * (code, run results, stage) goes in the status message instead, so this stays cacheable.
 * Never pass the reference solution, hidden tests or student identity here.
 */
export interface CourseForPrompt {
  courseName?: string | null;
  /** Course materials, already formatted by formatMaterialsForPrompt. */
  materials?: string;
  /** The teacher's own main prompt for the course; null or missing uses the default. */
  assistantPrompt?: string | null;
  /** The problem's language: picks the wording of the default prompt. */
  languageId?: string;
}

export function buildAssistantSystemPrompt(problem: ProblemForPrompt, course: CourseForPrompt = {}, template = loadAssistantTemplate()): string {
  const samples = problem.samples
    .map((sample, index) => `範例 ${index + 1}\n輸入：\n${sample.input.trimEnd()}\n輸出：\n${sample.expectedOutput.trimEnd()}`)
    .join("\n\n");
  const values: Record<string, string> = {
    課程名稱: course.courseName || COURSE_NAME,
    題目敘述: problem.statement.trim(),
    範例測資: samples,
    講義檢索結果: course.materials ?? NO_MATERIALS,
    老師補充: "（無）",
    變化題提示: problem.variationHint ?? "（換一個類似的條件）",
    目前階段: STATUS_POINTER,
    學生程式碼: STATUS_POINTER,
    執行結果: STATUS_POINTER,
    測資結果摘要: STATUS_POINTER,
  };
  const filled = applyLanguageTerms(course.assistantPrompt || template, course.languageId).replace(/\{\{([^}]+)\}\}/g, (_, key: string) => values[key.trim()] ?? "");
  return composeSystemPrompt(`${filled.trim()}\n\n${OUTPUT_FORMAT}`);
}
