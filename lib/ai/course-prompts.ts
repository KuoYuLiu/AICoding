import { listLanguages } from "@/lib/languages";
import { loadGraderTemplate } from "./grader";
import { applyLanguageTerms, loadAssistantTemplate } from "./prompts";
import { PROMPT_LABEL, PROMPT_MAX_CHARS, PROMPT_PLACEHOLDERS, REQUIRED_PLACEHOLDERS, type PromptKind } from "./prompt-placeholders";

export { PROMPT_MAX_CHARS, PROMPT_PLACEHOLDERS, REQUIRED_PLACEHOLDERS, type PromptKind };

/**
 * A course's own AI assistant and grader prompts. A teacher edits the main prompt (the same text as
 * the default in prompts/); null means the course uses the default, so later changes to the default
 * reach it. The platform safety rules and the grader's output format are added in code and cannot
 * be edited away here.
 */
export function defaultPrompt(kind: PromptKind, languageId?: string): string {
  return applyLanguageTerms(kind === "assistant" ? loadAssistantTemplate() : loadGraderTemplate().template, languageId).trim();
}

/** The default prompts in every course language, for the course form. */
export function defaultPromptsByLanguage(): Record<string, { assistant: string; grader: string }> {
  return Object.fromEntries(listLanguages().map((language) => [language.id, { assistant: defaultPrompt("assistant", language.id), grader: defaultPrompt("grader", language.id) }]));
}

function clean(text: string): string {
  return text.replace(/\r\n?/g, "\n").trim();
}

export function placeholdersIn(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\{([^}]*)\}\}/g)].map((match) => match[1].trim()))];
}

/** Validates one prompt from the course form; empty or the same as the default is stored as null. */
export function parseCoursePrompt(raw: unknown, kind: PromptKind, languageId?: string): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false, error: "資料格式錯誤" };
  const text = clean(raw);
  if (!text || text === clean(defaultPrompt(kind, languageId))) return { ok: true, value: null };
  if (text.length > PROMPT_MAX_CHARS) return { ok: false, error: `${PROMPT_LABEL[kind]}最多 ${PROMPT_MAX_CHARS.toLocaleString("en-US")} 字` };
  const used = placeholdersIn(text);
  const unknown = used.filter((name) => !(name in PROMPT_PLACEHOLDERS[kind]));
  if (unknown.length > 0) {
    return { ok: false, error: `${PROMPT_LABEL[kind]}有不認得的變數 ${unknown.map((name) => `{{${name}}}`).join("、")}，可用的變數請看欄位下方說明` };
  }
  const missing = REQUIRED_PLACEHOLDERS[kind].filter((name) => !used.includes(name));
  if (missing.length > 0) return { ok: false, error: `${PROMPT_LABEL[kind]}要保留 ${missing.map((name) => `{{${name}}}`).join("、")}，AI 才看得到作答內容` };
  return { ok: true, value: text };
}
