import c from "@/config/languages/c.json";
import cpp from "@/config/languages/cpp.json";
import csharp from "@/config/languages/csharp.json";
import java from "@/config/languages/java.json";
import python from "@/config/languages/python.json";

/** One editor suggestion: a keyword, a common function, or a dotted name such as Console.WriteLine. */
export interface CompletionEntry {
  label: string;
  kind: string;
  /** Short Traditional Chinese note shown beside the suggestion. */
  detail?: string;
}

export interface LanguageConfig {
  id: string;
  name: string;
  editorMode: string;
  fileName: string;
  judge0LanguageId: number;
  /**
   * Image and command for the dev-only DockerRunner. The command runs in the folder holding `fileName`.
   * Compiled languages build into /tmp, so their tmpfs allows exec; a failed build prints
   * COMPILE_ERROR_MARKER to stderr so the runner can report a compile error.
   */
  docker: { image: string; command: string[]; tmpfs?: string };
  limits: { timeSec: number; memoryMb: number };
  aiHints: string;
  /** Wording for the default AI prompts: each fills a [[…]] marker in prompts/*.md. */
  promptTerms: { language: string; keywords: string; fillIn: string; print: string; change: string };
  /** Editor suggestions; single names only, never multi-line snippets. */
  completions: CompletionEntry[];
}

/** Every language a course can use, in the order teachers see them. */
const languages: Record<string, LanguageConfig> = {
  [python.id]: python,
  [c.id]: c,
  [cpp.id]: cpp,
  [java.id]: java,
  [csharp.id]: csharp,
};

export function getLanguage(id: string): LanguageConfig {
  const language = languages[id];
  if (!language) {
    throw new Error(`Unknown language: ${id}`);
  }
  return language;
}

export function listLanguages(): LanguageConfig[] {
  return Object.values(languages);
}
