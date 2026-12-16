import { MAX_REVIEWS_PER_ATTEMPT } from "@/lib/ai/prompts";
import { conceptMap } from "@/lib/concepts/catalog";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { getLanguage } from "@/lib/languages";
import { createProblem } from "@/lib/problems/authoring";
import { createRunner, type CodeRunner } from "@/lib/runner";
import { chooseReviewProblem, maxReviewDifficulty } from "./select";
import { createProblemWriter, writeVerifiedProblem, type ProblemWriter } from "./writer";

/**
 * Self-study review problems. When the assistant asks for one, the student gets one short problem on that
 * knowledge point: from the bank if one fits, otherwise written by AI and verified. It is an attempt of its
 * own (reviewOfId points at the original), never graded on its own; the original's grader reads it.
 */

export interface ReviewLink {
  attemptId: string;
  href: string;
  title: string;
  conceptName: string;
  status: "IN_PROGRESS" | "COMPLETED" | "INCOMPLETE";
}

export function reviewHref(courseId: string, attemptId: string): string {
  return `/courses/${courseId}/practice/${attemptId}`;
}

export type StartReviewOutcome =
  | { ok: true; review: ReviewLink }
  | { ok: false; reason: "not_allowed" | "busy" | "limit" | "unknown_concept" | "no_problem" };

export interface StartReviewDeps {
  writer?: ProblemWriter;
  runner?: CodeRunner;
}

/**
 * Gives the student a review problem for `conceptId` under their attempt. Only in a self-study course,
 * for a homework attempt still in progress that is not itself a review, with no other review open and
 * fewer than the limit so far.
 */
export async function startReview(parentAttemptId: string, conceptId: string, deps: StartReviewDeps = {}): Promise<StartReviewOutcome> {
  const db = getDb();
  const parent = await db.attempt.findUnique({
    where: { id: parentAttemptId },
    select: {
      userId: true,
      status: true,
      courseId: true,
      reviewOfId: true,
      problemId: true,
      course: { select: { ownerId: true } },
      problem: { select: { title: true, languageId: true, difficulty: true } },
      reviews: { select: { status: true } },
    },
  });
  if (!parent || !parent.courseId || !parent.course || parent.reviewOfId || parent.status !== "IN_PROGRESS") return { ok: false, reason: "not_allowed" };
  const placement = await db.courseProblem.findUnique({
    where: { courseId_problemId: { courseId: parent.courseId, problemId: parent.problemId } },
    select: { assignment: { select: { mode: true, selfStudy: true } } },
  });
  if (!placement || placement.assignment.mode === "EXAM" || !placement.assignment.selfStudy) return { ok: false, reason: "not_allowed" };
  if (parent.reviews.some((review) => review.status === "IN_PROGRESS")) return { ok: false, reason: "busy" };
  if (parent.reviews.length >= MAX_REVIEWS_PER_ATTEMPT) return { ok: false, reason: "limit" };
  const languageId = parent.problem.languageId;
  const concept = conceptMap(languageId).get(conceptId);
  if (!concept) return { ok: false, reason: "unknown_concept" };

  const courseId = parent.courseId;
  const maxDifficulty = maxReviewDifficulty(parent.problem.difficulty);
  // Not a problem of this course (the student will meet those anyway) and not one they already did here.
  const candidates = await db.problem.findMany({
    where: {
      languageId,
      concepts: { has: conceptId },
      difficulty: { lte: maxDifficulty },
      courses: { none: { courseId } },
      attempts: { none: { userId: parent.userId, courseId } },
    },
    select: { id: true, title: true, concepts: true, difficulty: true, aiReviewPending: true },
  });
  let problem: { id: string; title: string } | null = chooseReviewProblem(candidates, conceptId, maxDifficulty);
  if (!problem) {
    const input = await writeVerifiedProblem(deps.writer ?? createProblemWriter(), deps.runner ?? createRunner(), {
      languageId,
      languageName: getLanguage(languageId).name,
      concept: { id: concept.id, name: concept.name, description: concept.description },
      difficulty: maxDifficulty,
      avoidTitles: [parent.problem.title],
    });
    if (!input) return { ok: false, reason: "no_problem" };
    // The course's teacher becomes the author, so they can check, edit or delete it in the bank.
    const created = await createProblem(input, parent.course.ownerId, { aiGenerated: true });
    problem = { id: created.id, title: input.title };
  }

  const chosen = problem;
  const created = await db.$transaction(async (tx: Prisma.TransactionClient) => {
    // Two quick requests must not open two reviews.
    const open = await tx.attempt.count({ where: { reviewOfId: parentAttemptId, status: "IN_PROGRESS" } });
    if (open > 0) return null;
    return tx.attempt.create({
      data: { userId: parent.userId, problemId: chosen.id, courseId, reviewOfId: parentAttemptId, reviewConceptId: conceptId },
      select: { id: true },
    });
  });
  if (!created) return { ok: false, reason: "busy" };
  return { ok: true, review: { attemptId: created.id, href: reviewHref(courseId, created.id), title: chosen.title, conceptName: concept.name, status: "IN_PROGRESS" } };
}

/** The reviews under one attempt, oldest first. */
export async function listReviews(parentAttemptId: string): Promise<ReviewLink[]> {
  const rows = await getDb().attempt.findMany({
    where: { reviewOfId: parentAttemptId },
    orderBy: { startedAt: "asc" },
    select: { id: true, courseId: true, status: true, reviewConceptId: true, problem: { select: { title: true, languageId: true } } },
  });
  return rows.map((row) => ({
    attemptId: row.id,
    href: reviewHref(row.courseId ?? "", row.id),
    title: row.problem.title,
    conceptName: conceptMap(row.problem.languageId).get(row.reviewConceptId ?? "")?.name ?? row.reviewConceptId ?? "",
    status: row.status === "COMPLETED" ? "COMPLETED" : row.status === "IN_PROGRESS" ? "IN_PROGRESS" : "INCOMPLETE",
  }));
}

const REVIEW_STATUS_TEXT: Record<ReviewLink["status"], string> = { IN_PROGRESS: "進行中", COMPLETED: "已完成", INCOMPLETE: "沒有完成" };

/** One line for the assistant's per-turn status (titles and knowledge points only). */
export function formatReviewStatus(reviews: ReviewLink[]): string {
  if (reviews.length === 0) return "複習題：（本題還沒有出過複習題）";
  const items = reviews.map((review) => `「${review.title}」（練習 ${review.conceptName}，${REVIEW_STATUS_TEXT[review.status]}）`).join("、");
  return `複習題：${items}；本題已出 ${reviews.length} 題，上限 ${MAX_REVIEWS_PER_ATTEMPT} 題。`;
}

/** Ends the open reviews of an attempt that is being finished: they count as not completed. */
export async function closeOpenReviews(tx: Prisma.TransactionClient, parentAttemptId: string, now: Date): Promise<void> {
  await tx.attempt.updateMany({ where: { reviewOfId: parentAttemptId, status: "IN_PROGRESS" }, data: { status: "INCOMPLETE", finishedAt: now } });
}

export interface ReviewAttemptContext {
  attemptId: string;
  courseId: string;
  courseName: string;
  problemSlug: string;
  conceptName: string;
  parent: { slug: string; title: string; href: string };
}

/** A student's own review attempt, with the original problem to go back to. */
export async function getReviewAttempt(attemptId: string, userId: string): Promise<ReviewAttemptContext | null> {
  const row = await getDb().attempt.findFirst({
    where: { id: attemptId, userId, reviewOfId: { not: null }, courseId: { not: null } },
    select: {
      id: true,
      courseId: true,
      reviewConceptId: true,
      course: { select: { name: true } },
      problem: { select: { slug: true, languageId: true } },
      reviewOf: { select: { problem: { select: { slug: true, title: true } } } },
    },
  });
  if (!row || !row.courseId || !row.course || !row.reviewOf) return null;
  return {
    attemptId: row.id,
    courseId: row.courseId,
    courseName: row.course.name,
    problemSlug: row.problem.slug,
    conceptName: conceptMap(row.problem.languageId).get(row.reviewConceptId ?? "")?.name ?? row.reviewConceptId ?? "",
    parent: { slug: row.reviewOf.problem.slug, title: row.reviewOf.problem.title, href: `/courses/${row.courseId}/problems/${row.reviewOf.problem.slug}` },
  };
}

/**
 * Whether the homework holding this problem in the course has self-study on (the assignment decides;
 * an exam never does). A teacher's preview outside any course has none.
 */
export async function assignmentSelfStudy(courseId: string | null, problemId: string): Promise<boolean> {
  if (!courseId) return false;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { selfStudy: true, mode: true } } },
  });
  return Boolean(row && row.assignment.selfStudy && row.assignment.mode === "HOMEWORK");
}
