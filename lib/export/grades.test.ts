import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ course: { findFirst: vi.fn() }, attempt: { findMany: vi.fn() } }));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { DEFAULT_FIELDS, exportCourseGrades, parseExportRequest } from "./grades";

const rows = (csv: string) => csv.replace(/^﻿/, "").trimEnd().split("\r\n");

beforeEach(() => {
  vi.resetAllMocks();
  db.course.findFirst.mockResolvedValue({
    name: "程式設計",
    roster: [
      { studentNumber: "A001", name: "王小明", userId: "u1", user: { email: "a@example.com" } },
      { studentNumber: "A002", name: "李小華", userId: null, user: null },
    ],
    problems: [
      { problemId: "p1", assignment: { title: "第一週", mode: "HOMEWORK" }, problem: { title: "加總" } },
      { problemId: "p2", assignment: { title: "期中", mode: "EXAM" }, problem: { title: "期中考" } },
    ],
  });
  db.attempt.findMany.mockResolvedValue([
    {
      userId: "u1",
      problemId: "p2",
      status: "COMPLETED",
      startedAt: new Date("2026-12-10T01:00:00Z"),
      finishedAt: new Date("2026-12-10T02:30:00Z"),
      leaveCount: 1,
      runs: [{ passedCount: 4, totalCount: 5 }],
      grades: [{ status: "PUBLISHED", total: 73, resultJson: { dimensions: [{ name: "題目理解", level: 3 }], feedback_to_student: "很好", total: 70, exam: { testWeight: 30, passed: 4, totalTests: 5, testScore: 24, thinkingScore: 49 } } }],
      messages: [
        { role: "STUDENT", content: "怎麼讀輸入？" },
        { role: "ASSISTANT", content: "你覺得 input() 會回傳什麼？" },
      ],
    },
  ]);
});

describe("parseExportRequest", () => {
  it("uses the default columns and every problem when nothing is given", () => {
    expect(parseExportRequest(new URLSearchParams())).toEqual({ scope: "all", problemIds: [], fields: DEFAULT_FIELDS });
  });

  it("keeps only known columns and rejects a bad scope or no columns", () => {
    expect(parseExportRequest(new URLSearchParams("scope=EXAM&problems=p1,p2&fields=name,evil,total"))).toEqual({ scope: "EXAM", problemIds: ["p1", "p2"], fields: ["name", "total"] });
    expect(parseExportRequest(new URLSearchParams("scope=other"))).toBeNull();
    expect(parseExportRequest(new URLSearchParams("fields=evil"))).toBeNull();
  });
});

describe("exportCourseGrades", () => {
  it("returns null for a course the user neither teaches nor assists on", async () => {
    db.course.findFirst.mockResolvedValueOnce(null);
    expect(await exportCourseGrades("c1", { id: "t2", role: "TEACHER" }, { scope: "all", problemIds: [], fields: ["name"] })).toBeNull();
    expect(db.course.findFirst.mock.calls[0][0].where).toEqual({ AND: [{ id: "c1" }, { OR: [{ ownerId: "t2" }, { staff: { some: { userId: "t2" } } }] }] });
  });

  it("lists every roster student for every problem, with exam scores in their own columns", async () => {
    const result = await exportCourseGrades("c1", { id: "t1", role: "TEACHER" }, { scope: "all", problemIds: [], fields: ["studentNumber", "name", "assignment", "problem", "mode", "status", "times", "tests", "scores", "total", "gradeStatus", "leaves"] });
    expect(result?.rows).toBe(4);
    expect(result?.fileName).toMatch(/^程式設計-全部-成績-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(rows(result!.csv)).toEqual([
      "學號,姓名,作業名稱,題目,類型,作答狀態,開始時間,結束時間,測資通過,測資總數,測資分,思路分,總分,成績狀態,離開次數",
      "A001,王小明,第一週,加總,作業,未作答,,,,,,,,,",
      "A001,王小明,期中,期中考,考試,已完成,2026-12-10 09:00,2026-12-10 10:30,4,5,24,49,73,已公佈,1",
      "A002,李小華,第一週,加總,作業,未作答,,,,,,,,,",
      "A002,李小華,期中,期中考,考試,未作答,,,,,,,,,",
    ]);
  });

  it("filters problems by scope and selection, and loads the chat only when asked", async () => {
    await exportCourseGrades("c1", { id: "t1", role: "TEACHER" }, { scope: "EXAM", problemIds: ["p2"], fields: ["name"] });
    expect(db.course.findFirst.mock.calls[0][0].select.problems.where).toEqual({ assignment: { mode: "EXAM" }, problemId: { in: ["p2"] } });
    expect(db.attempt.findMany.mock.calls[0][0].select.messages).toBeUndefined();

    const result = await exportCourseGrades("c1", { id: "t1", role: "TEACHER" }, { scope: "all", problemIds: [], fields: ["studentNumber", "levels", "feedback", "chat"] });
    expect(db.attempt.findMany.mock.calls[1][0].select.messages).toBeDefined();
    const lines = rows(result!.csv);
    expect(lines[0]).toBe("學號,題目理解（1–4）,找尋解答語法（1–4）,組合解題邏輯（1–4）,語法理解（1–4）,學習反饋（1–4）,給學生的回饋,AI 對話全文");
    expect(result!.csv).toContain('A001,3,,,,,很好,"學生：怎麼讀輸入？\nAI：你覺得 input() 會回傳什麼？"');
  });
});
