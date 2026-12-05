import Anthropic from "@anthropic-ai/sdk";
import { graderModelId } from "@/lib/ai/models";
import { parseProblemInput, verifyProblem, type ProblemInput, type VerifyResult } from "@/lib/problems/authoring";
import type { CodeRunner } from "@/lib/runner";

/**
 * AI-written review problems (self-study, when the bank has nothing that fits). The writer sees only
 * the language, the knowledge point and the difficulty: never a student's work, name or answers.
 */
export interface WriteRequest {
  languageId: string;
  languageName: string;
  concept: { id: string; name: string; description: string };
  difficulty: number;
  /** Titles to stay away from (the original problem), so the review is a different exercise. */
  avoidTitles: string[];
}

export interface ProblemWriter {
  readonly modelId?: string;
  /** Raw JSON from the model; `retryNote` explains what failed last time. */
  write(request: WriteRequest, retryNote?: string): Promise<unknown>;
}

const WRITE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    statement: { type: "string" },
    samples: { type: "array", items: { type: "object", properties: { input: { type: "string" }, output: { type: "string" } }, required: ["input", "output"], additionalProperties: false } },
    hidden: { type: "array", items: { type: "object", properties: { input: { type: "string" }, output: { type: "string" } }, required: ["input", "output"], additionalProperties: false } },
    referenceSolution: { type: "string" },
    variationHint: { type: "string" },
  },
  required: ["title", "statement", "samples", "hidden", "referenceSolution", "variationHint"],
  additionalProperties: false,
} as const;

export function buildWriterPrompt(request: WriteRequest): string {
  return `你要為程式設計初學者出一題 ${request.languageName} 的練習題，專門練習一個知識點。

# 知識點
${request.concept.name}：${request.concept.description}

# 要求
1. 難易度 ${request.difficulty} 顆星（1 最簡單、5 最難）。題目只需要這個知識點與它之前的基礎觀念，解答程式不超過 15 行。
2. 不要和這些題目相同或只換數字：${request.avoidTitles.length > 0 ? request.avoidTitles.join("、") : "（無）"}。
3. title：繁體中文，20 字以內。
4. statement：Markdown，依序使用「## 題目敘述」「## 輸入說明」「## 輸出說明」三個段落，寫清楚輸入格式與範圍、輸出格式。不要在說明裡放範例（範例由測資顯示）。
5. samples：1 到 2 筆範例測資；hidden：4 到 6 筆隱藏測資，包含邊界情況。輸入與輸出都是純文字，輸出要和參考解答印出的內容完全一致（每行結尾換行）。
6. referenceSolution：完整可執行的 ${request.languageName} 程式，從標準輸入讀、標準輸出寫，只用標準函式庫。
7. variationHint：一句話的變化題（例如「改成從大到小印出」），不超過 40 字。
8. 只輸出 JSON。`;
}

export class ClaudeProblemWriter implements ProblemWriter {
  private readonly client: Anthropic;

  constructor(
    readonly modelId = graderModelId(),
    client?: Anthropic,
  ) {
    this.client = client ?? new Anthropic();
  }

  async write(request: WriteRequest, retryNote?: string): Promise<unknown> {
    const prompt = buildWriterPrompt(request);
    const response = await this.client.messages.create({
      model: this.modelId,
      max_tokens: 6000,
      output_config: { effort: "low", format: { type: "json_schema", schema: WRITE_SCHEMA } },
      messages: [{ role: "user", content: retryNote ? `${prompt}\n\n# 上一題的問題\n${retryNote}` : prompt }],
    });
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return null;
    }
  }
}

/** Deterministic writer for tests and CI (AI_PROVIDER=fake): a Python echo-sum problem. Other languages get nothing. */
export class FakeProblemWriter implements ProblemWriter {
  async write(request: WriteRequest): Promise<unknown> {
    if (request.languageId !== "python-3") return null;
    return {
      title: `練習：${request.concept.name}`,
      statement: "## 題目敘述\n\n讀入兩個整數，印出它們的和。\n\n## 輸入說明\n\n一行，兩個整數 a、b，以空白分開。\n\n## 輸出說明\n\n一行，a + b。",
      samples: [{ input: "1 2\n", output: "3\n" }],
      hidden: [
        { input: "0 0\n", output: "0\n" },
        { input: "-3 5\n", output: "2\n" },
        { input: "100 200\n", output: "300\n" },
      ],
      referenceSolution: "a, b = map(int, input().split())\nprint(a + b)\n",
      variationHint: "改成印出兩數的差",
    };
  }
}

export function createProblemWriter(env: NodeJS.ProcessEnv = process.env): ProblemWriter {
  return env.AI_PROVIDER === "fake" ? new FakeProblemWriter() : new ClaudeProblemWriter();
}

/** What failed, for the retry: case names and statuses only. */
export function verifyNote(results: VerifyResult[]): string {
  const failed = results.filter((item) => !item.passed);
  return `參考解答沒有通過這些測資：${failed.map((item) => `${item.name}（${item.status}）`).join("、")}。請重新出一題，確認輸出和參考解答完全一致。`;
}

/**
 * Asks the writer for a problem and keeps it only when the form rules accept it and the reference
 * solution passes every test case. One retry with what went wrong; null when both fail.
 */
export async function writeVerifiedProblem(writer: ProblemWriter, runner: CodeRunner, request: WriteRequest): Promise<ProblemInput | null> {
  let note: string | undefined;
  for (let round = 0; round < 2; round += 1) {
    let raw: unknown;
    try {
      raw = await writer.write(request, note);
    } catch (error) {
      console.error("review problem writer failed", error instanceof Error ? error.message : error);
      return null;
    }
    const record = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
    const parsed = parseProblemInput({ ...record, languageId: request.languageId, concepts: [request.concept.id], difficulty: request.difficulty });
    if (!parsed.ok) {
      note = `格式不符：${parsed.error}。`;
      continue;
    }
    const results = await verifyProblem(runner, parsed.value);
    if (results.every((item) => item.passed)) return parsed.value;
    note = verifyNote(results);
  }
  return null;
}
