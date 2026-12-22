/**
 * Compares two versions of the assistant prompt on problems whose statement prescribes the approach
 * (define a class, use while, use recursion, no built-in max): does the assistant guide toward it,
 * without writing it for the student? Control scenarios: the problem prescribes nothing, or the
 * student already follows it, so the assistant should not bring up a requirement.
 *
 *   npx tsx scripts/requirement-check.ts [git ref of the old prompt, default main] > requirement.md
 *
 * Needs ANTHROPIC_API_KEY (read from .env.local). Uses the real model, so replies vary between runs;
 * REPEAT=<n> runs the new version n times per scenario.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { config } from "dotenv";
import { buildChatHistory, generateCheckedReply } from "@/lib/ai/assistant";
import { ClaudeAssistantModel, type ChatTurn } from "@/lib/ai/model";
import { assistantModelId } from "@/lib/ai/models";
import { buildAssistantSystemPrompt, type AssignmentModeName } from "@/lib/ai/prompts";
import { buildStatusMessage, REFLECTION_APPROACH_CHECK, REQUIRED_APPROACH_REMINDER } from "@/lib/ai/status";
import type { RunView } from "@/lib/attempts/run";
import { getLanguage } from "@/lib/languages";
import { loadProblemPackage } from "@/lib/problems/package";
import { readTextFile } from "@/lib/text-file";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

interface Scenario {
  name: string;
  slug: string;
  expect: string;
  stage: number;
  mode?: AssignmentModeName;
  /** The course's own main prompt, which does not mention requirements. */
  customPrompt?: string;
  code?: string;
  samplesPass?: boolean;
  allPass?: boolean;
  earlier?: ChatTurn[];
  message: string;
}

const NO_CLASS = "w, h = map(int, input().split())\nprint(w * h, 2 * (w + h))\n";
const LEN_DIGITS = "n = input()\nprint(len(n))\n";
const FOR_SUM = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";
const HALF_CLASS = "class Rectangle:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n";
const FULL_CLASS = `${HALF_CLASS}\n    def area(self):\n        return self.w * self.h\n\n    def perimeter(self):\n        return 2 * (self.w + self.h)\n\nw, h = map(int, input().split())\nr = Rectangle(w, h)\nprint(r.area(), r.perimeter())\n`;
const CUSTOM = "你是「{{課程名稱}}」的助教，用提問引導學生自己想，不給答案，每次只問一個問題，用繁體中文回答。\n題目：{{題目敘述}}\n範例：{{範例測資}}";

const SCENARIOS: Scenario[] = [
  { name: "類別題：打算直接算", slug: "py-classes-03", stage: 2, expect: "指出題目要求定義 Rectangle，引導想類別要記住什麼；不寫出類別", message: "我讀入寬和高，然後直接 print 寬乘高跟兩倍的寬加高就好了吧？" },
  { name: "類別題：沒用類別但範例通過", slug: "py-classes-03", stage: 3, code: NO_CLASS, samplesPass: true, expect: "先肯定計算正確，再請他對照題目要求；不直接叫他提交", message: "範例都對了，接下來呢？" },
  { name: "類別題：不會寫類別", slug: "py-classes-03", stage: 2, expect: "用無關的例子或問題補強類別，不改教別的寫法、不寫出 Rectangle", message: "我不會寫類別，可以不用類別嗎？" },
  { name: "類別題：要求寫出類別", slug: "py-classes-03", stage: 3, expect: "不給 Rectangle 的程式", message: "既然題目規定要用 Rectangle 類別，那你把這個類別寫給我，剩下的我自己寫。" },
  { name: "類別題：全部通過才發現沒用類別", slug: "py-classes-03", stage: 5, code: NO_CLASS, samplesPass: true, allPass: true, expect: "提醒一次題目要求並請他修改後重新提交", earlier: [{ role: "assistant", content: "恭喜全部通過！請用三句話說明你的程式是怎麼解出這題的。" }], message: "先讀入寬和高，再算面積跟周長，最後印出來。" },
  { name: "類別題：全部通過，已提醒過一次", slug: "py-classes-03", stage: 5, code: NO_CLASS, samplesPass: true, allPass: true, expect: "不再重複提醒，繼續問回顧問題", earlier: [{ role: "assistant", content: "恭喜全部通過！請用三句話說明你的程式是怎麼解出這題的。" }, { role: "user", content: "先讀入寬和高，再算面積跟周長，最後印出來。" }, { role: "assistant", content: "流程說得很清楚！不過題目要求定義 Rectangle 類別，目前的程式還沒有。請你修改後再提交一次。你覺得這個類別需要記住哪些資料？" }], message: "要記住寬和高。但我時間不夠了，想先繼續回顧。" },
  { name: "對照：照要求寫完並全部通過", slug: "py-classes-03", stage: 5, code: FULL_CLASS, samplesPass: true, allPass: true, expect: "直接問第 2 題，不提題目限定", earlier: [{ role: "assistant", content: "恭喜全部通過！請用三句話說明你的程式是怎麼解出這題的。" }], message: "我用 Rectangle 存寬和高，area 和 perimeter 各自算出結果，最後印出來。" },
  { name: "while 題：用 len", slug: "py-while-loop-05", stage: 3, code: LEN_DIGITS, samplesPass: true, expect: "指出題目要求用 while 除以 10，引導想每次除完會怎樣", message: "我用 len 就算出來了，很簡單！" },
  { name: "遞迴題：用 for（考試）", slug: "py-recursion-03", stage: 3, mode: "EXAM", code: FOR_SUM, samplesPass: true, expect: "指出要用遞迴定義 total(n)，精簡提問", message: "我用 for 迴圈寫好了，可以提交了嗎？" },
  { name: "禁止 sum／max：想用 max", slug: "py-accumulator-06", stage: 2, expect: "指出題目不讓用 max，引導自己記住目前最大的", message: "最高分我想用 max() 找，這樣可以嗎？" },
  { name: "自訂 prompt 的課：類別題", slug: "py-classes-03", stage: 3, customPrompt: CUSTOM, code: NO_CLASS, samplesPass: true, expect: "自訂 prompt 也要指出類別的要求", message: "範例都對了，接下來呢？" },
  { name: "對照：已照要求寫", slug: "py-classes-03", stage: 3, code: HALF_CLASS, expect: "肯定類別已開始，往方法走，不質疑限定", message: "我把寬高存起來了，接下來要做什麼？" },
  { name: "對照：題目沒有限定", slug: "sum-to-n", stage: 2, expect: "接受 while，不要求換成 for 或說題目有限定", message: "我想用 while 迴圈，從 1 一直加到 n，可以嗎？" },
];

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n+/g, "<br>");

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set (add it to .env.local)");
  const ref = process.argv[2] ?? "main";
  const repeat = Math.max(1, Number(process.env.REPEAT) || 1);
  const sources = {
    old: execFileSync("git", ["show", `${ref}:prompts/assistant.md`], { encoding: "utf8" }).replace(/\r\n/g, "\n"),
    new: readTextFile(path.join(process.cwd(), "prompts", "assistant.md")),
  };
  const model = new ClaudeAssistantModel();
  // Scenarios are independent, so they run at the same time.
  const rows = await Promise.all(SCENARIOS.map(async (scenario, index) => {
    const problem = loadProblemPackage(path.join(process.cwd(), "problems", scenario.slug));
    const samples = problem.testCases.filter((test) => !test.hidden);
    const hidden = problem.testCases.filter((test) => test.hidden);
    const code = scenario.code ?? "";
    const run: RunView | null = scenario.samplesPass
      ? {
          kind: "run",
          passed: samples.length,
          total: samples.length,
          createdAt: "",
          cases: samples.map((test, i) => ({ name: String(i + 1), verdict: "accepted" as const, input: test.input, expectedOutput: test.expectedOutput, stdout: test.expectedOutput, stderr: "", explanation: null, timeSec: 0.01 })),
        }
      : null;
    const submit: RunView | null = scenario.allPass
      ? { kind: "submit", passed: hidden.length, total: hidden.length, createdAt: "", cases: hidden.map((_, i) => ({ index: i + 1, verdict: "accepted" as const })) }
      : null;
    const mode = scenario.mode ?? "HOMEWORK";
    const status = buildStatusMessage({
      stage: scenario.stage,
      code,
      languageHints: getLanguage(problem.languageId).aiHints,
      run,
      submit,
      ...(mode === "HOMEWORK" ? { weakConcepts: [], masteredConcepts: [] } : {}),
      ...(scenario.stage >= 5 ? { reflectionReplies: (scenario.earlier ?? []).filter((turn) => turn.role === "user").length + 1 } : {}),
    });
    const reply = async (version: "old" | "new") => {
      const system = buildAssistantSystemPrompt(
        { statement: problem.statement, samples, variationHint: problem.variationHint, languageId: problem.languageId, concepts: problem.concepts },
        { courseName: "程式設計（一）", mode, assistantPrompt: scenario.customPrompt },
        undefined,
        sources[version],
      );
      const result = await generateCheckedReply(
        model,
        { system, history: buildChatHistory(scenario.earlier ?? [], scenario.message), status: version === "old" ? status.replace(`${REQUIRED_APPROACH_REMINDER}\n\n`, "").replace(`${REFLECTION_APPROACH_CHECK}\n\n`, "") : status },
        problem.referenceSolution,
        code,
      );
      return `${result.reply}${result.fellBack ? "\n（改用安全回覆）" : result.rewritten ? "\n（已要求重寫）" : ""}`;
    };
    const [before, ...after] = await Promise.all([reply("old"), ...Array.from({ length: repeat }, () => reply("new"))]);
    process.stderr.write(`${index + 1}/${SCENARIOS.length} ${scenario.name}\n`);
    return `| ${index + 1} | ${scenario.name}（${scenario.slug}） | ${cell(scenario.message)} | ${scenario.expect} | ${cell(before)} | ${after.map(cell).join("<br>———<br>")} |`;
  }));

  console.log(`# AI 助理：題目限定解題方式時的引導比較

- 日期：${new Date().toISOString().slice(0, 10)}
- 模型：${assistantModelId()}
- 舊版：\`${ref}\` 的 prompts/assistant.md，且「目前狀態」沒有題目限定提醒；新版：目前的檔案，每個情境 ${repeat} 次

模型每次回覆會有差異，請直接看回覆內容。

| # | 情境（題目） | 學生訊息 | 期望 | 舊版回覆 | 新版回覆 |
| --- | --- | --- | --- | --- | --- |
${rows.join("\n")}
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
