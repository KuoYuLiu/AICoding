import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MaterialItems } from "@/components/student/material-items";
import { BuiltinMaterialItems } from "@/components/materials/builtin-material-items";
import { HTML_LANG as LANG, MATERIAL_TEXT, type ShownMaterial } from "@/lib/materials/localized";
import type { MaterialView } from "@/lib/courses/materials";
import { LANGUAGE_OPTIONS, type ChatLanguage } from "@/lib/ai/chat-language";
import type { PublicProblem } from "@/lib/problems/public";
import type { ProblemReading } from "./use-problem-language";

const TEXT: Record<ChatLanguage, Record<"language" | "time" | "seconds" | "memory" | "samples" | "sample" | "input" | "output", string>> = {
  zh: { language: "語言", time: "時間限制", seconds: "秒", memory: "記憶體限制", samples: "範例", sample: "範例", input: "輸入", output: "輸出" },
  en: { language: "Language", time: "Time limit", seconds: "s", memory: "Memory limit", samples: "Examples", sample: "Example", input: "Input", output: "Output" },
  vi: { language: "Ngôn ngữ", time: "Giới hạn thời gian", seconds: "giây", memory: "Giới hạn bộ nhớ", samples: "Ví dụ", sample: "Ví dụ", input: "Dữ liệu vào", output: "Kết quả ra" },
};

const NOTES: Record<Exclude<ChatLanguage, "zh">, Record<"done" | "loading" | "failed" | "retry", string>> = {
  en: {
    done: "Translated by AI. If anything is unclear, the Chinese original is the correct version.",
    loading: "Translating this problem… You can read the Chinese version meanwhile.",
    failed: "This problem can't be translated right now. Showing the Chinese version.",
    retry: "Try again",
  },
  vi: {
    done: "Bản dịch bằng AI. Nếu có chỗ chưa rõ, bản gốc tiếng Trung là bản chính xác.",
    loading: "Đang dịch đề bài… Trong lúc chờ, bạn có thể đọc bản tiếng Trung.",
    failed: "Hiện chưa dịch được bài này. Đang hiển thị bản tiếng Trung.",
    retry: "Thử lại",
  },
};

interface ProblemPaneProps {
  problem: PublicProblem;
  languageName: string;
  limits: { timeSec: number; memoryMb: number };
  materials?: MaterialView[];
  /** The assignment's platform reference materials, already in the reading language. */
  references?: ShownMaterial[];
  /** False while leaving the page counts as a violation: external links are not opened from here. */
  externalLinks?: boolean;
  /** The language menu and the version being read. */
  reading: ProblemReading;
}

export function ProblemPane({ problem, languageName, limits, materials = [], references = [], externalLinks = true, reading }: ProblemPaneProps) {
  const { language, choose, translation, failed, retry } = reading;
  // Until the translation arrives (or when it cannot be made) the Chinese original stays readable.
  const shown = translation ? language : "zh";
  const text = TEXT[shown];
  return (
    <div className="h-full overflow-y-auto">
      <div className="px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <h1 lang={LANG[shown]} className="min-w-0 text-xl font-semibold tracking-tight">{translation?.title ?? problem.title}</h1>
          <label className="mt-1 flex shrink-0 items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400" title="題目語言 · Problem language · Ngôn ngữ đề bài">
            <span aria-hidden>🌐</span>
            <span className="sr-only">題目語言 Problem language Ngôn ngữ đề bài</span>
            <select
              data-testid="problem-language"
              value={language}
              onChange={(event) => {
                const next = LANGUAGE_OPTIONS.find((option) => option.id === event.target.value);
                if (next) choose(next.id);
              }}
              className="rounded-md border border-zinc-200 bg-white px-1.5 py-1 text-xs font-medium text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id} lang={LANG[option.id]}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <dl className="mt-3 flex flex-wrap gap-2 text-xs">
          <Meta label={text.language} value={languageName} />
          <Meta label={text.time} value={`${limits.timeSec} ${text.seconds}`} />
          <Meta label={text.memory} value={`${limits.memoryMb} MB`} />
        </dl>

        {language !== "zh" && (
          <div role="status" data-testid="translation-note" lang={LANG[language]} className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{translation ? NOTES[language].done : failed ? NOTES[language].failed : NOTES[language].loading}</span>
            {failed && (
              <button
                type="button"
                onClick={retry}
                className="rounded-md border border-zinc-300 px-2 py-0.5 font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {NOTES[language].retry}
              </button>
            )}
          </div>
        )}

        <ProblemBody problem={translation ? { ...problem, statement: translation.statement } : problem} language={shown} />

        {references.length > 0 && (
          <section className="mt-8" aria-labelledby="references-heading" data-testid="assignment-references">
            <h2 id="references-heading" lang={LANG[language]} className="text-base font-semibold">
              {MATERIAL_TEXT[language].heading}
            </h2>
            <p lang={LANG[language]} className="mt-1 text-xs text-zinc-500">{MATERIAL_TEXT[language].intro}</p>
            <BuiltinMaterialItems materials={references} externalLinks={externalLinks} className="mt-3" />
          </section>
        )}
        {materials.length > 0 && <MaterialList materials={materials} />}
      </div>
    </div>
  );
}

/** The statement and samples: shared by the workspace and the teacher's preview dialog. */
export function ProblemBody({ problem, language = "zh" }: { problem: Pick<PublicProblem, "statement" | "samples">; language?: ChatLanguage }) {
  const text = TEXT[language];
  return (
    <>
      <article lang={LANG[language]} className="prose prose-sm prose-zinc mt-5 max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:mt-6 prose-h2:mb-2 prose-h2:text-base">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.statement}</ReactMarkdown>
      </article>

      {problem.samples.length > 0 && (
        <section className="mt-6" aria-labelledby="samples-heading">
          <h2 id="samples-heading" className="text-base font-semibold">
            {text.samples}
          </h2>
          <div className="mt-3 grid gap-3">
            {problem.samples.map((sample, index) => (
              <div key={sample.name} className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
                <div className="border-b border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  {text.sample} {index + 1}
                </div>
                <div className="grid grid-cols-2 divide-x divide-zinc-200 dark:divide-zinc-800">
                  <SampleBlock label={text.input} value={sample.input} />
                  <SampleBlock label={text.output} value={sample.expectedOutput} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/** The course's reference materials beside the problem. */
function MaterialList({ materials }: { materials: MaterialView[] }) {
  return (
    <section className="mt-8" aria-labelledby="materials-heading">
      <h2 id="materials-heading" className="text-base font-semibold">
        課程參考資料
      </h2>
      <p className="mt-1 text-xs text-zinc-500">老師提供的講義與影片。卡住時先回來找找看，AI 助理也會提醒你看哪一份。</p>
      <MaterialItems materials={materials} className="mt-3" />
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-1 dark:bg-zinc-800">
      <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="font-medium text-zinc-800 dark:text-zinc-200">{value}</dd>
    </div>
  );
}

function SampleBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 p-3">
      <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <pre className="overflow-x-auto font-mono text-[13px] leading-5 text-zinc-800 dark:text-zinc-200">{value.trimEnd()}</pre>
    </div>
  );
}
