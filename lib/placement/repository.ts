import { getDb } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { UNITS } from "@/lib/concepts/catalog";
import { findQuestion, hasPlacementTest } from "./bank";
import { toRecord, type PlacementRecord } from "./record";
import {
  gradeAnswer,
  nextQuestionId,
  planQuestions,
  summarize,
  toPublicQuestion,
  type PlacementAnswer,
  type PlacementLevelName,
  type PublicQuestion,
  type SubmittedAnswer,
} from "./engine";

export type { PlacementRecord } from "./record";

export type PlacementStatusName = "IN_PROGRESS" | "COMPLETED" | "SKIPPED";

export type PlacementView =
  | { state: "none" }
  | { state: "question"; question: PublicQuestion; number: number; maxQuestions: number }
  | { state: "done"; record: PlacementRecord };

type Row = {
  id: string;
  status: PlacementStatusName;
  level: PlacementLevelName | null;
  selfAssessed: string[];
  planIds: string[];
  answersJson: Prisma.JsonValue;
  resultJson: Prisma.JsonValue;
  finishedAt: Date | null;
  updatedAt: Date;
};

const SELECT = { id: true, status: true, level: true, selfAssessed: true, planIds: true, answersJson: true, resultJson: true, finishedAt: true, updatedAt: true } as const;

function answersOf(row: Pick<Row, "answersJson">): PlacementAnswer[] {
  return Array.isArray(row.answersJson) ? (row.answersJson as unknown as PlacementAnswer[]) : [];
}

function viewOf(languageId: string, row: Row | null): PlacementView {
  if (!row) return { state: "none" };
  const record = toRecord(row);
  if (record) return { state: "done", record };
  const answers = answersOf(row);
  const id = nextQuestionId(row.planIds, answers);
  const question = id ? findQuestion(languageId, id) : undefined;
  if (!question) return { state: "none" };
  return { state: "question", question: toPublicQuestion(row.id, question), number: answers.length + 1, maxQuestions: row.planIds.length };
}

/** The language of a course the student has joined, or null when they are not on its roster. */
export async function studentCourseLanguage(userId: string, courseId: string): Promise<string | null> {
  const entry = await getDb().rosterEntry.findFirst({ where: { userId, courseId }, select: { course: { select: { languageId: true } } } });
  return entry?.course.languageId ?? null;
}

export async function getPlacementView(userId: string, languageId: string): Promise<PlacementView> {
  const row = await getDb().placementTest.findUnique({ where: { userId_languageId: { userId, languageId } }, select: SELECT });
  return viewOf(languageId, row);
}

const UNIT_IDS = new Set<string>(UNITS.map((unit) => unit.id));

/** Starts the test, or starts it over (a retake keeps the last questions to avoid them). */
export async function startPlacement(userId: string, languageId: string, selfAssessed: string[]): Promise<PlacementView> {
  if (!hasPlacementTest(languageId)) return { state: "none" };
  const db = getDb();
  const existing = await db.placementTest.findUnique({ where: { userId_languageId: { userId, languageId } }, select: { planIds: true, answersJson: true, status: true } });
  // Starting again while a test is open keeps it, so a double click or a second tab does not reshuffle it.
  if (existing?.status === "IN_PROGRESS" && answersOf(existing).length > 0) return getPlacementView(userId, languageId);
  const previousIds = existing ? answersOf(existing).map((answer) => answer.questionId) : [];
  const data = {
    status: "IN_PROGRESS" as const,
    level: null,
    selfAssessed: [...new Set(selfAssessed.filter((unit) => UNIT_IDS.has(unit)))],
    planIds: planQuestions(languageId, previousIds),
    answersJson: [],
    previousIds,
    startedAt: new Date(),
    finishedAt: null,
  };
  const row = await db.placementTest.upsert({
    where: { userId_languageId: { userId, languageId } },
    create: { userId, languageId, ...data },
    update: { ...data, resultJson: Prisma.DbNull },
    select: SELECT,
  });
  return viewOf(languageId, row);
}

export type AnswerOutcome = { ok: true; view: PlacementView; correct: boolean } | { ok: false; reason: "not_started" | "stale" | "invalid" };

/** Records the answer to the current question; finishing the test saves the summary and level. */
export async function answerPlacement(userId: string, languageId: string, questionId: string, submitted: SubmittedAnswer): Promise<AnswerOutcome> {
  const db = getDb();
  const row = await db.placementTest.findUnique({ where: { userId_languageId: { userId, languageId } }, select: SELECT });
  if (!row || row.status !== "IN_PROGRESS") return { ok: false, reason: "not_started" };
  const answers = answersOf(row);
  const current = nextQuestionId(row.planIds, answers);
  if (current !== questionId) return { ok: false, reason: "stale" };
  const question = findQuestion(languageId, questionId);
  if (!question) return { ok: false, reason: "invalid" };
  const graded = gradeAnswer(row.id, question, submitted);
  if (!graded) return { ok: false, reason: "invalid" };
  const next = [...answers, graded];
  const finished = nextQuestionId(row.planIds, next) === null;
  const summary = finished ? summarize(languageId, next) : null;
  // Only the row still at this many answers is updated, so two requests cannot both answer one question.
  const updated = await db.placementTest.updateMany({
    where: { id: row.id, status: "IN_PROGRESS", updatedAt: row.updatedAt },
    data: {
      answersJson: next as unknown as Prisma.InputJsonValue,
      ...(summary ? { status: "COMPLETED" as const, level: summary.level, resultJson: summary as unknown as Prisma.InputJsonValue, finishedAt: new Date() } : {}),
    },
  });
  if (updated.count === 0) return { ok: false, reason: "stale" };
  return { ok: true, correct: graded.correct, view: await getPlacementView(userId, languageId) };
}

/** The student skips the test: the assistant treats them as a beginner until their work shows otherwise. */
export async function skipPlacement(userId: string, languageId: string): Promise<PlacementView> {
  const db = getDb();
  const existing = await db.placementTest.findUnique({ where: { userId_languageId: { userId, languageId } }, select: { status: true } });
  // A finished test is kept; skipping only applies to a test not taken or not finished.
  if (existing?.status === "COMPLETED") return getPlacementView(userId, languageId);
  const data = { status: "SKIPPED" as const, level: "BEGINNER" as const, planIds: [], answersJson: [], finishedAt: new Date() };
  await db.placementTest.upsert({
    where: { userId_languageId: { userId, languageId } },
    create: { userId, languageId, ...data },
    update: { ...data, resultJson: Prisma.DbNull },
  });
  return getPlacementView(userId, languageId);
}

/** Finished or skipped tests of these students in one language, by user id. */
export async function loadPlacements(userIds: string[], languageId: string): Promise<Map<string, PlacementRecord>> {
  if (userIds.length === 0) return new Map();
  const rows = await getDb().placementTest.findMany({
    where: { userId: { in: userIds }, languageId, status: { in: ["COMPLETED", "SKIPPED"] } },
    select: { userId: true, status: true, level: true, selfAssessed: true, resultJson: true, finishedAt: true },
  });
  const map = new Map<string, PlacementRecord>();
  for (const row of rows) {
    const record = toRecord(row);
    if (record) map.set(row.userId, record);
  }
  return map;
}

/** Courses (of these) whose language the student has neither tested nor skipped, for the home page prompt. */
export async function untestedLanguages(userId: string, languageIds: string[]): Promise<Set<string>> {
  const wanted = [...new Set(languageIds.filter(hasPlacementTest))];
  if (wanted.length === 0) return new Set();
  const rows = await getDb().placementTest.findMany({
    where: { userId, languageId: { in: wanted }, status: { in: ["COMPLETED", "SKIPPED"] } },
    select: { languageId: true },
  });
  const done = new Set(rows.map((row) => row.languageId));
  return new Set(wanted.filter((id) => !done.has(id)));
}
