import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { ConceptMastery } from "@/lib/concepts/mastery";
import { actionFor, momentFor, momentText, NO_SUBMITS, submitHistory } from "./celebrate";
import { canGrantLate, examScore, markLevel, mythicQuota, mythicXp, selectMythic, type MythicCandidate, type MythicExam } from "./mythic";
import { cleanCompanionName, companionImage, SPECIES_IDS, STAGES, toStage } from "./species";
import { reflectionAnswered, stageFor, stageGates, xpEvents, type XpAttempt } from "./xp";

const day = (n: number) => new Date(Date.UTC(2026, 9, n));
const attempt = (overrides: Partial<XpAttempt>): XpAttempt => ({
  id: "a1",
  problemId: "p1",
  title: "從 1 加到 n",
  mode: "HOMEWORK",
  status: "COMPLETED",
  startedAt: day(1),
  difficulty: 2,
  concepts: ["for-range"],
  isReview: false,
  observations: [],
  reflected: false,
  publishedTotal: null,
  ...overrides,
});
const mastery = (conceptId: string, level: ConceptMastery["level"], attempts = 1): ConceptMastery => ({ conceptId, level, score: 0.9, attempts, struggled: 0, reinforced: 0 });
const points = (attempts: XpAttempt[], levels: ConceptMastery[] = []) => xpEvents(attempts, levels, (id) => id).map((event) => [event.kind, event.ref, event.points]);

describe("experience", () => {
  it("gives a finished problem 20 plus 10 per star, and 3 stars when unset", () => {
    expect(points([attempt({})])).toEqual([["solve", "p1", 40]]);
    expect(points([attempt({ difficulty: null })])).toEqual([["solve", "p1", 50]]);
  });

  it("gives nothing for unfinished, failed, locked or unassigned work", () => {
    expect(points([attempt({ status: "IN_PROGRESS" }), attempt({ status: "INCOMPLETE" }), attempt({ status: "LOCKED", publishedTotal: 80 }), attempt({ mode: null, publishedTotal: 80 })])).toEqual([]);
  });

  it("gives exams nothing: they count toward the mythic stage only", () => {
    expect(points([attempt({ mode: "EXAM", reflected: true, publishedTotal: 100 })])).toEqual([]);
  });

  it("adds reflection, a published grade and review problems, each once per problem", () => {
    const events = points([
      attempt({ reflected: true, publishedTotal: 85 }),
      attempt({ id: "a2", startedAt: day(2), reflected: true, publishedTotal: 90 }),
      attempt({ id: "r1", problemId: "p9", isReview: true, mode: null }),
      attempt({ id: "r2", problemId: "p8", isReview: true, mode: null, status: "INCOMPLETE" }),
    ]);
    expect(events).toEqual([
      ["solve", "p1", 40],
      ["reflection", "p1", 10],
      ["grade", "p1", 27],
      ["review", "r1", 20],
    ]);
  });

  it("counts an incomplete homework's published grade", () => {
    expect(points([attempt({ status: "INCOMPLETE", publishedTotal: 50 })])).toEqual([["grade", "p1", 15]]);
  });

  it("counts mastery shown by work, not by the placement test alone", () => {
    expect(points([attempt({ status: "INCOMPLETE" })], [mastery("for-range", "MASTERED"), mastery("dicts", "MASTERED", 0), mastery("lists", "DEVELOPING")])).toEqual([["mastery", "for-range", 40]]);
    expect(xpEvents([attempt({})], [mastery("for-range", "MASTERED")], () => "for 迴圈")[1]).toMatchObject({ label: "for 迴圈", attemptId: "a1" });
  });

  it("rewards getting unstuck: in the same problem, a later one or a review problem", () => {
    const stuck = [{ conceptId: "for-range", signal: "STRUGGLING" as const }];
    const helped = [...stuck, { conceptId: "for-range", signal: "UNDERSTOOD" as const }];
    const recovery = (attempts: XpAttempt[]) => points(attempts).filter(([kind]) => kind === "recovery");
    expect(recovery([attempt({ observations: helped })])).toHaveLength(1);
    expect(recovery([attempt({ observations: stuck })])).toHaveLength(0);
    expect(recovery([attempt({ observations: stuck }), attempt({ id: "a2", problemId: "p2", startedAt: day(2) })])).toHaveLength(1);
    expect(recovery([attempt({ observations: stuck, status: "IN_PROGRESS" }), attempt({ id: "r1", isReview: true, mode: null, startedAt: day(2) })])).toHaveLength(1);
    expect(recovery([attempt({}), attempt({ id: "a2", problemId: "p2", startedAt: day(2), observations: stuck })])).toHaveLength(0);
  });

  it("asks for three real answers to the reflection questions", () => {
    const opener = { role: "ASSISTANT", content: "回顧一下" };
    const say = (...lines: string[]) => [opener, ...lines.map((content) => ({ role: "STUDENT", content }))];
    expect(reflectionAnswered(say("我學會用 range 控制次數", "一開始忘了加一所以少算", "可以改成只加偶數"))).toBe(true);
    expect(reflectionAnswered(say("我學會用 range 控制次數", "不知道", "可以改成只加偶數"))).toBe(false);
    expect(reflectionAnswered(say("我學會用 range 控制次數", "我學會用 range 控制次數", "我學會用 range 控制次數！"))).toBe(false);
    expect(reflectionAnswered(say("哈哈哈哈哈哈", "啊啊啊啊啊啊", "aaaaaaa"))).toBe(false);
    expect(reflectionAnswered([])).toBe(false);
  });
});

describe("evolution", () => {
  const base = { hatched: true, xp: 0, mastered: 0, covered: 20, planned: null };
  it("hatches with the placement test and evolves when both numbers are reached", () => {
    expect(stageFor({ ...base, hatched: false, xp: 9999, mastered: 20 })).toBe(0);
    expect(stageFor(base)).toBe(1);
    expect(stageFor({ ...base, xp: 1000, mastered: 2 })).toBe(1);
    expect(stageFor({ ...base, xp: 1000, mastered: 3 })).toBe(2);
    expect(stageFor({ ...base, xp: 4000, mastered: 7 })).toBe(2);
    expect(stageFor({ ...base, xp: 4000, mastered: 8 })).toBe(3);
    // Never the mythic stage: only the teacher's settlement gives it.
    expect(stageFor({ ...base, xp: 99_999, mastered: 20 })).toBe(3);
  });

  it("lowers the experience for courses with fewer problems, never below 10 problems' worth", () => {
    expect(stageGates(40, 20)).toEqual({ grown: { xp: 500, concepts: 3 }, final: { xp: 2000, concepts: 8 } });
    expect(stageGates(200, 20).final.xp).toBe(4000);
    expect(stageGates(1, 2)).toEqual({ grown: { xp: 125, concepts: 3 }, final: { xp: 500, concepts: 3 } });
  });
});

describe("mythic stage", () => {
  const exam = (overrides: Partial<MythicExam> = {}): MythicExam => ({ id: "e1", title: "期中考", weight: 1, startsAt: day(1), endsAt: day(5), problemIds: ["p1", "p2"], ...overrides });
  const done = (problemId: string, total: number, published = true) => ({ problemId, status: "COMPLETED" as const, published, total });

  it("counts an exam once it is over and published, a missing problem as 0", () => {
    expect(examScore(exam(), [done("p1", 80), done("p2", 60)], day(3))).toEqual({ state: "done", score: 70, locked: false });
    expect(examScore(exam(), [done("p1", 80)], day(3))).toEqual({ state: "pending" });
    expect(examScore(exam(), [done("p1", 80)], day(6))).toEqual({ state: "done", score: 40, locked: false });
    expect(examScore(exam(), [], day(6))).toEqual({ state: "done", score: 0, locked: false });
    expect(examScore(exam(), [done("p1", 80), done("p2", 60, false)], day(6))).toEqual({ state: "pending" });
    expect(examScore(exam(), [done("p1", 80), { problemId: "p2", status: "LOCKED", published: false, total: 0 }], day(6))).toEqual({ state: "done", score: 40, locked: true });
  });

  it("treats a started exam without an end time as over only when settling", () => {
    expect(examScore(exam({ endsAt: null }), [], day(6))).toEqual({ state: "pending" });
    expect(examScore(exam({ endsAt: null }), [], day(6), true)).toEqual({ state: "done", score: 0, locked: false });
    expect(examScore(exam({ endsAt: null, startsAt: day(9) }), [], day(6), true)).toEqual({ state: "pending" });
  });

  it("weighs the exams to at most 1,000", () => {
    const exams = [exam({ weight: 1 }), exam({ id: "e2", weight: 3 })];
    expect(mythicXp(exams, [{ state: "done", score: 80, locked: false }, { state: "pending" }])).toBe(200);
    expect(mythicXp(exams, [{ state: "done", score: 100, locked: false }, { state: "done", score: 100, locked: false }])).toBe(1000);
    expect(mythicXp([exam({ weight: 0 })], [{ state: "done", score: 100, locked: false }])).toBe(0);
  });

  it("allows 10–15% of the class, at least one", () => {
    expect([1, 12, 20, 40, 60].map(mythicQuota)).toEqual([{ min: 1, max: 1 }, { min: 1, max: 1 }, { min: 2, max: 3 }, { min: 4, max: 6 }, { min: 6, max: 9 }]);
  });

  const student = (id: string, xp: number, overrides: Partial<MythicCandidate> = {}): MythicCandidate => ({ id, xp, masteredShare: 0.5, completedShare: 0.5, stage: 3, locked: false, ...overrides });

  it("takes the best eligible students up to the limit and leaves places empty", () => {
    expect(selectMythic([student("a", 900), student("b", 950), student("c", 800), student("d", 700)], { min: 2, max: 3 })).toEqual(["b", "a", "c"]);
    expect(selectMythic([student("a", 900, { stage: 2 }), student("b", 950, { locked: true }), student("c", 0), student("d", 300)], { min: 2, max: 3 })).toEqual(["d"]);
  });

  it("breaks ties by mastered concepts, then completed homework", () => {
    expect(selectMythic([student("a", 900, { completedShare: 0.9 }), student("b", 900, { masteredShare: 0.6 }), student("c", 900)], { min: 1, max: 2 })).toEqual(["b", "a"]);
  });

  it("keeps full ties together: out when enough are chosen, in otherwise", () => {
    const tied = [student("a", 950), student("b", 940), student("c", 900), student("d", 900)];
    expect(selectMythic(tied, { min: 2, max: 3 })).toEqual(["a", "b"]);
    expect(selectMythic(tied.slice(1), { min: 2, max: 2 })).toEqual(["b", "c", "d"]);
  });

  it("grants late only when a correction raised the student to the lowest chosen result", () => {
    const settled = { cutoffXp: 800, xpThen: 700 };
    expect(canGrantLate(student("a", 820), settled)).toBe(true);
    expect(canGrantLate(student("a", 790), settled)).toBe(false);
    // Left out by a tie at the settlement: nothing was corrected.
    expect(canGrantLate(student("a", 800), { cutoffXp: 800, xpThen: 800 })).toBe(false);
    expect(canGrantLate(student("a", 900, { stage: 4 }), settled)).toBe(false);
  });

  it("lights a mark for every published exam", () => {
    expect([0, 59, 60, 79, 80, 100].map(markLevel)).toEqual([1, 1, 2, 2, 3, 3]);
  });
});

describe("celebration", () => {
  const submits = (...passed: number[]) => submitHistory(passed.map((count) => ({ passed: count, total: 5 })));
  it("celebrates the first full pass, more after three failures, and nods at the next ones", () => {
    expect(momentFor(NO_SUBMITS, { passed: 5, total: 5 })).toEqual({ kind: "first-pass" });
    expect(momentFor(submits(1, 2), { passed: 5, total: 5 })).toEqual({ kind: "first-pass" });
    expect(momentFor(submits(1, 2, 2), { passed: 5, total: 5 })).toEqual({ kind: "persistent-pass" });
    expect(momentFor(submits(1, 1, 1, 5, 2), { passed: 5, total: 5 })).toEqual({ kind: "pass-again" });
  });

  it("encourages progress and stays quiet otherwise", () => {
    expect(momentFor(submits(1), { passed: 3, total: 5 })).toEqual({ kind: "progress", more: 2 });
    expect(momentFor(submits(3), { passed: 3, total: 5 })).toBeNull();
    expect(momentFor(submits(3), { passed: 0, total: 5 })).toBeNull();
    expect(momentFor(NO_SUBMITS, { passed: 3, total: 5 })).toBeNull();
    expect(momentFor(NO_SUBMITS, { passed: 0, total: 0 })).toBeNull();
  });

  it("takes turns between two celebrations and speaks the chat language", () => {
    expect([0, 1, 2].map((turn) => actionFor({ kind: "first-pass" }, turn))).toEqual(["celebrate-1", "celebrate-2", "celebrate-1"]);
    expect(actionFor({ kind: "persistent-pass" }, 0)).toBe("celebrate-special");
    expect(momentText({ kind: "progress", more: 2 }, "zh", 0)).toBe("比上次多通過 2 筆，繼續！");
    expect(momentText({ kind: "progress", more: 1 }, "en", 0)).toBe("1 more test passed than last time. Keep going!");
    expect(momentText({ kind: "first-pass" }, "vi", 1)).toContain("Tuyệt vời");
  });
});

describe("species", () => {
  it("has a still picture for every species and stage", () => {
    for (const species of SPECIES_IDS) for (const stage of STAGES) expect(existsSync(path.join("public", companionImage(species, stage))), `${species} ${stage}`).toBe(true);
  });

  it("cleans names and stages", () => {
    expect(cleanCompanionName("  小 \u200b火  ")).toBe("小 火");
    expect(cleanCompanionName("一二三四五六七八九十一二三")).toBeNull();
    expect(cleanCompanionName(" \n ")).toBeNull();
    expect([toStage(-1), toStage(2), toStage(9)]).toEqual([0, 2, 4]);
  });
});
