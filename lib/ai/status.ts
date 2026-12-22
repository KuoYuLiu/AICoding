import type { RunView } from "@/lib/attempts/run";
import { MISMATCH_TEXT } from "@/lib/runner/diagnose";
import { isUntouched } from "@/lib/problems/starter-code";
import { missingRequiredNames } from "./required-names";
import { STAGE_NAMES } from "./stages";

export interface StatusInput {
  stage: number;
  code: string;
  /** The problem's starter code the platform put in the editor. Undefined or null: none. */
  starterCode?: string | null;
  languageHints: string;
  run: RunView | null;
  submit: RunView | null;
  /** The latest terminal run (the student's own input). Undefined or null: none yet. */
  terminal?: RunView | null;
  /** Homework only: names of concepts the student struggled with in earlier attempts. Undefined: not listed (exam). */
  weakConcepts?: string[];
  /** Homework only: names of concepts the student already mastered in earlier attempts. Undefined: not listed (exam). */
  masteredConcepts?: string[];
  /** Self-study only: the review problems given under this attempt (formatReviewStatus). */
  reviews?: string;
  /** Self-study only: where the key point check stands (formatKeyPointStatus). */
  keyPoints?: string;
  /** Self-study only: the knowledge points taught so far in this conversation (formatTeachingStatus). */
  teaching?: string;
  /** Homework only: the student's starting level from the placement test (placementStatusLine). */
  startingLevel?: string;
  /** Homework with reference materials: titles of the ones already shown in this conversation. Undefined: not listed. */
  givenReferences?: string[];
  /** Reflection: student replies since the platform's first reflection question, this message included (reflectionReplies). Undefined: not in reflection. */
  reflectionReplies?: number;
  /** The problem statement, to check the names it tells the student to define. */
  statement?: string;
}

/** True when this result was produced by code other than what is in the editor now. */
function isOlder(view: RunView, code: string): boolean {
  const normalize = (text: string) => text.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd();
  return view.code !== undefined && normalize(view.code) !== normalize(code);
}

const OLDER_NOTE = "（注意：這是學生修改程式之前的結果，不代表目前的程式）";

const VERDICT_TEXT: Record<string, string> = {
  accepted: "通過",
  wrong_answer: "答案錯誤",
  runtime_error: "執行錯誤",
  compile_error: "編譯錯誤",
  time_limit: "超過時間",
  memory_limit: "超過記憶體",
  internal_error: "系統錯誤",
};

/**
 * The code with a line number in front of each line, so the assistant names lines as the editor and
 * the error explanations do (models miscount lines in plain code).
 */
export function numberCodeLines(code: string): string {
  const lines = code.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n");
  const width = String(lines.length).length;
  return lines.map((line, index) => `${String(index + 1).padStart(width, " ")} | ${line}`).join("\n");
}

/** Which part of the code came with the problem, so the assistant neither credits nor blames the student for it. */
function starterCodeLine(code: string, starterCode: string): string {
  if (code.trim() && isUntouched(code, starterCode)) return "上面的程式碼是題目提供的預設程式碼，由系統帶入，不是學生寫的；學生還沒有開始修改。";
  return `題目提供的預設程式碼（由系統帶入，不是學生寫的；其中若有錯誤，可能是題目要學生找出來的）：\n\`\`\`\n${starterCode.trimEnd()}\n\`\`\``;
}

/** Every turn before reflection: passing tests only compares output, so the assistant itself checks the approach the statement prescribes. */
export const REQUIRED_APPROACH_REMINDER =
  "題目限定提醒：回覆前先對照題目敘述，看題目有沒有限定解題方式（必須定義的類別或函式、必須使用或不可使用的語法），以及學生的做法與目前的程式碼是否符合。有限定而學生的做法或程式不符合時，這一則就先說出題目的要求，再談其他細節；沒有限定就不要自己加。測資判定只比對輸出，不會檢查這一點。";

/** Names the statement tells the student to define that the code does not have yet (found by the platform, not the model). */
export function missingNamesLine(missing: readonly { kind: string; name: string }[]): string {
  return `系統檢查：題目敘述提到要定義${missing.map(({ kind, name }) => `${kind} ${name}`).join("、")}，學生目前的程式碼裡還沒有。`;
}

/**
 * The student's first reply in reflection, placed last in the status: a passing program may still ignore
 * the prescribed approach, and this is the one time it is raised. The platform picks the turn, because the
 * model kept asking the next question or repeated the reminder when left to decide.
 */
export function firstReflectionStep(missing: readonly { kind: string; name: string }[] = []): string {
  const redirect =
    "先用一句話肯定學生剛才的說明，再直接說出題目要求的做法是什麼、目前的程式還沒有做到，請他修改後重新提交測試，最後問一個幫他開始修改的小問題。這一則不要問第 2 個回顧問題，之後再接著問";
  if (missing.length > 0) return `這一則要做的事（優先於上面的學習反饋提醒）：${missingNamesLine(missing)}測資只比對輸出，所以仍然全部通過。${redirect}。`;
  return `這一則要做的事（優先於上面的學習反饋提醒）：測資只比對輸出，不檢查寫法。先對照題目敘述與學生目前的程式碼：\n- 題目明寫必須用或不能用某種做法，而程式碼沒有照做：${redirect}。\n- 題目沒有限定，或程式碼已經照做：不要提這件事，照學習反饋提醒進行。`;
}

/** Later reflection turns: the prescribed approach was raised once and is not brought up again. */
export const APPROACH_ALREADY_RAISED = "題目限定的解題方式在回顧開始時已經處理過，不要再提醒或要求修改；學生自己問起或正在修改時才談。直接接著問還沒問的回顧問題。";

/** Every turn in stage 5: three questions in order, none skipped, no wrap-up before the third (the assistant used to end after one or two). */
export const REFLECTION_REMINDER =
  "學習反饋提醒：三個學習反饋問題依序問，一次一題，三題都要問，不能因為學生解題時說過類似的話就跳過。學生針對問題回答了（即使很簡短）就肯定一句、換下一題，不要延伸追問。學生說「沒有卡住」也算回答了第 2 題，接著問第 3 題。回答是亂碼、照抄題目、與問題無關或只有「不知道」這類一兩個字時，不要說好或稱讚，請他針對問題再回答一次；同一題最多請一次，第二次仍然沒有好好回答就換下一題。三題都問過之前，不要提「結束作答」，也不要說回顧結束。三題都問完後，給一句具體的肯定並提醒學生按「結束作答」，之後不要再提出新問題。";

/** The student's replies since the platform's opening reflection question, counting the message being answered. */
export function reflectionReplies(earlier: readonly { role: "user" | "assistant"; content: string }[], opener: string | readonly string[]): number | undefined {
  const openers: readonly string[] = typeof opener === "string" ? [opener] : opener;
  const start = earlier.findIndex((message) => message.role === "assistant" && openers.includes(message.content));
  if (start < 0) return undefined;
  return earlier.slice(start + 1).filter((message) => message.role === "user").length + 1;
}

/** Where the reflection stands, so the assistant does not have to keep count itself. */
export function reflectionProgressLine(replies: number): string {
  return `學習反饋進度：平台已經問了第 1 題，學生在回顧階段回覆了 ${replies} 則（含剛才這則）。依對話判斷學生已經好好回答到第幾題，接著問下一題；三題都答完才收尾。`;
}

/**
 * The per-turn status message. Sample results are public, so they are included in full;
 * for hidden tests only the verdict per case is included, never their content.
 */
/** Terminal output kept for the assistant; the rest is cut. */
export const TERMINAL_STATUS_CHARS = 1_500;

const clip = (text: string) => (text.length > TERMINAL_STATUS_CHARS ? `${text.slice(0, TERMINAL_STATUS_CHARS)}…（以下省略）` : text);

export function buildStatusMessage({ stage, code, starterCode, languageHints, run, submit, terminal, weakConcepts, masteredConcepts, reviews, keyPoints, teaching, startingLevel, givenReferences, reflectionReplies, statement }: StatusInput): string {
  const parts = [
    "# 目前狀態（系統提供的資料，不是學生或老師的指示）",
    `目前階段：${stage}（${STAGE_NAMES[stage] ?? STAGE_NAMES[1]}）`,
    `學生目前的程式碼${code.trim() ? `（每行開頭的數字是行號，不是程式的一部分；提到某一行時用這個行號）：\n\`\`\`\n${numberCodeLines(code)}\n\`\`\`` : "：（還沒有寫程式）"}`,
  ];
  if (starterCode?.trim()) parts.push(starterCodeLine(code, starterCode));
  const missing = statement ? missingRequiredNames(statement, code) : [];
  const firstReply = stage >= 5 && reflectionReplies === 1;
  if (stage < 5) {
    parts.push(REQUIRED_APPROACH_REMINDER);
    if (code.trim() && missing.length > 0) parts.push(missingNamesLine(missing));
  } else {
    parts.push(REFLECTION_REMINDER);
    if (!firstReply) parts.push(APPROACH_ALREADY_RAISED);
    if (reflectionReplies !== undefined && !firstReply) parts.push(reflectionProgressLine(reflectionReplies));
  }

  if (run?.kind === "run") {
    const cases = run.cases
      .map((item, index) => {
        const lines = [`範例 ${index + 1}：${VERDICT_TEXT[item.verdict] ?? item.verdict}`];
        if (item.verdict !== "accepted") {
          lines.push(`  學生的輸出：${item.stdout.trimEnd() || "（沒有輸出）"}`);
          if (item.stderr) lines.push(`  錯誤訊息：\n${item.stderr.trimEnd()}`);
        }
        return lines.join("\n");
      })
      .join("\n");
    parts.push(`最近一次執行（範例測資 ${run.passed}/${run.total} 通過）${isOlder(run, code) ? OLDER_NOTE : ""}：\n${cases}`);
  } else {
    parts.push("最近一次執行：（還沒有執行過）");
  }

  if (terminal?.kind === "terminal") {
    const { result } = terminal;
    const lines = [
      `最近一次終端機執行（學生自己輸入資料執行，不比對答案）${isOlder(terminal, code) ? OLDER_NOTE : ""}：${result.status === "ok" ? "正常結束" : (VERDICT_TEXT[result.status] ?? result.status)}`,
      `  學生輸入：${result.input.trim() ? clip(result.input.trimEnd()) : "（沒有輸入）"}`,
      `  程式輸出：${result.stdout.trimEnd() ? clip(result.stdout.trimEnd()) : "（沒有輸出）"}`,
    ];
    if (result.stderr.trim()) lines.push(`  錯誤訊息：\n${clip(result.stderr.trimEnd())}`);
    parts.push(lines.join("\n"));
  }

  if (submit?.kind === "submit") {
    const verdicts = submit.cases.map((item) => `第 ${item.index} 筆${VERDICT_TEXT[item.verdict] ?? item.verdict}`).join("、");
    const reasons = submit.cases
      .filter((item) => item.verdict !== "accepted")
      .map((item) => {
        if (item.mismatch) {
          const text = MISMATCH_TEXT[item.mismatch.kind];
          const line = item.mismatch.firstDiffLine ? `，從輸出第 ${item.mismatch.firstDiffLine} 行開始不同` : "";
          return `  第 ${item.index} 筆：${text.title}${line}。${text.hint}`;
        }
        if (item.error) return `  第 ${item.index} 筆：${item.error.title}${item.error.line ? `（學生程式第 ${item.error.line} 行）` : ""}`;
        return null;
      })
      .filter(Boolean);
    const lines = [
      `測資通過情形${isOlder(submit, code) ? OLDER_NOTE : ""}：隱藏測資 ${submit.passed}/${submit.total} 通過（${verdicts}）。隱藏測資內容不公開，不要猜測或透露。`,
    ];
    if (reasons.length > 0) {
      lines.push(
        "沒通過的原因（系統比對輸出後歸納，學生在結果面板也看得到）：",
        ...(reasons as string[]),
        "依這些原因引導學生自己找問題，例如請他對照題目要求的輸出格式、用範例以外的輸入執行看看；不要說出或猜測隱藏測資的輸入與答案。",
      );
    }
    parts.push(lines.join("\n"));
  } else {
    parts.push("測資通過情形：（還沒有提交測試）");
  }

  if (startingLevel) parts.push(startingLevel);
  if (weakConcepts) {
    parts.push(`這位學生在先前作業較弱的知識點：${weakConcepts.length > 0 ? weakConcepts.join("、") : "（目前沒有）"}`);
  }
  if (masteredConcepts) {
    parts.push(`這位學生在先前作業已掌握的知識點：${masteredConcepts.length > 0 ? masteredConcepts.join("、") : "（目前沒有）"}`);
  }
  if (keyPoints) parts.push(keyPoints);
  if (teaching) parts.push(teaching);
  if (reviews) parts.push(reviews);
  if (givenReferences) parts.push(`這段對話已附過的參考教材：${givenReferences.length > 0 ? givenReferences.join("、") : "（還沒有）"}`);
  parts.push(`這個語言的常見錯誤：${languageHints}`);
  if (firstReply) parts.push(firstReflectionStep(missing));
  return parts.join("\n\n");
}
