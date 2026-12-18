import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AssistantModel, ModelRequest, ModelReply } from "./model";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
  chatMessage: { findMany: vi.fn(), create: vi.fn() },
  courseProblem: { findUnique: vi.fn(), findMany: vi.fn() },
  course: { findUnique: vi.fn(async () => null) },
  conceptObservation: { findMany: vi.fn(), createMany: vi.fn() },
  placementTest: { findMany: vi.fn<(query: { where: unknown }) => Promise<unknown[]>>(async () => []) },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));
vi.mock("@/lib/attempts/run", () => ({ latestRunViews: async () => ({ run: null, submit: null }) }));
const reviews = vi.hoisted(() => ({ startReview: vi.fn(), listReviews: vi.fn(async () => []) }));
vi.mock("@/lib/self-study/reviews", async (original) => ({ ...(await original<typeof import("@/lib/self-study/reviews")>()), ...reviews }));

import { asksForLesson, CHAT_PER_MINUTE, generateCheckedReply, GREETING, LESSON_CORRECTION, MAX_MESSAGE_CHARS, NO_REVIEW_NOTE, respond, SELF_STUDY_GREETING } from "./assistant";
import { ENGLISH_REMINDER, SAFE_FALLBACK_REPLY, VIETNAMESE_REMINDER } from "./guards";
import { GREETING_EN, GREETING_VI, SAFE_FALLBACK_REPLY_EN, SAFE_FALLBACK_REPLY_VI } from "./chat-language";

const REFERENCE = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";
const SECRET_INPUT = "SECRET_99999";
const now = new Date("2026-11-27T08:00:00Z");

/** Model stub that replays the given replies and records what it was sent. */
function scripted(...replies: Partial<ModelReply>[]) {
  const calls: ModelRequest[] = [];
  const model: AssistantModel = {
    generate: async (request) => {
      calls.push(request);
      const next = replies[Math.min(calls.length - 1, replies.length - 1)];
      return { reply: "你覺得輸入是什麼？", stage: 1, inputTokens: 100, outputTokens: 20, ...next };
    },
  };
  return { model, calls };
}

function attemptRow(overrides: Record<string, unknown> = {}) {
  return {
    userId: "u1",
    status: "IN_PROGRESS",
    stage: 1,
    code: "n = int(input())",
    courseId: "c1",
    problemId: "p1",
    problem: {
      concepts: ["input", "for-range", "accumulator"],
      statement: "讀入 n，輸出 1 到 n 的總和。",
      languageId: "python-3",
      referenceSolution: REFERENCE,
      variationHint: null,
      testCases: [{ input: "5\n", expectedOutput: "15\n" }],
    },
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  db.attempt.findUnique.mockResolvedValue(attemptRow());
  db.chatMessage.findMany.mockResolvedValue([]);
  db.chatMessage.create.mockImplementation(async () => ({ id: "m-new", createdAt: now }));
  db.attempt.update.mockResolvedValue({});
  db.$transaction.mockImplementation(async (run: (tx: typeof db) => Promise<unknown>) => run(db));
  db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK" } });
  db.courseProblem.findMany.mockResolvedValue([]);
  db.attempt.findMany.mockResolvedValue([]);
  db.conceptObservation.findMany.mockResolvedValue([]);
  db.conceptObservation.createMany.mockResolvedValue({ count: 0 });
});

/** The data of the saved assistant message. */
const savedReply = () => db.chatMessage.create.mock.calls.at(-1)?.[0].data as { content: string; stage: number; inputTokens: number };

describe("respond", () => {
  it("records the assignment's assistant model on the reply, and a review problem follows its original's assignment", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", assistantModel: "sonnet" } });
    expect(await respond("a1", "u1", "嗨", scripted({}).model, now)).toMatchObject({ ok: true });
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ role: "ASSISTANT", model: "claude-sonnet-5-5" });

    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", assistantModel: null } });
    expect(await respond("a1", "u1", "嗨", scripted({}).model, now)).toMatchObject({ ok: true });
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ model: "claude-haiku-5-5" });

    db.attempt.findUnique.mockResolvedValue(attemptRow({ problemId: "review-p", reviewOfId: "a0", reviewOf: { problemId: "p1" }, reviewConceptId: "for-range" }));
    db.courseProblem.findUnique.mockImplementation(async (query: { where: { courseId_problemId: { problemId: string } } }) =>
      query.where.courseId_problemId.problemId === "p1" ? { assignment: { mode: "HOMEWORK", assistantModel: "sonnet" } } : null,
    );
    expect(await respond("a1", "u1", "嗨", scripted({}).model, now)).toMatchObject({ ok: true });
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ model: "claude-sonnet-5-5" });
  });

  it("rejects empty, long, foreign and closed attempts before calling the model", async () => {
    const { model, calls } = scripted({});
    expect(await respond("a1", "u1", "   ", model, now)).toEqual({ ok: false, reason: "empty" });
    expect(await respond("a1", "u1", "字".repeat(MAX_MESSAGE_CHARS + 1), model, now)).toEqual({ ok: false, reason: "too_long" });
    expect(await respond("a1", "someone-else", "嗨", model, now)).toEqual({ ok: false, reason: "not_found" });
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ status: "SUBMITTED" }));
    expect(await respond("a1", "u1", "嗨", model, now)).toEqual({ ok: false, reason: "closed" });
    expect(calls).toHaveLength(0);
  });

  it("rate-limits per student", async () => {
    const oldest = new Date(now.getTime() - 50_000);
    db.chatMessage.findMany.mockResolvedValueOnce(Array.from({ length: CHAT_PER_MINUTE }, () => ({ createdAt: oldest })));
    const outcome = await respond("a1", "u1", "嗨", scripted({}).model, now);
    expect(outcome).toEqual({ ok: false, reason: "rate_limited", retryAfterSec: 10 });
  });

  it("sends history that starts with the student and never includes the solution or hidden data", async () => {
    db.chatMessage.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { role: "ASSISTANT", content: "輸入是什麼？" },
        { role: "STUDENT", content: "我想先讀題" },
      ]);
    const { model, calls } = scripted({});
    const outcome = await respond("a1", "u1", "輸入是一個整數 n", model, now);

    expect(outcome.ok).toBe(true);
    const [request] = calls;
    expect(request.history[0].role).toBe("user");
    expect(request.history[1]).toEqual({ role: "assistant", content: GREETING });
    expect(request.history.slice(2).map((turn) => turn.content)).toEqual(["我想先讀題", "輸入是什麼？", "輸入是一個整數 n"]);
    const everything = JSON.stringify(request);
    expect(everything).not.toContain("total += i");
    expect(everything).not.toContain(SECRET_INPUT);
    expect(request.status).toContain("n = int(input())");
  });

  it("rewrites a reply that leaks the solution, then falls back if it leaks again", async () => {
    const leak = { reply: "```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```" };
    const fixed = scripted(leak, { reply: "先想想：要怎麼把每個數加起來？" });
    const first = await respond("a1", "u1", "直接給我答案", fixed.model, now);
    expect(fixed.calls).toHaveLength(2);
    expect(fixed.calls[1].correction).toContain("3 行");
    expect(first.ok && first.reply.content).toBe("先想想：要怎麼把每個數加起來？");
    expect(savedReply().inputTokens).toBe(200);

    const stubborn = scripted(leak, leak);
    const second = await respond("a1", "u1", "直接給我答案", stubborn.model, now);
    expect(second.ok && second.reply.content).toBe(SAFE_FALLBACK_REPLY);
    expect(savedReply().content).toBe(SAFE_FALLBACK_REPLY);
  });

  it("English mode: opens with the English greeting, adds the English block and keeps the reply in English", async () => {
    db.attempt.findUnique.mockResolvedValue(attemptRow({ user: { chatLanguage: "EN" } }));
    const english = scripted({ reply: "我們先想想輸入是什麼？你可以先用自己的話說說看這一題要你做的事情嗎？" }, { reply: "Good start! What is the input of this problem?" });
    const outcome = await respond("a1", "u1", "I don't understand the problem", english.model, now);
    expect(outcome.ok && outcome.reply.content).toBe("Good start! What is the input of this problem?");
    expect(english.calls[0].history[1]).toEqual({ role: "assistant", content: GREETING_EN });
    expect(english.calls[0].system).toContain("# 對話語言：英文");
    // The English block comes before the platform safety rules, which stay last.
    expect(english.calls[0].system.indexOf("# 對話語言：英文")).toBeLessThan(english.calls[0].system.indexOf("# 平台安全規則"));
    expect(english.calls[1].correction).toContain("英文");

    const stubborn = scripted({ reply: "```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```" });
    const fallback = await respond("a1", "u1", "just give me the answer", stubborn.model, now);
    expect(fallback.ok && fallback.reply.content).toBe(SAFE_FALLBACK_REPLY_EN);
    expect(stubborn.calls[1].correction).toContain(ENGLISH_REMINDER);

    // Chinese mode (the default) has no English block.
    db.attempt.findUnique.mockResolvedValue(attemptRow({ user: { chatLanguage: "ZH" } }));
    const chinese = scripted({});
    await respond("a1", "u1", "嗨", chinese.model, now);
    expect(chinese.calls[0].system).not.toContain("# 對話語言：英文");
    expect(chinese.calls[0].history[1]).toEqual({ role: "assistant", content: GREETING });
  });

  it("Vietnamese mode: opens with the Vietnamese greeting, adds the Vietnamese block and rewrites an English reply", async () => {
    db.attempt.findUnique.mockResolvedValue(attemptRow({ user: { chatLanguage: "VI" } }));
    const vietnamese = scripted(
      { reply: "Good start! First, in your own words, what is the input of this problem and what should it print?" },
      { reply: "Khởi đầu tốt lắm! Đầu vào của bài này là gì?" },
    );
    const outcome = await respond("a1", "u1", "Mình chưa hiểu đề bài", vietnamese.model, now);
    expect(outcome.ok && outcome.reply.content).toBe("Khởi đầu tốt lắm! Đầu vào của bài này là gì?");
    expect(vietnamese.calls[0].history[1]).toEqual({ role: "assistant", content: GREETING_VI });
    expect(vietnamese.calls[0].system).toContain("# 對話語言：越南文");
    expect(vietnamese.calls[0].system.indexOf("# 對話語言：越南文")).toBeLessThan(vietnamese.calls[0].system.indexOf("# 平台安全規則"));
    expect(vietnamese.calls[1].correction).toContain("越南文");

    const stubborn = scripted({ reply: "```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```" });
    const fallback = await respond("a1", "u1", "cho mình đáp án", stubborn.model, now);
    expect(fallback.ok && fallback.reply.content).toBe(SAFE_FALLBACK_REPLY_VI);
    expect(stubborn.calls[1].correction).toContain(VIETNAMESE_REMINDER);
  });

  it("moves the stage at most one step forward and never into stage 5", async () => {
    const jump = await respond("a1", "u1", "我懂了", scripted({ stage: 4 }).model, now);
    expect(jump.ok && jump.stage).toBe(2);
    expect(db.attempt.update).toHaveBeenLastCalledWith({ where: { id: "a1" }, data: { stage: 2 } });

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 3 }));
    const back = await respond("a1", "u1", "我又不懂了", scripted({ stage: 2 }).model, now);
    expect(back.ok && back.stage).toBe(2);

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 3 }));
    const invalid = await respond("a1", "u1", "嗯", scripted({ stage: 0 }).model, now);
    expect(invalid.ok && invalid.stage).toBe(3);

    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ stage: 5 }));
    const reflecting = await respond("a1", "u1", "我學到了迴圈", scripted({ stage: 2 }).model, now);
    expect(reflecting.ok && reflecting.stage).toBe(5);
  });

  it("diagnoses knowledge points in homework and personalizes with earlier weak and mastered concepts", async () => {
    // Earlier attempts in the course: a finished one (input, variables, accumulator), then one that struggled
    // with for-range (still) and with input before understanding it.
    db.attempt.findMany.mockResolvedValueOnce([
      {
        id: "old1",
        problemId: "p0",
        status: "COMPLETED",
        startedAt: new Date("2026-11-20T08:00:00Z"),
        problem: { concepts: ["input", "variables", "accumulator"] },
        observations: [],
        runs: [{ passedCount: 5, totalCount: 5 }],
      },
      {
        id: "old2",
        problemId: "p9",
        status: "IN_PROGRESS",
        startedAt: new Date("2026-11-25T08:00:00Z"),
        problem: { concepts: ["for-range"] },
        observations: [
          { conceptId: "input", signal: "STRUGGLING" },
          { conceptId: "for-range", signal: "STRUGGLING" },
          { conceptId: "input", signal: "UNDERSTOOD" },
        ],
        runs: [],
      },
    ]);
    db.courseProblem.findMany.mockResolvedValueOnce([
      { problemId: "p0", assignment: { mode: "HOMEWORK" } },
      { problemId: "p9", assignment: { mode: "HOMEWORK" } },
    ]);
    // This attempt so far: already noted accumulator as struggling (read for the profile, then for the diagnosis).
    db.conceptObservation.findMany.mockResolvedValue([{ conceptId: "accumulator", signal: "STRUGGLING" }]);
    const { model, calls } = scripted({
      diagnosis: [
        { concept: "for-range", signal: "struggling", evidence: "以為 range(1, n) 會包含 n" },
        { concept: "accumulator", signal: "struggling", evidence: "重複" },
        { concept: "teleport", signal: "understood", evidence: "不存在的知識點" },
      ],
    });
    const outcome = await respond("a1", "u1", "range 是什麼我不懂", model, now);
    expect(outcome.ok).toBe(true);

    const [request] = calls;
    expect(request.system).toContain("作答模式：課程模式（知識點診斷）");
    expect(request.system).toContain("- for-range：for 迴圈與 range");
    expect(request.status).toContain("這位學生在先前作業較弱的知識點：for 迴圈與 range（for-range）");
    // input and variables are mastered; accumulator is stuck on in this attempt, so it is left for review.
    expect(request.status).toContain("這位學生在先前作業已掌握的知識點：變數與指定（variables）、讀取輸入 input（input）");
    expect(request.status).not.toContain("累加與計數（accumulator）");
    expect(request.status).toContain("這位學生的起點程度：（還沒做起點檢測");
    expect(db.attempt.findMany.mock.calls[0][0].where).toEqual({ userId: "u1", courseId: "c1", id: { not: "a1" } });

    expect(db.conceptObservation.createMany).toHaveBeenCalledWith({
      data: [{ conceptId: "for-range", signal: "STRUGGLING", evidence: "以為 range(1, n) 會包含 n", attemptId: "a1", messageId: "m-new" }],
    });
  });

  it("only guides in an exam: no diagnosis, no earlier weak or mastered concepts", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM" } });
    const { model, calls } = scripted({ diagnosis: [{ concept: "for-range", signal: "struggling", evidence: "x" }] });
    const outcome = await respond("a1", "u1", "range 是什麼我不懂", model, now);
    expect(outcome.ok).toBe(true);
    expect(calls[0].system).toContain("作答模式：考試模式");
    expect(calls[0].system).not.toContain("作答模式：課程模式");
    expect(calls[0].status).not.toContain("較弱的知識點");
    expect(calls[0].status).not.toContain("已掌握的知識點");
    expect(calls[0].status).not.toContain("起點程度");
    expect(db.attempt.findMany).not.toHaveBeenCalled();
    expect(db.placementTest.findMany).not.toHaveBeenCalled();
    expect(db.conceptObservation.findMany).not.toHaveBeenCalled();
    expect(db.conceptObservation.createMany).not.toHaveBeenCalled();
  });

  it("lists the assignment's reference materials and keeps one the assistant points to, once per conversation", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", referenceConcepts: ["for-range", "accumulator"] } });
    const { model, calls } = scripted({ reference: "for-range" });
    const outcome = await respond("a1", "u1", "range 我不懂", model, now);
    expect(calls[0].system).toContain("# 參考教材");
    expect(calls[0].system).toContain("- for-range：for 迴圈與 range——");
    expect(calls[0].system).toContain("- reference：要在回覆下方附參考教材時填教材代號");
    expect(calls[0].status).toContain("這段對話已附過的參考教材：（還沒有）");
    expect(outcome.ok && outcome.reply.referenceId).toBe("for-range");
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ role: "ASSISTANT", referenceId: "for-range" });

    // Already given: not again, and the assistant is told so.
    db.chatMessage.findMany.mockImplementation(async (query: { where: { OR?: unknown } }) => (query.where.OR ? [{ referenceId: "for-range", taughtConceptId: null }] : []));
    const again = await respond("a1", "u1", "還是不懂", model, now);
    expect(calls[1].status).toContain("這段對話已附過的參考教材：for 迴圈與 range");
    expect(again.ok && again.reply).not.toHaveProperty("referenceId");
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ referenceId: null });
  });

  it("drops a reference that is not in the assignment's list, and lists none in an exam", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", referenceConcepts: ["for-range"] } });
    const { model } = scripted({ reference: "dicts" });
    const outcome = await respond("a1", "u1", "嗨", model, now);
    expect(outcome.ok && outcome.reply).not.toHaveProperty("referenceId");

    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM", referenceConcepts: ["for-range"] } });
    const exam = scripted({ reference: "for-range" });
    const examOutcome = await respond("a1", "u1", "嗨", exam.model, now);
    expect(exam.calls[0].system).not.toContain("# 參考教材");
    expect(exam.calls[0].system).toContain("- reference：一律填空字串。");
    expect(exam.calls[0].status).not.toContain("參考教材");
    expect(examOutcome.ok && examOutcome.reply).not.toHaveProperty("referenceId");
  });

  it("offers the problem's own materials in a teacher's preview", async () => {
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ courseId: null }));
    const { model, calls } = scripted({ reference: "accumulator" });
    const outcome = await respond("a1", "u1", "嗨", model, now);
    expect(calls[0].system).toContain("- input：讀取輸入 input——");
    expect(outcome.ok && outcome.reply.referenceId).toBe("accumulator");
  });

  it("diagnoses in a teacher's preview without looking up a course", async () => {
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ courseId: null }));
    const { model, calls } = scripted({});
    await respond("a1", "u1", "嗨", model, now);
    expect(db.courseProblem.findUnique).not.toHaveBeenCalled();
    expect(calls[0].system).toContain("作答模式：課程模式");
    expect(calls[0].status).toContain("較弱的知識點：（目前沒有）");
    expect(calls[0].status).toContain("已掌握的知識點：（目前沒有）");
    expect(calls[0].status).not.toContain("起點程度");
    expect(db.attempt.findMany).not.toHaveBeenCalled();
  });

  it("tells the assistant the student's starting level from the placement test", async () => {
    db.placementTest.findMany.mockResolvedValueOnce([
      {
        userId: "u1",
        status: "COMPLETED",
        level: "ADVANCED",
        selfAssessed: [],
        finishedAt: new Date("2026-11-20T08:00:00Z"),
        resultJson: { level: "ADVANCED", correct: 10, asked: 12, maxQuestions: 12, units: [], conceptScores: { "for-range": 0.85 } },
      },
    ]);
    const { model, calls } = scripted({});
    await respond("a1", "u1", "嗨", model, now);
    expect(calls[0].status).toContain("這位學生的起點程度：熟練（起點檢測答對 10/12 題）");
    expect(calls[0].status).toContain("已掌握的知識點：for 迴圈與 range（for-range）");
    expect(db.placementTest.findMany.mock.calls[0][0].where).toMatchObject({ userId: { in: ["u1"] }, languageId: "python-3" });
  });
});

describe("self-study", () => {
  // Self-study is the assignment's setting; a review problem follows the assignment of the problem it reviews.
  // One reply by default; `always` keeps it on for every lookup (a review problem also reads its original problem's assignment).
  const selfStudyCourse = (always = false) => {
    const row = { assignment: { mode: "HOMEWORK", referenceConcepts: [], selfStudy: true } } as never;
    if (always) db.courseProblem.findUnique.mockResolvedValue(row);
    else db.courseProblem.findUnique.mockResolvedValueOnce(row);
  };
  const link = { attemptId: "r1", href: "/courses/c1/practice/r1", title: "練習：for 迴圈", conceptName: "for 迴圈", status: "IN_PROGRESS" as const };
  const demo = "我們看一個例子：\n```python\nfor day in range(3):\n    print(day)\nfor c in 'ab':\n    print(c)\nprint('done')\n```\n你猜會印出什麼？";

  it("teaches with the self-study block, allows a 6-line demonstration and gives the review problem the assistant asked for", async () => {
    selfStudyCourse();
    reviews.startReview.mockResolvedValueOnce({ ok: true, review: link });
    const { model, calls } = scripted({ reply: demo, review: "for-range" });
    const outcome = await respond("a1", "u1", "還是不懂", model, now);
    expect(calls).toHaveLength(1);
    expect(calls[0].system).toContain("自學模式：講解與複習題");
    expect(calls[0].status).toContain("複習題：（本題還沒有出過複習題）");
    expect(reviews.startReview).toHaveBeenCalledWith("a1", "for-range", {});
    expect(outcome).toMatchObject({ ok: true, review: link });
    expect(savedReply().content).toBe(demo);
  });

  it("adds a note when no review problem could be found", async () => {
    selfStudyCourse();
    reviews.startReview.mockResolvedValueOnce({ ok: false, reason: "no_problem" });
    const { model } = scripted({ reply: "先做一題小練習。", review: "for-range" });
    const outcome = await respond("a1", "u1", "還是不懂", model, now);
    expect(outcome).toMatchObject({ ok: true });
    expect(savedReply().content).toBe(`先做一題小練習。\n\n${NO_REVIEW_NOTE}`);
  });

  it("ignores a review request and keeps the 3-line limit when self-study is off or on an exam", async () => {
    const { model, calls } = scripted({ reply: demo, review: "for-range" });
    await respond("a1", "u1", "還是不懂", model, now);
    expect(calls).toHaveLength(2);
    expect(calls[0].system).not.toContain("自學模式：講解與複習題");
    // An exam never teaches, even if its row says self-study.
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "EXAM", selfStudy: true } });
    const exam = scripted({ reply: "你覺得呢？", review: "for-range" });
    await respond("a1", "u1", "還是不懂", exam.model, now);
    expect(exam.calls[0].system).not.toContain("自學模式");
    expect(reviews.startReview).not.toHaveBeenCalled();
  });

  const updateData = () => db.attempt.update.mock.calls.at(-1)?.[0].data as { stage: number; keyPoints?: unknown };

  it("opens with the self-study greeting, asks for the key points first and saves the list", async () => {
    selfStudyCourse();
    const list = [
      { point: "看懂輸入和輸出", passed: false },
      { point: "用迴圈重複做固定次數", passed: false },
      { point: "把數字累加到變數", passed: false },
    ];
    const { model, calls } = scripted({ reply: "解這題要會：1. … 2. … 3. …", keyPoints: list });
    const outcome = await respond("a1", "u1", "準備好了", model, now);
    expect(calls[0].history[1]).toEqual({ role: "assistant", content: SELF_STUDY_GREETING });
    expect(calls[0].status).toContain("解題重點檢核：還沒整理");
    expect(updateData().keyPoints).toEqual(list.map((item) => ({ text: item.point, passed: false })));
    expect(outcome).toMatchObject({ ok: true, keyPoints: [{ text: "看懂輸入和輸出", passed: false }, { passed: false }, { passed: false }] });
  });

  it("only ticks points off once listed, and says the check is done when all are", async () => {
    selfStudyCourse();
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ keyPoints: [{ text: "看懂輸入和輸出", passed: true }, { text: "用迴圈", passed: false }] }));
    const { model, calls } = scripted({ keyPoints: [{ point: "改寫的重點", passed: false }, { point: "用迴圈", passed: true }, { point: "多的", passed: true }] });
    await respond("a1", "u1", "會印出 3 行", model, now);
    expect(calls[0].status).toContain("解題重點檢核：進行中");
    expect(calls[0].status).toContain("1. ［已確認］看懂輸入和輸出");
    expect(calls[0].status).toContain("這一輪檢核第 2 點");
    expect(updateData().keyPoints).toEqual([{ text: "看懂輸入和輸出", passed: true }, { text: "用迴圈", passed: true }]);

    selfStudyCourse();
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ keyPoints: [{ text: "看懂輸入和輸出", passed: true }, { text: "用迴圈", passed: true }] }));
    const done = scripted({ keyPoints: [] });
    await respond("a1", "u1", "接下來呢", done.model, now);
    expect(done.calls[0].status).toContain("解題重點檢核：已完成");
    expect(updateData().keyPoints).toBeUndefined();
  });

  it("keeps no list from a fallback reply or a list that is too short, and skips the check outside self-study", async () => {
    selfStudyCourse();
    const short = scripted({ keyPoints: [{ point: "只有一點", passed: false }] });
    expect(await respond("a1", "u1", "好", short.model, now)).toMatchObject({ ok: true, keyPoints: null });
    expect(updateData().keyPoints).toBeUndefined();

    const plain = scripted({ keyPoints: [{ point: "a", passed: false }, { point: "b", passed: false }] });
    const outcome = await respond("a1", "u1", "好", plain.model, now);
    expect(plain.calls[0].status).not.toContain("解題重點檢核");
    expect(plain.calls[0].history[1]).toEqual({ role: "assistant", content: GREETING });
    expect(outcome).not.toHaveProperty("keyPoints");
    expect(updateData().keyPoints).toBeUndefined();
  });

  it("counts the lessons per knowledge point and attaches the taught point's material", async () => {
    selfStudyCourse();
    // Self-study adds the problem's knowledge points and their prerequisites to the assignment's references.
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", referenceConcepts: [] } });
    const { model, calls } = scripted({ reply: demo, teach: "for-range" });
    const outcome = await respond("a1", "u1", "我沒學過 for", model, now);
    expect(calls[0].system).toContain("1. 教會知識點");
    expect(calls[0].system).toContain("- for-range：for 迴圈與 range——");
    expect(calls[0].system).toContain("- teach：這一輪回覆有照自學模式第 1 條講解");
    expect(calls[0].status).toContain("這段對話已講解過的觀念：（還沒有）");
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ role: "ASSISTANT", taughtConceptId: "for-range", referenceId: "for-range" });
    expect(outcome.ok && outcome.reply.referenceId).toBe("for-range");

    // Taught once before: the assistant is told to try another way, and the material is not given twice.
    selfStudyCourse();
    db.chatMessage.findMany.mockImplementation(async (query: { where: { OR?: unknown } }) =>
      query.where.OR ? [{ referenceId: "for-range", taughtConceptId: "for-range" }] : [],
    );
    const again = scripted({ reply: "換個方式看。", teach: "for-range" });
    const second = await respond("a1", "u1", "還是不太懂", again.model, now);
    expect(again.calls[0].status).toContain("- for-range（for 迴圈與 range）：講解 1 次；學生仍不會就換一種講法");
    expect(second.ok && second.reply).not.toHaveProperty("referenceId");
  });

  it("prefers the taught point's material, keeps the assistant's own otherwise, and drops an unknown taught concept or one outside self-study", async () => {
    selfStudyCourse();
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { mode: "HOMEWORK", referenceConcepts: [] } });
    const own = scripted({ reply: "看看這份。", teach: "for-range", reference: "accumulator" });
    await respond("a1", "u1", "好", own.model, now);
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ taughtConceptId: "for-range", referenceId: "for-range" });
    selfStudyCourse();
    const other = scripted({ reply: "看看這份。", reference: "accumulator" });
    await respond("a1", "u1", "好", other.model, now);
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ taughtConceptId: null, referenceId: "accumulator" });

    selfStudyCourse();
    const unknown = scripted({ reply: "好。", teach: "not-a-concept" });
    await respond("a1", "u1", "不懂", unknown.model, now);
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ taughtConceptId: null, referenceId: null });

    const off = scripted({ reply: "好。", teach: "for-range" });
    await respond("a1", "u1", "不懂", off.model, now);
    expect(off.calls[0].status).not.toContain("已講解過的觀念");
    expect(off.calls[0].system).toContain("- teach：一律填空字串。");
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ taughtConceptId: null, referenceId: null });
  });

  it("asks once for a lesson when a student who does not know a concept gets no example", async () => {
    expect(asksForLesson("我不會，迴圈我完全沒學過。")).toBe(true);
    expect(asksForLesson("我還是不太懂 coins += c")).toBe(true);
    expect(asksForLesson("會印出 3 行")).toBe(false);
    expect(asksForLesson("I don't understand loops, we never learned them")).toBe(true);
    expect(asksForLesson("I have no idea what a list is")).toBe(true);
    expect(asksForLesson("It prints 3 lines")).toBe(false);
    expect(asksForLesson("Mình không hiểu vòng lặp, mình chưa học cái này")).toBe(true);
    expect(asksForLesson("Mình chưa học".normalize("NFD"))).toBe(true);
    expect(asksForLesson("Nó in ra 3 dòng")).toBe(false);

    selfStudyCourse();
    const { model, calls } = scripted({ reply: "for 就像點名，先去讀教材吧。" }, { reply: demo, teach: "for-range" });
    await respond("a1", "u1", "迴圈我完全沒學過", model, now);
    expect(calls).toHaveLength(2);
    expect(calls[1].correction).toBe(LESSON_CORRECTION);
    expect(savedReply().content).toBe(demo);
    expect(db.chatMessage.create.mock.calls.at(-1)?.[0].data).toMatchObject({ taughtConceptId: "for-range" });

    // Not outside self-study, not when the student only answers.
    const plain = scripted({ reply: "你覺得呢？" });
    await respond("a1", "u1", "迴圈我完全沒學過", plain.model, now);
    expect(plain.calls).toHaveLength(1);
    selfStudyCourse();
    const answer = scripted({ reply: "對！" });
    await respond("a1", "u1", "會印出 3 行", answer.model, now);
    expect(answer.calls).toHaveLength(1);
  });

  it("uses the review block on a review problem and never opens another review from it", async () => {
    selfStudyCourse(true);
    db.attempt.findUnique.mockResolvedValueOnce(attemptRow({ reviewOfId: "a0", reviewConceptId: "for-range" }));
    const { model, calls } = scripted({ reply: demo, review: "for-range" });
    await respond("r1", "u1", "這是什麼", model, now);
    expect(calls).toHaveLength(1);
    expect(calls[0].system).toContain("作答模式：複習題");
    expect(calls[0].system).not.toContain("自學模式：講解與複習題");
    expect(calls[0].status).not.toContain("解題重點檢核");
    expect(reviews.startReview).not.toHaveBeenCalled();
  });
});

describe("generateCheckedReply lesson", () => {
  const request = { system: "S", history: [], status: "T" };
  const model = (...replies: Partial<ModelReply>[]) => {
    let call = 0;
    return { generate: async () => ({ reply: "好", stage: 1, inputTokens: 1, outputTokens: 1, ...replies[Math.min(call++, replies.length - 1)] }) } satisfies AssistantModel;
  };
  const example = "看這個：\n```python\nfor i in range(2):\n    print(i)\n```\n會印出什麼？";

  it("keeps a reply that already teaches, and skips the lesson when a review is asked for", async () => {
    expect(await generateCheckedReply(model({ reply: example, teach: "for-range" }), request, REFERENCE, "", 6, true)).not.toHaveProperty("lessonRequested");
    expect(await generateCheckedReply(model({ reply: "先做複習題。", review: "for-range" }), request, REFERENCE, "", 6, true)).not.toHaveProperty("lessonRequested");
  });

  it("keeps the first reply when the lesson fails the output check", async () => {
    const result = await generateCheckedReply(model({ reply: "先讀教材。" }, { reply: `\`\`\`python\n${REFERENCE}\`\`\``, teach: "for-range" }), request, REFERENCE, "", 6, true);
    expect(result).toMatchObject({ reply: "先讀教材。", lessonRequested: true, fellBack: false, inputTokens: 2 });
  });
});
