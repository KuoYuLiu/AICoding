import { describe, expect, it } from "vitest";
import { findQuestion, getPlacementQuestions, placementUnits, type OrderQuestion, type OutputQuestion } from "./bank";
import {
  CONCEPT_SCORE,
  choiceOrder,
  gradeAnswer,
  isFinished,
  levelFor,
  lineOrder,
  nextQuestionId,
  planQuestions,
  seededRandom,
  summarize,
  toPublicQuestion,
  type PlacementAnswer,
} from "./engine";

const LANG = "python-3";
const right = (questionId: string): PlacementAnswer => ({ questionId, correct: true, dontKnow: false });
const wrong = (questionId: string): PlacementAnswer => ({ questionId, correct: false, dontKnow: false });

describe("planQuestions", () => {
  it("asks two questions per unit, units from basic to advanced, reading output first", () => {
    const plan = planQuestions(LANG, [], seededRandom("a"));
    const units = placementUnits(LANG).map((unit) => unit.id);
    expect(plan).toHaveLength(units.length * 2);
    expect(plan.map((id) => findQuestion(LANG, id)?.unit)).toEqual(units.flatMap((unit) => [unit, unit]));
    const order = { output: 0, bug: 1, order: 2 };
    for (let i = 0; i < plan.length; i += 2) {
      const [a, b] = [findQuestion(LANG, plan[i])!, findQuestion(LANG, plan[i + 1])!];
      expect(order[a.type]).toBeLessThan(order[b.type]);
    }
  });

  it("avoids last time's questions on a retake where the unit has others", () => {
    const first = planQuestions(LANG, [], seededRandom("b"));
    const second = planQuestions(LANG, first, seededRandom("c"));
    // Three questions per unit: a retake can avoid one of each pair, so it shares at most one per unit.
    const shared = second.filter((id) => first.includes(id));
    expect(shared.length).toBeLessThanOrEqual(placementUnits(LANG).length);
    const unseen = getPlacementQuestions(LANG).filter((question) => !first.includes(question.id)).map((question) => question.id);
    for (const id of unseen) expect(second).toContain(id);
  });
});

describe("stopping", () => {
  const plan = ["q1", "q2", "q3", "q4", "q5", "q6"];
  it("ends after two wrong answers in a row", () => {
    expect(nextQuestionId(plan, [right("q1"), wrong("q2")])).toBe("q3");
    expect(nextQuestionId(plan, [right("q1"), wrong("q2"), wrong("q3")])).toBeNull();
    expect(isFinished(plan, [wrong("q1")])).toBe(false);
  });
  it("ends when every question is answered", () => {
    expect(nextQuestionId(plan, plan.map(right))).toBeNull();
    expect(nextQuestionId(plan, [])).toBe("q1");
  });
});

describe("gradeAnswer", () => {
  const output = getPlacementQuestions(LANG).find((question) => question.type === "output") as OutputQuestion;
  const order = getPlacementQuestions(LANG).find((question) => question.type === "order") as OrderQuestion;

  it("grades a choice by its shuffled position, the same way on every request", () => {
    const shown = choiceOrder("test-1", output);
    expect(choiceOrder("test-1", output)).toEqual(shown);
    const rightIndex = shown.indexOf(output.answer);
    expect(gradeAnswer("test-1", output, { choice: rightIndex })?.correct).toBe(true);
    expect(gradeAnswer("test-1", output, { choice: (rightIndex + 1) % 4 })?.correct).toBe(false);
    expect(gradeAnswer("test-1", output, { choice: 9 })).toBeNull();
    expect(gradeAnswer("test-1", output, { order: [0] })).toBeNull();
  });

  it("never shows the lines already in order, and grades the arranged text", () => {
    const shown = lineOrder("test-2", order).map((index) => order.lines[index]);
    expect(shown).not.toEqual(order.lines);
    const picks = order.lines.map((line) => shown.indexOf(line));
    expect(gradeAnswer("test-2", order, { order: picks })?.correct).toBe(true);
    expect(gradeAnswer("test-2", order, { order: [...picks].reverse() })?.correct).toBe(false);
    expect(gradeAnswer("test-2", order, { order: picks.slice(1) })).toBeNull();
    expect(gradeAnswer("test-2", order, { order: [picks[0], ...picks.slice(0, -1)] })).toBeNull();
  });

  it("accepts another right order where the question lists one", () => {
    const question = findQuestion("java", "java-oop-order") as OrderQuestion;
    const alternative = question.alternatives![0];
    const shown = lineOrder("t", question).map((index) => question.lines[index]);
    // Duplicate lines ("}") are matched to distinct shown positions.
    const used = new Set<number>();
    const picks = alternative.map((line) => {
      const index = shown.findIndex((text, i) => text === line && !used.has(i));
      used.add(index);
      return index;
    });
    expect(gradeAnswer("t", question, { order: picks })?.correct).toBe(true);
  });

  it("counts 'I don't know' as wrong", () => {
    expect(gradeAnswer("t", output, { dontKnow: true })).toEqual({ questionId: output.id, correct: false, dontKnow: true });
  });

  it("does not reveal the answer in what the student sees", () => {
    const shown = toPublicQuestion("t", output);
    expect(shown).not.toHaveProperty("answer");
    expect(new Set("choices" in shown ? shown.choices : [])).toEqual(new Set(output.choices));
  });
});

describe("levels and summary", () => {
  it("places by the share of a full test answered right, and a student who misses all basics as a beginner", () => {
    expect(levelFor(4, 12, 2)).toBe("BEGINNER");
    expect(levelFor(5, 12, 2)).toBe("INTERMEDIATE");
    expect(levelFor(8, 12, 2)).toBe("INTERMEDIATE");
    expect(levelFor(9, 12, 2)).toBe("ADVANCED");
    expect(levelFor(10, 12, 0)).toBe("BEGINNER");
  });

  it("scores each checked knowledge point and counts units", () => {
    const plan = planQuestions(LANG, [], seededRandom("s"));
    const [a, b, c, d] = plan;
    const summary = summarize(LANG, [right(a), right(b), right(c), wrong(d)]);
    expect(summary.correct).toBe(3);
    expect(summary.asked).toBe(4);
    expect(summary.maxQuestions).toBe(12);
    expect(summary.units[0]).toMatchObject({ unit: "basics", asked: 2, correct: 2 });
    expect(summary.units[1]).toMatchObject({ unit: "control", asked: 2, correct: 1 });
    expect(summary.units[2]).toMatchObject({ unit: "data", asked: 0, correct: 0 });
    expect(summary.level).toBe("BEGINNER");
    for (const conceptId of findQuestion(LANG, a)!.concepts) expect(summary.conceptScores[conceptId]).toBeGreaterThanOrEqual(CONCEPT_SCORE.wrong);
    // Concepts no asked question checked have no starting score.
    expect(summary.conceptScores.inheritance).toBeUndefined();
  });

  it("places a student who answers everything right as advanced", () => {
    const plan = planQuestions(LANG, [], seededRandom("all"));
    expect(summarize(LANG, plan.map(right)).level).toBe("ADVANCED");
  });
});
