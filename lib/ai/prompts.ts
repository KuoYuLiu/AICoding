import path from "node:path";
import { readTextFile } from "@/lib/text-file";
import { getConceptCatalog } from "@/lib/concepts/catalog";
import { NO_MATERIALS } from "@/lib/courses/materials";
import { formatReferencesForPrompt } from "@/lib/materials/builtin";
import type { BuiltinMaterial } from "@/lib/materials/source";
import { getLanguage, type LanguageConfig } from "@/lib/languages";
import { composeSystemPrompt } from "./guards";
import type { ChatLanguage, ForeignChatLanguage } from "./chat-language";

/** Course name for a teacher's preview outside any course. */
export const COURSE_NAME = process.env.COURSE_NAME || "程式設計";

const STATUS_POINTER = "（見對話最後的「目前狀態」）";

let cachedMarkdown: string | null = null;
function assistantMarkdown(source?: string): string {
  if (source !== undefined) return source;
  cachedMarkdown ??= readTextFile(path.join(process.cwd(), "prompts", "assistant.md"));
  return cachedMarkdown;
}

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

function textBlockUnder(markdown: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`## ${escaped}\\s+[\\s\\S]*?\`\`\`text\\n([\\s\\S]*?)\`\`\``).exec(markdown);
  if (!match) throw new Error(`prompts/assistant.md has no text block under "## ${heading}"`);
  return match[1];
}

/** The main prompt: the ```text block under "## 主 prompt" in prompts/assistant.md. */
export function loadAssistantTemplate(source?: string): string {
  return textBlockUnder(assistantMarkdown(source), "主 prompt");
}

export type AssignmentModeName = "HOMEWORK" | "EXAM";

/** Self-study: added after the homework block when the course turns it on. */
export function loadSelfStudyTemplate(source?: string): string {
  return textBlockUnder(assistantMarkdown(source), "自學模式（附加在課程模式之後）");
}

/** A self-study review problem: replaces the homework block. */
export function loadReviewTemplate(source?: string): string {
  return textBlockUnder(assistantMarkdown(source), "複習題模式");
}

/** Homework with reference materials: added after the mode block. */
export function loadReferenceTemplate(source?: string): string | null {
  const markdown = assistantMarkdown(source);
  // An older prompts/assistant.md (compared by scripts) may not have the block yet.
  return markdown.includes("## 參考教材（課程模式附加）") ? textBlockUnder(markdown, "參考教材（課程模式附加）") : null;
}

const REQUIRED_APPROACH_HEADING = "題目限定的解題方式（由平台附加）";

/**
 * How to guide when the statement prescribes the approach (define a class, use while, no built-in sort).
 * Added by the platform so courses with their own prompt follow it too. Null for an older prompts/assistant.md.
 */
export function loadRequiredApproachTemplate(source?: string): string | null {
  const markdown = assistantMarkdown(source);
  return markdown.includes(`## ${REQUIRED_APPROACH_HEADING}`) ? textBlockUnder(markdown, REQUIRED_APPROACH_HEADING) : null;
}

/**
 * English mode (the student chose it in the chat box): added by the platform after the output format,
 * so it wins over a main prompt's (or a teacher's own prompt's) "一律使用繁體中文". Null for an older
 * prompts/assistant.md without the block.
 */
export function loadEnglishTemplate(source?: string): string | null {
  return loadChatLanguageTemplate("en", source);
}

/** The block of a conversation language other than Chinese (English, Vietnamese); null for Chinese or an older file. */
export function loadChatLanguageTemplate(language: ChatLanguage, source?: string): string | null {
  if (language === "zh") return null;
  const heading = CHAT_LANGUAGE_HEADINGS[language];
  const markdown = assistantMarkdown(source);
  return markdown.includes(`## ${heading}`) ? textBlockUnder(markdown, heading) : null;
}
const CHAT_LANGUAGE_HEADINGS: Record<ForeignChatLanguage, string> = {
  en: "英文對話模式（學生選擇時由平台附加）",
  vi: "越南文對話模式（學生選擇時由平台附加）",
};

/** Review problems one attempt may get. */
export const MAX_REVIEWS_PER_ATTEMPT = 2;
/** Longest code block the assistant may show while teaching in self-study. */
export const SELF_STUDY_CODE_LINES = 6;

/** The block filled in for {{作答模式}}: knowledge point diagnosis for homework, guidance only for exams. */
export function loadModeTemplate(mode: AssignmentModeName, source?: string): string {
  return textBlockUnder(assistantMarkdown(source), mode === "EXAM" ? "考試模式" : "課程模式：知識點診斷");
}

export interface ProblemForPrompt {
  statement: string;
  samples: { input: string; expectedOutput: string }[];
  variationHint: string | null;
  /** Needed for the knowledge point list; defaults to Python. */
  languageId?: string;
  /** The problem's knowledge point ids. */
  concepts?: string[];
}

const OUTPUT_FORMAT_BASE = `# 輸出格式
回覆一個 JSON 物件：
- reply：給學生看的回覆，遵守上面所有規則。
- stage：你判斷學生「現在」所在的階段，只能是 1 到 4。學生還沒達到下一階段的條件時維持原階段，一次最多前進一個階段。`;

const REVIEW_FORMAT = {
  on: `- review：要系統出複習題時填知識點代號（依自學模式的規則），其他時候填空字串。
- keyPoints：解題重點檢核的清單（依自學模式第 0 條）。每筆包含 point（一個重點，不超過 30 字，不含程式碼）與 passed（學生這個重點已經確認會了為 true）。清單整理好之後，每一輪照「目前狀態」列的順序回傳同樣的重點，只更新 passed。
- teach：這一輪回覆有照自學模式第 1 條講解某個知識點（講觀念、示範範例）時，填那個知識點的代號（只能用上面列出的代號）；只是提問、檢核或引導解題時填空字串。`,
  off: `- review：一律填空字串。
- keyPoints：一律回傳空陣列。
- teach：一律填空字串。`,
} as const;

const REFERENCE_FORMAT = {
  on: `- reference：要在回覆下方附參考教材時填教材代號（只能用「參考教材」列出的代號，依那一段的規則），其他時候填空字串。`,
  off: `- reference：一律填空字串。`,
} as const;

const DIAGNOSIS_FORMAT = {
  HOMEWORK: `- diagnosis：這一輪看到的知識點證據，最多 3 筆；沒有明確證據就回傳空陣列。每筆包含 concept（知識點代號，只能用上面列出的代號）、signal（struggling 表示卡住，understood 表示已經理解）與 evidence（一句話說明依據，不超過 60 字，不寫學生姓名）。這個欄位只給老師看，不會顯示給學生。`,
  EXAM: `- diagnosis：考試不做診斷，一律回傳空陣列。`,
} as const;

/** One line per concept: `- id：名稱——說明`. */
export function formatProblemConcepts(languageId: string, ids: string[]): { listed: string; others: string } {
  const catalog = getConceptCatalog(languageId);
  const chosen = catalog.filter((concept) => ids.includes(concept.id));
  const listed = chosen.length > 0 ? chosen.map((concept) => `- ${concept.id}：${concept.name}——${concept.description}`).join("\n") : "（本題沒有標註知識點）";
  const others = catalog
    .filter((concept) => !ids.includes(concept.id))
    .map((concept) => `${concept.id}（${concept.name}）`)
    .join("、");
  return { listed, others: others || "（無）" };
}

/**
 * The stable system prompt for one problem. Everything that changes turn by turn
 * (code, run results, stage) goes in the status message instead, so this stays cacheable.
 * Never pass the reference solution, hidden tests or student identity here.
 */
export interface CourseForPrompt {
  courseName?: string | null;
  /** Course materials, already formatted by formatMaterialsForPrompt. */
  materials?: string;
  /** How the problem is assigned; a teacher's preview counts as homework. */
  mode?: AssignmentModeName;
  /** The teacher's own main prompt for the course; null or missing uses the default. */
  assistantPrompt?: string | null;
  /** The problem's language: picks the wording of the default prompt. */
  languageId?: string;
  /** The course turned self-study on (homework only): the assistant may teach and ask for a review problem. */
  selfStudy?: boolean;
  /** This attempt is a self-study review problem for this knowledge point (its display name). */
  reviewConcept?: string | null;
  /** Homework: the assignment's platform reference materials the assistant may point to. */
  references?: Pick<BuiltinMaterial, "conceptId" | "title" | "summary">[];
  /** The conversation language the student chose; "en"／"vi" adds that language's block. */
  chatLanguage?: ChatLanguage;
}

/** `source`: another version of prompts/assistant.md (scripts compare it with the current one); the mode block comes from it too. */
export function buildAssistantSystemPrompt(problem: ProblemForPrompt, course: CourseForPrompt = {}, template?: string, source?: string): string {
  const mode = course.mode ?? "HOMEWORK";
  const languageId = course.languageId ?? problem.languageId ?? DEFAULT_LANGUAGE_ID;
  const concepts = formatProblemConcepts(languageId, problem.concepts ?? []);
  const diagnosisFormat = DIAGNOSIS_FORMAT[mode];
  const review = mode === "HOMEWORK" && course.reviewConcept ? course.reviewConcept : null;
  const selfStudy = mode === "HOMEWORK" && Boolean(course.selfStudy) && !review;
  const homework = loadModeTemplate(mode, source)
    .replace("{{本題知識點}}", concepts.listed)
    .replace("{{其他知識點}}", concepts.others)
    .trim();
  const baseBlock = review
    ? `${homework}\n\n${loadReviewTemplate(source).replace("{{複習知識點}}", review).trim()}`
    : selfStudy
      ? `${homework}\n\n${loadSelfStudyTemplate(source).replace("{{複習題上限}}", String(MAX_REVIEWS_PER_ATTEMPT)).trim()}`
      : homework;
  const referenceTemplate = loadReferenceTemplate(source);
  const references = mode === "HOMEWORK" && referenceTemplate ? (course.references ?? []) : [];
  const modeBlock =
    references.length > 0 && referenceTemplate ? `${baseBlock}\n\n${referenceTemplate.replace("{{參考教材清單}}", formatReferencesForPrompt(references)).trim()}` : baseBlock;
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
    作答模式: modeBlock,
    先前較弱的知識點: mode === "EXAM" ? "（考試不使用）" : STATUS_POINTER,
    已掌握的知識點: mode === "EXAM" ? "（考試不使用）" : STATUS_POINTER,
    目前階段: STATUS_POINTER,
    學生程式碼: STATUS_POINTER,
    執行結果: STATUS_POINTER,
    測資結果摘要: STATUS_POINTER,
  };
  // A teacher's own prompt may leave out {{作答模式}}; the mode block is then added after it, so exams still only guide.
  const main = course.assistantPrompt || template || loadAssistantTemplate(source);
  const withMode = main.includes("{{作答模式}}") ? main : `${main.trim()}\n\n{{作答模式}}`;
  const filled = applyLanguageTerms(withMode, languageId).replace(/\{\{([^}]+)\}\}/g, (_, key: string) => values[key.trim()] ?? "");
  const approachBlock = loadRequiredApproachTemplate(source);
  const languageBlock = loadChatLanguageTemplate(course.chatLanguage ?? "zh", source);
  return composeSystemPrompt(
    `${filled.trim()}\n\n${OUTPUT_FORMAT_BASE}\n${diagnosisFormat}\n${REVIEW_FORMAT[selfStudy ? "on" : "off"]}\n${REFERENCE_FORMAT[references.length > 0 ? "on" : "off"]}${approachBlock ? `\n\n${approachBlock.trim()}` : ""}${languageBlock ? `\n\n${languageBlock.trim()}` : ""}`,
  );
}
