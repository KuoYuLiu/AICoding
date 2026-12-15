import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  attempt: { findUnique: vi.fn() },
  courseProblem: { findUnique: vi.fn() },
  grade: { updateMany: vi.fn() },
  gradeAuditLog: { create: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { applyAutoPublish } from "./auto-publish";
import { autoPublishHolds, flagKind, heldReasons, holdingFlags, type AutoPublishFacts } from "./auto-publish-rules";
import { toStoredGrade, DIMENSION_NAMES } from "./rubric";

const clean: AutoPublishFacts = {
  total: 75,
  confidence: "高",
  flags: [],
  pastedCount: 0,
  violationCount: 0,
  lowEngagement: false,
  incomplete: false,
  unfinishedReview: false,
  teacherNote: false,
};
const settings = { high: 90, low: 50 };

describe("flag kinds", () => {
  it("reads the tag the grader puts first", () => {
    expect(flagKind("【等級待確認】題目理解介於 2 與 3")).toBe("等級待確認");
    expect(flagKind(" [助理回應問題] 學生答錯卻被稱讚")).toBe("助理回應問題");
    expect(flagKind("【其他】沒有回答學習反饋問題")).toBe("其他");
    expect(flagKind("大段程式瞬間出現")).toBeNull();
    expect(flagKind("【別的】內容")).toBeNull();
  });
  it("holds on level and copying flags, and on untagged ones", () => {
    const flags = ["【其他】沒有回答學習反饋問題", "【等級待確認】a", "【助理回應問題】b", "【疑似抄襲】c", "舊格式的提醒"];
    expect(holdingFlags(flags)).toEqual(["【等級待確認】a", "【疑似抄襲】c", "舊格式的提醒"]);
  });
  it("publishes a grade whose only flags are 其他 or about the assistant", () => {
    expect(autoPublishHolds({ ...clean, flags: ["【其他】沒有回答學習反饋問題", "【助理回應問題】學生答錯卻被稱讚"] }, settings)).toEqual([]);
    expect(autoPublishHolds({ ...clean, flags: ["【其他】x", "【等級待確認】y"] }, settings)).toEqual(["AI 提醒：【等級待確認】y"]);
  });
});

describe("autoPublishHolds", () => {
  it("publishes an ordinary grade", () => {
    expect(autoPublishHolds(clean, settings)).toEqual([]);
    expect(autoPublishHolds({ ...clean, total: 89.9, confidence: "中" }, settings)).toEqual([]);
    expect(autoPublishHolds({ ...clean, total: 50.1 }, settings)).toEqual([]);
  });

  it("holds high and low totals, the thresholds included", () => {
    expect(autoPublishHolds({ ...clean, total: 90 }, settings)).toEqual(["總分 90，達 90 分以上"]);
    expect(autoPublishHolds({ ...clean, total: 50 }, settings)).toEqual(["總分 50，在 50 分以下"]);
    expect(autoPublishHolds({ ...clean, total: 80 }, { high: 80, low: 40 })).toHaveLength(1);
  });

  it("holds every concern and lists them all", () => {
    const holds = autoPublishHolds(
      { ...clean, confidence: "低", flags: ["大段程式瞬間出現"], pastedCount: 2, violationCount: 1, lowEngagement: true, incomplete: true, unfinishedReview: true, teacherNote: true },
      settings,
    );
    expect(holds).toEqual([
      "老師要求重改",
      "AI 評分信心低",
      "AI 提醒：大段程式瞬間出現",
      "疑似貼上 2 次",
      "離開畫面或防弊紀錄 1 次",
      "解題過程幾乎沒有和 AI 助理對話",
      "沒有通過全部隱藏測資",
      "自學複習題沒有完成",
    ]);
  });

  it("reads the reasons back from an audit entry", () => {
    expect(heldReasons({ reasons: ["疑似貼上 1 次", 3], total: 70 })).toEqual(["疑似貼上 1 次"]);
    expect(heldReasons(null)).toEqual([]);
  });
});

const stored = (level: number, confidence: "高" | "中" | "低" = "高") =>
  toStoredGrade({
    dimensions: DIMENSION_NAMES.map((name) => ({ name, level, evidence: ["第 1 輪"], comment: "" })),
    feedback_to_student: "很好",
    confidence,
    flags: [],
  });
const talk = [
  { role: "STUDENT", content: "輸入是一個整數 n" },
  { role: "STUDENT", content: "用迴圈從 1 加到 n" },
];
const record = { messages: talk, incomplete: false, edits: [] as { flagged: boolean }[] };

describe("applyAutoPublish", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    db.attempt.findUnique.mockResolvedValue({ courseId: "c1", problemId: "p1", status: "FINISHED", examEvents: [] });
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { autoPublish: true, autoPublishHigh: 90, autoPublishLow: 50 } });
    db.grade.updateMany.mockResolvedValue({ count: 1 });
  });

  it("does nothing when the assignment does not apply AI grades directly", async () => {
    db.courseProblem.findUnique.mockResolvedValue({ assignment: { autoPublish: false, autoPublishHigh: 90, autoPublishLow: 50 } });
    expect(await applyAutoPublish("g1", "a1", stored(3), record)).toBe("off");
    expect(db.grade.updateMany).not.toHaveBeenCalled();
    expect(db.gradeAuditLog.create).not.toHaveBeenCalled();
  });

  it("does nothing for a teacher's preview (no course)", async () => {
    db.attempt.findUnique.mockResolvedValue({ courseId: null, problemId: "p1", status: "FINISHED", examEvents: [] });
    expect(await applyAutoPublish("g1", "a1", stored(3), record)).toBe("off");
  });

  it("publishes a clean grade and logs it", async () => {
    expect(await applyAutoPublish("g1", "a1", stored(3), record)).toBe("published");
    expect(db.grade.updateMany).toHaveBeenCalledWith({ where: { id: "g1", status: "AI_GRADED" }, data: { status: "PUBLISHED" } });
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({ data: { gradeId: "g1", actorEmail: "ai-grader", action: "auto_published", detailJson: { total: 75 } } });
  });

  it("holds a high grade, pasted text and leave events, and says why", async () => {
    db.attempt.findUnique.mockResolvedValue({ courseId: "c1", problemId: "p1", status: "FINISHED", examEvents: [{ id: "e1" }, { id: "e2" }] });
    expect(await applyAutoPublish("g1", "a1", stored(4), { ...record, edits: [{ flagged: true }, { flagged: false }] })).toBe("held");
    expect(db.grade.updateMany).not.toHaveBeenCalled();
    expect(db.gradeAuditLog.create).toHaveBeenCalledWith({
      data: { gradeId: "g1", actorEmail: "ai-grader", action: "auto_publish_held", detailJson: { reasons: ["總分 100，達 90 分以上", "疑似貼上 1 次", "離開畫面或防弊紀錄 2 次"], total: 100 } },
    });
  });

  it("holds an attempt with almost no conversation", async () => {
    expect(await applyAutoPublish("g1", "a1", stored(3), { ...record, messages: [{ role: "STUDENT", content: "好" }] })).toBe("held");
  });

  it("leaves a grade a teacher already moved", async () => {
    db.grade.updateMany.mockResolvedValue({ count: 0 });
    expect(await applyAutoPublish("g1", "a1", stored(3), record)).toBe("held");
    expect(db.gradeAuditLog.create).not.toHaveBeenCalled();
  });
});
