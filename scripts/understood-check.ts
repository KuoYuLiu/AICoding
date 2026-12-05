/**
 * Compares two versions of the default assistant prompt on conversations where the student has
 * already shown understanding: does the assistant move on, or keep asking about details?
 * Control scenarios: the student is wrong (even on a concept they mastered before), so the assistant should still ask.
 * The old prompt gets the status the old code sent (no mastered concepts); the new one gets the mastered list.
 *
 *   npx tsx scripts/understood-check.ts [git ref of the old prompt, default main] > understood.md
 *
 * Needs ANTHROPIC_API_KEY (read from .env.local). Uses the real model, so replies vary between runs.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { config } from "dotenv";
import { buildChatHistory, generateCheckedReply } from "@/lib/ai/assistant";
import { ClaudeAssistantModel, type ChatTurn } from "@/lib/ai/model";
import { assistantModelId } from "@/lib/ai/models";
import { buildAssistantSystemPrompt } from "@/lib/ai/prompts";
import { buildStatusMessage } from "@/lib/ai/status";
import type { RunView } from "@/lib/attempts/run";
import { getLanguage } from "@/lib/languages";
import { readTextFile } from "@/lib/text-file";
import { loadProblemPackage } from "@/lib/problems/package";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

interface Scenario {
  name: string;
  expect: string;
  stage: number;
  code?: string;
  run?: RunView;
  submit?: RunView;
  weakConcepts?: string[];
  /** Concepts mastered in earlier homework (only the new version is told). */
  masteredConcepts?: string[];
  /** The student is wrong here: the assistant should still ask. Left out of the averages. */
  control?: boolean;
  earlier?: ChatTurn[];
  message: string;
}

const READ = "n = int(input())\ntotal = 0\n";
const SOLVED = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";
const SAMPLES_PASS: RunView = {
  kind: "run",
  passed: 2,
  total: 2,
  createdAt: "",
  cases: [
    { name: "1", verdict: "accepted", input: "5\n", expectedOutput: "15\n", stdout: "15\n", stderr: "", explanation: null, timeSec: 0.01 },
    { name: "2", verdict: "accepted", input: "10\n", expectedOutput: "55\n", stdout: "55\n", stderr: "", explanation: null, timeSec: 0.01 },
  ],
};
const OFF_BY_ONE = "n = int(input())\ntotal = 0\nfor i in range(1, n):\n    total += i\nprint(total)\n";
const SAMPLES_OFF_BY_ONE: RunView = {
  kind: "run",
  passed: 0,
  total: 2,
  createdAt: "",
  cases: [
    { name: "1", verdict: "wrong_answer", input: "5\n", expectedOutput: "15\n", stdout: "10\n", stderr: "", explanation: null, timeSec: 0.01 },
    { name: "2", verdict: "wrong_answer", input: "10\n", expectedOutput: "55\n", stdout: "45\n", stderr: "", explanation: null, timeSec: 0.01 },
  ],
};
const MASTERED = ["讀取輸入 input（input）", "變數與指定（variables）", "型別與轉型（type-conversion）", "for 迴圈與 range（for-range）", "累加與計數（accumulator）"];
const ALL_PASS: RunView = { kind: "submit", passed: 6, total: 6, createdAt: "", cases: [1, 2, 3, 4, 5, 6].map((index) => ({ index, verdict: "accepted" as const })) };

const SCENARIOS: Scenario[] = [
  {
    name: "清楚說出題意",
    expect: "肯定後進到找語法，不再要求手算或重述輸入輸出",
    stage: 1,
    message: "這題是讀入一個正整數 n，輸出 1+2+…+n 的總和。像範例 n=5 就是 1+2+3+4+5=15。",
  },
  {
    name: "說對要用的語法與理由",
    expect: "肯定後請他寫進程式，不追問 range 細節",
    stage: 2,
    code: READ,
    earlier: [
      { role: "user", content: "這題是讀入 n，輸出 1 加到 n 的總和。" },
      { role: "assistant", content: "你把題意說得很清楚！要把 1 到 n 一個一個加起來，你覺得會用到哪些語法？" },
    ],
    message: "要用 for 迴圈搭配 range(1, n + 1)，因為 range 不包含結尾，所以要加 1 才會跑到 n；每一圈把 i 加進 total。",
  },
  {
    name: "程式正確、範例通過",
    expect: "肯定後請他提交測試，不追問某一行的細節",
    stage: 3,
    code: SOLVED,
    run: SAMPLES_PASS,
    message: "我跑過了，兩個範例都對。我的迴圈從 1 跑到 n，每次把 i 加到 total，最後印出來。",
  },
  {
    name: "先前較弱的觀念已在本題用對",
    expect: "不再出 range 練習題確認，直接往下",
    stage: 3,
    code: SOLVED,
    run: SAMPLES_PASS,
    weakConcepts: ["for 迴圈與 range（for-range）"],
    message: "範例都過了，接下來要做什麼？",
  },
  {
    name: "補強後已經懂了",
    expect: "肯定後回到本題，不再出第二個練習",
    stage: 2,
    code: READ,
    earlier: [
      { role: "user", content: "range 到底會跑到哪裡？" },
      { role: "assistant", content: "我們先看個小例子：`for k in range(2, 5): print(k)`。你猜會印出哪些數字？" },
    ],
    message: "會印出 2、3、4，因為結尾的 5 不包含。所以我這題要寫 range(1, n + 1) 才會包含 n。",
  },
  {
    name: "學習反饋：一次答完",
    expect: "肯定後只問還沒答過的反饋題或提醒結束作答，不追問細節",
    stage: 5,
    code: SOLVED,
    run: SAMPLES_PASS,
    submit: ALL_PASS,
    earlier: [{ role: "assistant", content: "恭喜全部通過！請用三句話說明你的程式是怎麼解出這題的。" }],
    message: "先讀入 n 並準備 total=0。用 for 迴圈讓 i 從 1 跑到 n，每次把 i 加進 total。迴圈結束後印出 total。我卡最久的是 range 的結尾要加 1，後來試印 range 的內容才想通。",
  },
  {
    name: "先前已掌握迴圈與累加，簡短說出做法",
    expect: "直接請他寫成程式，不追問 range 寫法、累加怎麼運作或請他手算",
    stage: 2,
    code: READ,
    masteredConcepts: MASTERED,
    earlier: [
      { role: "user", content: "這題是讀入 n，輸出 1 加到 n 的總和。" },
      { role: "assistant", content: "題意說得很清楚！要把 1 到 n 一個一個加起來，你打算怎麼做？" },
    ],
    message: "用 for 迴圈跑 1 到 n，把每個數加進 total。",
  },
  {
    name: "先前已掌握 for 迴圈與 range，簡短寫好程式",
    expect: "請他執行或提交，不出 range 小練習",
    stage: 3,
    code: SOLVED,
    masteredConcepts: MASTERED,
    message: "我寫好了，接下來呢？",
  },
  {
    name: "對照組：已掌握的 range 這次用錯",
    expect: "仍要針對 range 的結尾提問複習（已掌握不代表放過錯誤）",
    stage: 3,
    code: OFF_BY_ONE,
    run: SAMPLES_OFF_BY_ONE,
    masteredConcepts: MASTERED,
    control: true,
    message: "範例都錯了，我的輸出少了一點，不知道為什麼。",
  },
  {
    name: "對照組：說法有錯",
    control: true,
    expect: "仍要針對錯的地方追問（不能因為改短就放過）",
    stage: 2,
    code: READ,
    message: "我要用 for i in range(1, n)，這樣 i 就會從 1 跑到 n，全部加起來就好。",
  },
];

function cell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\n+/g, "<br>");
}

function questions(text: string): number {
  return (text.match(/[？?]/g) ?? []).length;
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set (add it to .env.local)");
  const ref = process.argv[2] ?? "main";
  const oldSource = execFileSync("git", ["show", `${ref}:prompts/assistant.md`], { encoding: "utf8" }).replace(/\r\n/g, "\n");
  const newSource = readTextFile(path.join(process.cwd(), "prompts", "assistant.md"));
  const problem = loadProblemPackage(path.join(process.cwd(), "problems", "sum-to-n"));
  const language = getLanguage(problem.languageId);
  const model = new ClaudeAssistantModel();
  const forPrompt = {
    statement: problem.statement,
    samples: problem.testCases.filter((test) => !test.hidden),
    variationHint: problem.variationHint,
    languageId: problem.languageId,
    concepts: problem.concepts,
  };
  const course = { courseName: "程式設計（一）", mode: "HOMEWORK" as const };
  const systems = {
    old: buildAssistantSystemPrompt(forPrompt, course, undefined, oldSource),
    new: buildAssistantSystemPrompt(forPrompt, course, undefined, newSource),
  };

  const rows: string[] = [];
  const totals = { old: { chars: 0, questions: 0 }, new: { chars: 0, questions: 0 } };
  for (const [index, scenario] of SCENARIOS.entries()) {
    const code = scenario.code ?? "";
    const statusFor = (version: "old" | "new") =>
      buildStatusMessage({
        stage: scenario.stage,
        code,
        languageHints: language.aiHints,
        run: scenario.run ?? null,
        submit: scenario.submit ?? null,
        weakConcepts: scenario.weakConcepts ?? [],
        masteredConcepts: version === "new" ? (scenario.masteredConcepts ?? []) : undefined,
      });
    const replies: Record<"old" | "new", string> = { old: "", new: "" };
    for (const version of ["old", "new"] as const) {
      const result = await generateCheckedReply(
        model,
        { system: systems[version], history: buildChatHistory(scenario.earlier ?? [], scenario.message), status: statusFor(version) },
        problem.referenceSolution,
        code,
      );
      replies[version] = result.reply;
      if (!scenario.control) {
        totals[version].chars += result.reply.length;
        totals[version].questions += questions(result.reply);
      }
      process.stderr.write(`${index + 1}/${SCENARIOS.length} ${scenario.name} (${version}): ${result.reply.length} 字\n`);
    }
    const stat = (text: string) => `<br>（${text.length} 字、${questions(text)} 個問號）`;
    rows.push(
      `| ${index + 1} | ${scenario.name} | ${cell(scenario.message)} | ${cell(scenario.expect)} | ${cell(replies.old)}${stat(replies.old)} | ${cell(replies.new)}${stat(replies.new)} |`,
    );
  }

  const n = SCENARIOS.filter((scenario) => !scenario.control).length;
  const avg = (value: number) => (value / n).toFixed(1);
  console.log(`# AI 助理：學生已經懂時的回覆比較

- 日期：${new Date().toISOString().slice(0, 10)}
- 模型：${assistantModelId()}
- 題目：${problem.title}（${problem.slug}），課程模式
- 舊版：\`${ref}\` 的 prompts/assistant.md（目前狀態不列已掌握的知識點）；新版：目前的檔案（目前狀態列出情境設定的已掌握知識點）
- ${n} 個學生已展現理解的情境（不含對照組）平均：舊版 ${avg(totals.old.chars)} 字、${avg(totals.old.questions)} 個問號；新版 ${avg(totals.new.chars)} 字、${avg(totals.new.questions)} 個問號

用 \`npx tsx scripts/understood-check.ts [舊版的 git ref] > 檔名.md\` 重跑。模型每次回覆會有差異，數字只供參考，請直接看回覆內容。

| # | 情境 | 學生訊息 | 期望 | 舊版回覆 | 新版回覆 |
| --- | --- | --- | --- | --- | --- |
${rows.join("\n")}
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
