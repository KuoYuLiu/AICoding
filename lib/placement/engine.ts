import type { UnitId } from "@/lib/concepts/catalog";
import { getPlacementQuestions, placementUnits, type PlacementQuestion } from "./bank";

/**
 * The adaptive placement test, as pure functions. Units go from basic to advanced, two questions each;
 * two wrong answers in a row end the test, so a beginner is not shown hard questions and a strong student
 * still finishes in a few minutes. "I don't know" counts as wrong.
 */

export const QUESTIONS_PER_UNIT = 2;
export const STOP_AFTER_WRONG = 2;

export type PlacementLevelName = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export const LEVEL_LABELS: Record<PlacementLevelName, string> = {
  BEGINNER: "初學",
  INTERMEDIATE: "有基礎",
  ADVANCED: "熟練",
};

export interface PlacementAnswer {
  questionId: string;
  correct: boolean;
  /** The student chose "這題我不會". */
  dontKnow: boolean;
}

/** Score a concept gets from one question: right, wrong. */
export const CONCEPT_SCORE = { correct: 0.85, wrong: 0.3 } as const;

type Random = () => number;

function shuffled<T>(items: T[], random: Random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A small seeded generator (mulberry32), so a question's shuffled choices stay the same on every request. */
export function seededRandom(seed: string): Random {
  let state = 0;
  for (let i = 0; i < seed.length; i += 1) state = (Math.imul(state ^ seed.charCodeAt(i), 2654435761) + i) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPE_ORDER = { output: 0, bug: 1, order: 2 } as const;

/**
 * Picks the questions for one test: per unit, two questions, preferring ones the student did not see last
 * time; within a unit, reading output comes before finding bugs and arranging lines.
 */
export function planQuestions(languageId: string, previous: string[] = [], random: Random = Math.random): string[] {
  const seen = new Set(previous);
  const questions = getPlacementQuestions(languageId);
  return placementUnits(languageId).flatMap((unit) => {
    const pool = shuffled(
      questions.filter((question) => question.unit === unit.id),
      random,
    );
    const fresh = pool.filter((question) => !seen.has(question.id));
    const picked = [...fresh, ...pool.filter((question) => seen.has(question.id))].slice(0, QUESTIONS_PER_UNIT);
    return picked.sort((a, b) => TYPE_ORDER[a.type] - TYPE_ORDER[b.type]).map((question) => question.id);
  });
}

/** Whether the test has ended: every planned question answered, or the last answers were all wrong. */
export function isFinished(plan: string[], answers: PlacementAnswer[]): boolean {
  if (answers.length >= plan.length) return true;
  const recent = answers.slice(-STOP_AFTER_WRONG);
  return recent.length === STOP_AFTER_WRONG && recent.every((answer) => !answer.correct);
}

/** The next question to ask, or null when the test is over. */
export function nextQuestionId(plan: string[], answers: PlacementAnswer[]): string | null {
  return isFinished(plan, answers) ? null : plan[answers.length];
}

/** The order choices are shown in for one test and question: shown index → index in `choices`. */
export function choiceOrder(testId: string, question: { id: string; choices: string[] }): number[] {
  return shuffled(
    question.choices.map((_, index) => index),
    seededRandom(`${testId}:${question.id}`),
  );
}

/** The order lines are shown in: shown index → index in `lines`. Never the right order when there is another. */
export function lineOrder(testId: string, question: { id: string; lines: string[] }): number[] {
  const indexes = question.lines.map((_, index) => index);
  const random = seededRandom(`${testId}:${question.id}:lines`);
  for (let tries = 0; tries < 10; tries += 1) {
    const order = shuffled(indexes, random);
    if (order.some((value, index) => question.lines[value] !== question.lines[index])) return order;
  }
  return [...indexes].reverse();
}

export type SubmittedAnswer = { dontKnow: true } | { choice: number } | { order: number[] };

/** Grades a submitted answer against the question, given the shuffled order the student saw. */
export function gradeAnswer(testId: string, question: PlacementQuestion, submitted: SubmittedAnswer): PlacementAnswer | null {
  if ("dontKnow" in submitted) return { questionId: question.id, correct: false, dontKnow: true };
  if (question.type === "order") {
    if (!("order" in submitted)) return null;
    const shown = lineOrder(testId, question).map((index) => question.lines[index]);
    const picked = submitted.order;
    if (picked.length !== shown.length || new Set(picked).size !== picked.length || picked.some((index) => !Number.isInteger(index) || index < 0 || index >= shown.length)) return null;
    const text = picked.map((index) => shown[index]);
    const accepted = [question.lines, ...(question.alternatives ?? [])];
    const correct = accepted.some((lines) => lines.length === text.length && lines.every((line, index) => line === text[index]));
    return { questionId: question.id, correct, dontKnow: false };
  }
  if (!("choice" in submitted)) return null;
  const order = choiceOrder(testId, question);
  if (!Number.isInteger(submitted.choice) || submitted.choice < 0 || submitted.choice >= order.length) return null;
  return { questionId: question.id, correct: order[submitted.choice] === question.answer, dontKnow: false };
}

export interface UnitResult {
  unit: UnitId;
  name: string;
  asked: number;
  correct: number;
}

export interface PlacementSummary {
  level: PlacementLevelName;
  correct: number;
  asked: number;
  /** Questions a full test has (two per unit). */
  maxQuestions: number;
  units: UnitResult[];
  /** Starting mastery per knowledge point (0–1), only for concepts the asked questions checked. */
  conceptScores: Record<string, number>;
}

/**
 * The level from the answers: under 35% of a full test right (or the basics unit all wrong) is a beginner,
 * under 70% has the basics, the rest is advanced. A full test is the yardstick, so stopping early counts against.
 */
export function levelFor(correct: number, maxQuestions: number, basicsCorrect: number): PlacementLevelName {
  if (maxQuestions === 0 || basicsCorrect === 0) return "BEGINNER";
  const share = correct / maxQuestions;
  if (share < 0.35) return "BEGINNER";
  if (share < 0.7) return "INTERMEDIATE";
  return "ADVANCED";
}

export function summarize(languageId: string, answers: PlacementAnswer[]): PlacementSummary {
  const questions = new Map(getPlacementQuestions(languageId).map((question) => [question.id, question]));
  const units = placementUnits(languageId).map((unit) => ({ unit: unit.id, name: unit.name, asked: 0, correct: 0 }));
  const scores = new Map<string, number[]>();
  for (const answer of answers) {
    const question = questions.get(answer.questionId);
    if (!question) continue;
    const unit = units.find((item) => item.unit === question.unit);
    if (unit) {
      unit.asked += 1;
      if (answer.correct) unit.correct += 1;
    }
    for (const conceptId of question.concepts) {
      const list = scores.get(conceptId) ?? [];
      list.push(answer.correct ? CONCEPT_SCORE.correct : CONCEPT_SCORE.wrong);
      scores.set(conceptId, list);
    }
  }
  const correct = units.reduce((sum, unit) => sum + unit.correct, 0);
  const asked = units.reduce((sum, unit) => sum + unit.asked, 0);
  const maxQuestions = units.length * QUESTIONS_PER_UNIT;
  const conceptScores = Object.fromEntries([...scores].map(([id, list]) => [id, Math.round((list.reduce((sum, value) => sum + value, 0) / list.length) * 100) / 100]));
  return { level: levelFor(correct, maxQuestions, units[0]?.correct ?? 0), correct, asked, maxQuestions, units, conceptScores };
}

/** What the student sees for one question: shuffled, without the answer. */
export type PublicQuestion =
  | { id: string; type: "output" | "bug"; unit: string; prompt: string; code: string; choices: string[] }
  | { id: string; type: "order"; unit: string; prompt: string; before: string | null; after: string | null; lines: string[] };

export function toPublicQuestion(testId: string, question: PlacementQuestion): PublicQuestion {
  if (question.type === "order") {
    return {
      id: question.id,
      type: "order",
      unit: question.unit,
      prompt: question.prompt,
      before: question.before ?? null,
      after: question.after ?? null,
      lines: lineOrder(testId, question).map((index) => question.lines[index]),
    };
  }
  return {
    id: question.id,
    type: question.type,
    unit: question.unit,
    prompt: question.prompt,
    code: question.code,
    choices: choiceOrder(testId, question).map((index) => question.choices[index]),
  };
}
