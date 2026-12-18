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
  /** Self-study: the key point check list ({ point, passed } items). Validated by the caller. */
  keyPoints?: unknown;
  /** Self-study: the knowledge point id taught in this reply; empty or missing for none. Validated by the caller. */
  teach?: string;
  inputTokens: number;
  outputTokens: number;
}

export interface AssistantModel {
  generate(request: ModelRequest): Promise<ModelReply>;
}

const REPLY_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "給學生看的回覆（繁體中文；英文／越南文對話模式用該語言）" },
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
    teach: { type: "string", description: "自學模式這一輪講解的知識點代號；沒有講解時為空字串" },
    keyPoints: {
      type: "array",
      description: "自學模式的解題重點檢核清單（其他模式一律空陣列）",
      items: {
        type: "object",
        properties: {
          point: { type: "string", description: "一個解題重點，不含程式碼" },
          passed: { type: "boolean", description: "學生已確認會了" },
        },
        required: ["point", "passed"],
        additionalProperties: false,
      },
    },
  },
  required: ["reply", "stage", "diagnosis", "review", "keyPoints", "reference", "teach"],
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
    const parsed = JSON.parse(text) as { reply: string; stage: number; diagnosis?: unknown; review?: unknown; keyPoints?: unknown; reference?: unknown; teach?: unknown };
    return {
      reply: parsed.reply,
      stage: parsed.stage,
      diagnosis: parsed.diagnosis,
      review: typeof parsed.review === "string" ? parsed.review : "",
      reference: typeof parsed.reference === "string" ? parsed.reference : "",
      keyPoints: parsed.keyPoints,
      teach: typeof parsed.teach === "string" ? parsed.teach : "",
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
 * In self-study, 「不會」 or 「不懂」 reports teaching the problem's first concept.
 */
/** The headings of the English／Vietnamese mode blocks (prompts/assistant.md); the fake model answers in that language under them. */
const ENGLISH_MODE_MARKER = "# 對話語言：英文";
const VIETNAMESE_MODE_MARKER = "# 對話語言：越南文";

export class FakeAssistantModel implements AssistantModel {
  async generate(request: ModelRequest): Promise<ModelReply> {
    const check = fakeKeyPointCheck(request);
    const reply = check && !(request.history.at(-1)?.content ?? "").includes("__FAKE_LEAK__") ? { ...check, inputTokens: 10, outputTokens: 10 } : await this.draft(request);
    return { ...reply, diagnosis: fakeDiagnosis(request), review: fakeReview(request), keyPoints: check?.keyPoints ?? [], reference: fakeReference(request), teach: fakeTeach(request) };
  }

  private async draft({ system, history, correction }: ModelRequest): Promise<ModelReply> {
    const english = system.includes(ENGLISH_MODE_MARKER);
    const vietnamese = system.includes(VIETNAMESE_MODE_MARKER);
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
    if (vietnamese) {
      const reply = /錯誤|error|lỗi/i.test(last)
        ? "Mình cùng xem lỗi này nhé. Dòng cuối của thông báo lỗi nói gì? Theo bạn, nó chỉ vào dòng nào?"
        : "Khởi đầu tốt lắm! Trước tiên, hãy nói bằng lời của bạn: đầu vào của bài này là gì?";
      return { reply, stage, inputTokens: 10, outputTokens: 10 };
    }
    if (english) {
      const reply = /錯誤|error/i.test(last)
        ? "Let's look at this error together. What does the last line of the error message say? Which line do you think it points to?"
        : "Good start! First, in your own words: what is the input of this problem?";
      return { reply, stage, inputTokens: 10, outputTokens: 10 };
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

const FAKE_KEY_POINTS = ["看懂題目的輸入和輸出", "用迴圈重複做固定次數", "把每次的數字累加到一個變數"];

/**
 * Self-study key point check: lists three fixed points, then each student message ticks the next one
 * off unless it says 「不會」. Null once the check is done (or outside self-study).
 */
function fakeKeyPointCheck({ system, history, status }: ModelRequest): { reply: string; stage: number; keyPoints: { point: string; passed: boolean }[] } | null {
  if (!system.includes("自學模式：講解與複習題")) return null;
  if (status.includes("解題重點檢核：還沒整理")) {
    return {
      reply: `開始寫程式前，我們先整理這題的解題重點：\n${FAKE_KEY_POINTS.map((point, index) => `${index + 1}. ${point}`).join("\n")}\n\n我們一個一個確認。第一點：用你自己的話說說，這題的輸入和輸出是什麼？`,
      stage: 1,
      keyPoints: FAKE_KEY_POINTS.map((point) => ({ point, passed: false })),
    };
  }
  const match = /解題重點檢核：進行中[\s\S]*?這一輪檢核第 (\d+) 點/.exec(status);
  if (!match) return null;
  const next = Number(match[1]);
  const passed = !(history.at(-1)?.content ?? "").includes("不會");
  const keyPoints = FAKE_KEY_POINTS.map((point, index) => ({ point, passed: index < next - 1 || (passed && index === next - 1) }));
  const reply = !passed
    ? `沒關係，我們用一個小例子來看「${FAKE_KEY_POINTS[next - 1]}」。看完後再回答我一次。`
    : next >= FAKE_KEY_POINTS.length
      ? "很好，這些重點你都會了！我們開始解題：你打算讓程式先做什麼？"
      : `答對了！下一個重點是「${FAKE_KEY_POINTS[next]}」：猜猜看一個跑 3 次、每次印出 hi 的迴圈，會印出幾行？`;
  return { reply, stage: 1, keyPoints };
}

function fakeTeach({ system, history }: ModelRequest): string {
  if (!system.includes("自學模式：講解與複習題")) return "";
  const concept = /本題用到的知識點：\n- ([\w-]+)：/.exec(system)?.[1];
  return concept && /不會|不懂/.test(history.at(-1)?.content ?? "") ? concept : "";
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

export function createAssistantModel(env: NodeJS.ProcessEnv = process.env, modelId: string = assistantModelId(env)): AssistantModel {
  return env.AI_PROVIDER === "fake" ? new FakeAssistantModel() : new ClaudeAssistantModel(modelId);
}
