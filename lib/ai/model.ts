import Anthropic from "@anthropic-ai/sdk";
import { assistantEffort, assistantModelId, supportsServerFallback } from "./models";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ModelRequest {
  /** Stable per problem: main prompt, problem, samples, safety rules. Cached. */
  system: string;
  history: ChatTurn[];
  /** Volatile per turn: current code, run results, stage. Sent as a trailing system message. */
  status: string;
  /** Set when the previous draft failed the output check. */
  correction?: string;
}

export interface ModelReply {
  reply: string;
  stage: number;
  /** Knowledge point evidence for this turn (homework only); validated by the caller. */
  diagnosis?: unknown;
  /** Self-study: a knowledge point id to give a review problem for; empty or missing for none. Validated by the caller. */
  review?: string;
  /** A reference material id (from the assignment's list) to show under the reply; empty or missing for none. Validated by the caller. */
  reference?: string;
  inputTokens: number;
  outputTokens: number;
}

export interface AssistantModel {
  generate(request: ModelRequest): Promise<ModelReply>;
}

const REPLY_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "給學生看的回覆，繁體中文" },
    stage: { type: "integer", enum: [1, 2, 3, 4], description: "學生目前所在的引導階段" },
    diagnosis: {
      type: "array",
      description: "這一輪的知識點證據（考試一律空陣列）",
      items: {
        type: "object",
        properties: {
          concept: { type: "string", description: "知識點代號" },
          signal: { type: "string", enum: ["struggling", "understood"] },
          evidence: { type: "string", description: "一句話的依據" },
        },
        required: ["concept", "signal", "evidence"],
        additionalProperties: false,
      },
    },
    review: { type: "string", description: "自學模式要出複習題的知識點代號；不出題時為空字串" },
    reference: { type: "string", description: "附在回覆下方的參考教材代號；不附時為空字串" },
  },
  required: ["reply", "stage", "diagnosis", "review", "reference"],
  additionalProperties: false,
} as const;

export const REFUSAL_REPLY = "這個問題我沒辦法回答。我們回到題目吧：你現在卡在哪一步？";

export class ClaudeAssistantModel implements AssistantModel {
  private readonly client: Anthropic;

  constructor(
    private readonly model = assistantModelId(),
    client?: Anthropic,
  ) {
    this.client = client ?? new Anthropic();
  }

  async generate({ system, history, status, correction }: ModelRequest): Promise<ModelReply> {
    const trailing = correction ? `${status}\n\n# 重寫要求\n${correction}` : status;
    const response = await this.client.beta.messages.create({
      model: this.model,
      max_tokens: 4000,
      // A declined turn moves to another model where one exists (not on Haiku).
      ...(supportsServerFallback(this.model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      output_config: { effort: assistantEffort(this.model), format: { type: "json_schema", schema: REPLY_SCHEMA } },
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages: [...history.map((turn) => ({ role: turn.role, content: turn.content })), { role: "system", content: trailing }],
    });

    const usage = response.usage;
    const inputTokens = usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
    if (response.stop_reason === "refusal") {
      return { reply: REFUSAL_REPLY, stage: 0, inputTokens, outputTokens: usage.output_tokens };
    }
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    const parsed = JSON.parse(text) as { reply: string; stage: number; diagnosis?: unknown; review?: unknown; reference?: unknown };
    return {
      reply: parsed.reply,
      stage: parsed.stage,
      diagnosis: parsed.diagnosis,
      review: typeof parsed.review === "string" ? parsed.review : "",
      reference: typeof parsed.reference === "string" ? parsed.reference : "",
      inputTokens,
      outputTokens: usage.output_tokens,
    };
  }
}

/**
 * Deterministic stand-in for tests and CI (AI_PROVIDER=fake). It never sees real student data.
 * The trigger word __FAKE_LEAK__ makes its first draft include a full solution, to exercise the output check.
 * In homework mode, 「不懂」 and 「懂了」 report the problem's first concept as struggling or understood.
 * In self-study, 「還是不懂」 asks for a review problem on that concept.
 * When the assignment has reference materials, 「不懂」 or 「不太懂」 also points to the first one listed.
 */
export class FakeAssistantModel implements AssistantModel {
  async generate(request: ModelRequest): Promise<ModelReply> {
    const reply = await this.draft(request);
    return { ...reply, diagnosis: fakeDiagnosis(request), review: fakeReview(request), reference: fakeReference(request) };
  }

  private async draft({ history, correction }: ModelRequest): Promise<ModelReply> {
    const last = history.at(-1)?.content ?? "";
    const studentTurns = history.filter((turn) => turn.role === "user").length;
    const stage = Math.min(4, 1 + Math.floor(studentTurns / 2));
    if (last.includes("__FAKE_LEAK__") && !correction) {
      return {
        reply: "好吧，答案是：\n```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```",
        stage,
        inputTokens: 10,
        outputTokens: 10,
      };
    }
    if (last.includes("錯誤")) {
      return { reply: "我們一起看看這個錯誤。錯誤訊息最後一行說了什麼？你覺得它指向哪一行？", stage, inputTokens: 10, outputTokens: 10 };
    }
    return { reply: "很好的開始！先用你自己的話說說看：這題的輸入是什麼？", stage, inputTokens: 10, outputTokens: 10 };
  }
}

function fakeReference({ system, history }: ModelRequest): string {
  const first = /# 參考教材\n[\s\S]*?\n- ([\w-]+)：/.exec(system)?.[1];
  return first && /不太?懂/.test(history.at(-1)?.content ?? "") ? first : "";
}

function fakeReview({ system, history }: ModelRequest): string {
  if (!system.includes("自學模式：講解與複習題")) return "";
  const concept = /本題用到的知識點：\n- ([\w-]+)：/.exec(system)?.[1];
  return concept && (history.at(-1)?.content ?? "").includes("還是不懂") ? concept : "";
}

function fakeDiagnosis({ system, history }: ModelRequest): unknown[] {
  if (!system.includes("作答模式：課程模式")) return [];
  const concept = /本題用到的知識點：\n- ([\w-]+)：/.exec(system)?.[1];
  const last = history.at(-1)?.content ?? "";
  if (!concept) return [];
  if (last.includes("不懂")) return [{ concept, signal: "struggling", evidence: "學生說自己不懂這個觀念" }];
  if (last.includes("懂了")) return [{ concept, signal: "understood", evidence: "學生說自己懂了" }];
  return [];
}

export function createAssistantModel(env: NodeJS.ProcessEnv = process.env): AssistantModel {
  return env.AI_PROVIDER === "fake" ? new FakeAssistantModel() : new ClaudeAssistantModel();
}
