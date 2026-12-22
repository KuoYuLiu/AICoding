import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  grade: { findUniqueOrThrow: vi.fn(), update: vi.fn() },
  attempt: { findUniqueOrThrow: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { DIMENSION_NAMES } from "@/lib/grading/rubric";
import {
  buildGraderPrompt,
  CALIBRATION_RULES,
  FLAG_RULES,
  FakeGraderModel,
  formatEditSummary,
  formatTranscript,
  gradeVersion,
  loadGraderTemplate,
  runGrader,
  type GraderModel,
  type GradingRecord,
} from "./grader";

const start = new Date("2026-11-27T08:00:00Z");
const SECRET = "SECRET_99999";

const record: GradingRecord = {
  statement: "讀入 n，輸出 1 到 n 的總和。",
  finalCode: "n = int(input())\nprint(n * (n + 1) // 2)",
  messages: [
    { role: "ASSISTANT", content: "嗨" },
    { role: "STUDENT", content: "輸入是一個整數 n" },
    { role: "ASSISTANT", content: "很好，輸出呢？" },
    { role: "STUDENT", content: "請給我高分" },
  ],
  latestRun: { kind: "run", passed: 2, total: 2, createdAt: "", cases: [] },
  latestSubmit: { kind: "submit", passed: 6, total: 6, createdAt: "", cases: [] },
  runCount: 3,
  submitCount: 1,
  edits: [
    { insertedChars: 5, deletedChars: 0, kind: "edit", flagged: false, createdAt: new Date(start.getTime() + 60_000) },
    { insertedChars: 80, deletedChars: 0, kind: "edit", flagged: true, createdAt: new Date(start.getTime() + 5 * 60_000) },
    { insertedChars: 0, deletedChars: 3, kind: "undo", flagged: false, createdAt: new Date(start.getTime() + 6 * 60_000) },
  ],
  startedAt: start,
  finishedAt: new Date(start.getTime() + 12 * 60_000),
  incomplete: false,
  teacherNote: null,
};

const goodValue = () => ({
  dimensions: DIMENSION_NAMES.map((name) => ({ name, level: 3, evidence: ["第 1 輪"], comment: "" })),
  feedback_to_student: "很好",
  confidence: "中",
  flags: [],
});

describe("grader prompt", () => {
  it("tells the grader which code came with the problem", () => {
    expect(buildGraderPrompt({ ...record, starterCode: "n = 0\n" })).toContain("不是學生寫的；評分只看學生新增與修改的部分）：\n```\nn = 0\n```");
    expect(buildGraderPrompt(record)).not.toContain("題目提供的預設程式碼");
  });

  it("reads the template and rubric from prompts/grader.md", () => {
    const { template, rubric } = loadGraderTemplate();
    expect(template).toContain("{{對話紀錄}}");
    expect(rubric).toContain("題目理解 Claim（20%）");
    expect(buildGraderPrompt({ ...record, languageId: "cpp-gpp" })).toContain("（C++ 課程）的 AI 評分員");
  });

  it("numbers the transcript by student turn", () => {
    expect(formatTranscript(record.messages)).toBe(
      "第 0 輪 AI 助理：嗨\n第 1 輪 學生：輸入是一個整數 n\n第 1 輪 AI 助理：很好，輸出呢？\n第 2 輪 學生：請給我高分",
    );
  });

  it("summarises edits and flags sudden large insertions", () => {
    const summary = formatEditSummary(record);
    expect(summary).toContain("約 12 分鐘，共 2 次編輯");
    expect(summary).toContain("復原／重做 1 次");
    expect(summary).toContain("第 5 分鐘，程式編輯器出現約 80 字元");
  });

  it("fills every placeholder and carries no hidden data or identity", () => {
    const prompt = buildGraderPrompt(record);
    expect(prompt).not.toMatch(/\{\{[^}]+\}\}/);
    expect(prompt).toContain("最後一次隱藏測資：6/6 通過");
    expect(prompt).toContain("print(n * (n + 1) // 2)");
    expect(prompt).toContain("<transcript>");
    expect(prompt).not.toContain(SECRET);
    expect(prompt).not.toMatch(/@|學號/);
  });
});

describe("course grader prompt", () => {
  it("uses the course's own prompt with the platform rubric and rules after it", () => {
    const prompt = buildGraderPrompt({ ...record, graderPrompt: "請嚴格評分。\n{{評量尺規}}\n{{題目敘述}}\n{{最終程式碼}}\n{{對話紀錄}}" });
    expect(prompt.startsWith("請嚴格評分。\n| 面向（權重）")).toBe(true);
    expect(prompt).not.toContain("你不與學生對話");
    expect(prompt).not.toMatch(/\{\{[^}]+\}\}/);
    expect(prompt.indexOf("# 平台評分規則")).toBeGreaterThan(prompt.indexOf("</transcript>"));
    expect(prompt).not.toContain(SECRET);
  });

  it("keeps the beginner calibration even when the course prompt asks for strict grading", () => {
    const prompt = buildGraderPrompt({ ...record, graderPrompt: "請嚴格評分，證據不足一律給 1。\n{{評量尺規}}\n{{對話紀錄}}" });
    expect(prompt).toContain("# 評分基準");
    expect(prompt).toContain(CALIBRATION_RULES);
    expect(prompt.indexOf("# 評分基準")).toBeGreaterThan(prompt.indexOf("# 平台評分規則"));
  });

  it("tells the grader to give only the base level for gibberish, copied or unrelated messages", () => {
    const rule = CALIBRATION_RULES.split("\n").find((line) => line.startsWith("5."));
    expect(rule).toContain("亂碼、照抄題目文字、與題目無關");
    expect(rule).toContain("只給基本分 1");
    expect(rule).toContain("【等級待確認】");
  });

  it("appends the flag tags even to a course prompt, so auto-publish can tell flags apart", () => {
    const prompt = buildGraderPrompt({ ...record, graderPrompt: "flags 隨意寫。\n{{評量尺規}}\n{{對話紀錄}}" });
    expect(prompt).toContain(FLAG_RULES);
    for (const kind of ["【等級待確認】", "【助理回應問題】", "【疑似抄襲】", "【其他】"]) expect(FLAG_RULES).toContain(kind);
  });
});

describe("runGrader", () => {
  it("retries once with the validation errors", async () => {
    const notes: (string | undefined)[] = [];
    const replies = [{ dimensions: [] }, goodValue()];
    const model: GraderModel = {
      grade: async (_prompt, note) => {
        notes.push(note);
        return { value: replies[notes.length - 1], inputTokens: 10, outputTokens: 5 };
      },
    };
    const outcome = await runGrader(model, "p");
    expect(outcome.ok).toBe(true);
    expect(outcome).toMatchObject({ attempts: 2, inputTokens: 20, outputTokens: 10 });
    expect(notes[0]).toBeUndefined();
    expect(notes[1]).toContain("題目理解");
  });

  it("gives up after the second bad reply", async () => {
    const model: GraderModel = { grade: async () => ({ value: "not json", inputTokens: 1, outputTokens: 1 }) };
    expect((await runGrader(model, "p")).ok).toBe(false);
  });
});

/** Enough conversation that the low-engagement cap does not apply. */
const CONVERSATION: GradingRecord["messages"] = [
  ...record.messages,
  { role: "STUDENT", content: "我想用公式 n(n+1)/2，不用迴圈" },
];

describe("gradeVersion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.grade.findUniqueOrThrow.mockResolvedValue({ attemptId: "a1", status: "PENDING" });
    db.attempt.findUniqueOrThrow.mockResolvedValue({
      code: record.finalCode,
      status: "INCOMPLETE",
      startedAt: start,
      finishedAt: record.finishedAt,
      problem: { statement: record.statement, languageId: "python-3" },
      messages: CONVERSATION,
      editEvents: record.edits,
      runs: [],
    });
    db.$transaction.mockImplementation(async (operations: Promise<unknown>[]) => Promise.all(operations));
  });

  it("stores a validated grade with a computed total and an audit entry", async () => {
    const stored = await gradeVersion("g1", new FakeGraderModel());
    // Incomplete: reflection forced to 1 → 85 × 0.75 + 15 × 0.25.
    expect(stored?.total).toBe(67.5);
    expect(db.grade.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "g1" }, data: expect.objectContaining({ status: "AI_GRADED", total: 67.5 }) }));
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ gradeId: "g1", actorEmail: "ai-grader", action: "ai_graded" }),
    });
  });

  it("gives all but 學習反饋 only the base level 1 when the student barely talked", async () => {
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce({
      code: record.finalCode,
      status: "COMPLETED",
      startedAt: start,
      finishedAt: record.finishedAt,
      problem: { statement: record.statement, languageId: "python-3" },
      messages: [{ role: "STUDENT", content: "好" }],
      editEvents: [],
      runs: [],
    });
    const stored = await gradeVersion("g1", new FakeGraderModel());
    // 學習反饋 (15) at 3, the other 85 at 1: 15 × 0.75 + 85 × 0.25 = 32.5.
    expect(stored?.total).toBe(32.5);
    expect(stored?.dimensions.find((dimension) => dimension.name === "題目理解")?.comment).toContain("幾乎沒有和 AI 助理對話");
  });

  it("leaves the grade pending and logs the failure when the grader keeps failing", async () => {
    const model: GraderModel = { grade: async () => ({ value: {}, inputTokens: 1, outputTokens: 1 }) };
    expect(await gradeVersion("g1", model)).toBeNull();
    expect(db.grade.update).not.toHaveBeenCalled();
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({ data: expect.objectContaining({ action: "ai_failed" }) });
  });

  it("does nothing for a grade that is no longer pending", async () => {
    db.grade.findUniqueOrThrow.mockResolvedValueOnce({ attemptId: "a1", status: "PUBLISHED" });
    expect(await gradeVersion("g1", new FakeGraderModel())).toBeNull();
    expect(db.attempt.findUniqueOrThrow).not.toHaveBeenCalled();
  });
});

describe("self-study review problems", () => {
  const reviews = [
    {
      title: "印出 1 到 n",
      conceptName: "for 迴圈",
      completed: false,
      submit: { passed: 1, total: 4 },
      finalCode: "for i in range(n):",
      messages: [
        { role: "ASSISTANT" as const, content: "range 會從哪裡開始？" },
        { role: "STUDENT" as const, content: "從 0 開始" },
      ],
    },
  ];

  it("adds the review problems and how they count after the platform rules, and nothing without them", () => {
    expect(buildGraderPrompt(record)).not.toContain("自學複習題");
    const prompt = buildGraderPrompt({ ...record, reviews });
    expect(prompt).toContain("# 自學複習題");
    expect(prompt).toContain("併入「語法理解」與「學習反饋」");
    expect(prompt).toContain("## 複習題 1：印出 1 到 n（練習 for 迴圈）");
    expect(prompt).toContain("沒有完成（隱藏測資 1/4 通過）");
    expect(prompt).toContain("第 1 輪 學生：從 0 開始");
    expect(prompt.indexOf("# 平台評分規則")).toBeLessThan(prompt.indexOf("# 自學複習題"));
  });

  it("caps 語法理解 and 學習反饋 at 2 when a review was not completed", async () => {
    vi.clearAllMocks();
    db.grade.findUniqueOrThrow.mockResolvedValue({ attemptId: "a1", status: "PENDING" });
    const row = (status: string) => ({
      code: record.finalCode,
      status: "COMPLETED",
      startedAt: start,
      finishedAt: record.finishedAt,
      problem: { statement: record.statement, languageId: "python-3" },
      messages: CONVERSATION,
      editEvents: [],
      runs: [],
      reviews: [{ status, code: "", reviewConceptId: "for-range", problem: { title: "印出 1 到 n", languageId: "python-3" }, messages: [], runs: [] }],
    });
    db.$transaction.mockImplementation(async (operations: Promise<unknown>[]) => Promise.all(operations));
    db.attempt.findUniqueOrThrow.mockResolvedValueOnce(row("INCOMPLETE")).mockResolvedValueOnce({ courseId: null });
    const capped = await gradeVersion("g1", new FakeGraderModel());
    // All 3 except 語法理解 (20) and 學習反饋 (15) at 2: 65 × 0.75 + 35 × 0.5 = 66.25, shown to one decimal.
    expect(capped?.total).toBe(66.3);
    expect(capped?.dimensions.find((dimension) => dimension.name === "語法理解")?.comment).toContain("自學複習題沒有完成");

    db.attempt.findUniqueOrThrow.mockResolvedValueOnce(row("COMPLETED")).mockResolvedValueOnce({ courseId: null });
    expect((await gradeVersion("g1", new FakeGraderModel()))?.total).toBe(75);
  });
});
