import { SAFE_FALLBACK_REPLY } from "@/lib/ai/guards";
import { FOREIGN_FALLBACK_REPLIES } from "@/lib/ai/chat-language";
import { assistantModelId, graderModelId, priceOf } from "@/lib/ai/models";
import { getDb } from "@/lib/db";
import { AUTO_PUBLISH_AI_ACTOR } from "./auto-publish";
import { RULES_REGRADE_ACTOR } from "./rules-regrade";
import { DIMENSION_NAMES, type StoredGrade } from "./rubric";

/**
 * List-price cost in US dollars for one model (batch requests at half price). Token counts here include
 * cache reads, which cost far less, so the estimate is an upper bound.
 */
export function estimateCostUsd(inputTokens: number, outputTokens: number, model: string = graderModelId(), batch = false): number {
  const price = priceOf(model, batch);
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

/**
 * Cost of one grader audit entry. Entries record their model and whether they ran in a batch; older
 * entries without a model were direct Claude Opus 5.5 calls.
 */
export function graderEntryCostUsd(detail: unknown): number {
  const value = (detail ?? {}) as { model?: unknown; batch?: unknown };
  const tokens = tokensOf(detail);
  return estimateCostUsd(tokens.input, tokens.output, typeof value.model === "string" ? value.model : "claude-opus-5-5", value.batch === true);
}

/** Audit actions whose detail holds grader token counts. */
const GRADER_TOKEN_ACTIONS = new Set(["ai_graded", "ai_failed", "ai_retried"]);

export interface Agreement {
  /** Published grades compared. */
  graded: number;
  /** Share of dimension levels the teacher left as the AI gave them. */
  exactRate: number | null;
  /** Share within one level. */
  withinOneRate: number | null;
  /** Mean absolute difference of the totals. */
  meanTotalDiff: number | null;
  perDimension: { name: string; exactRate: number | null }[];
}

interface AuditEntry {
  action: string;
  detailJson: unknown;
  actorEmail?: string;
}

/** Actors that publish without a teacher looking at the grade: applying AI grades directly, and the rules regrade. */
const AUTOMATIC_PUBLISHERS = new Set([AUTO_PUBLISH_AI_ACTOR, RULES_REGRADE_ACTOR]);

/**
 * Whether a teacher looked at this grade version: they edited it or published it themselves. A grade published
 * automatically and never touched compares the AI with itself, so agreement leaves it out.
 */
export function teacherReviewed(audit: AuditEntry[]): boolean {
  return audit.some((entry) => entry.action === "edited" || (entry.action === "published" && !AUTOMATIC_PUBLISHERS.has(entry.actorEmail ?? "")));
}

const tokensOf = (detail: unknown) => {
  const value = (detail ?? {}) as { inputTokens?: unknown; outputTokens?: unknown };
  return { input: Number(value.inputTokens) || 0, output: Number(value.outputTokens) || 0 };
};

/**
 * The AI's levels for a grade version: before the teacher's first edit, if any, otherwise the final levels.
 * (A regraded version counts as the AI's own result, since the AI produced it.)
 */
export function aiLevelsOf(final: StoredGrade, audit: AuditEntry[]): { levels: Record<string, number>; total: number } {
  const firstEdit = audit.find((entry) => entry.action === "edited");
  const before = (firstEdit?.detailJson as { before?: { levels?: Record<string, number>; total?: number } } | null)?.before;
  if (before?.levels && typeof before.total === "number") return { levels: before.levels, total: before.total };
  return { levels: Object.fromEntries(final.dimensions.map((item) => [item.name, item.level])), total: final.total };
}

export function computeAgreement(published: { result: StoredGrade; audit: AuditEntry[] }[]): Agreement {
  let pairs = 0;
  let exact = 0;
  let withinOne = 0;
  let totalDiff = 0;
  const perDimension = new Map<string, { pairs: number; exact: number }>(DIMENSION_NAMES.map((name) => [name, { pairs: 0, exact: 0 }]));
  for (const grade of published) {
    const ai = aiLevelsOf(grade.result, grade.audit);
    totalDiff += Math.abs(grade.result.total - ai.total);
    for (const dimension of grade.result.dimensions) {
      const aiLevel = ai.levels[dimension.name];
      if (typeof aiLevel !== "number") continue;
      pairs += 1;
      const stats = perDimension.get(dimension.name);
      if (stats) stats.pairs += 1;
      if (aiLevel === dimension.level) {
        exact += 1;
        if (stats) stats.exact += 1;
      }
      if (Math.abs(aiLevel - dimension.level) <= 1) withinOne += 1;
    }
  }
  const rate = (part: number, whole: number) => (whole === 0 ? null : part / whole);
  return {
    graded: published.length,
    exactRate: rate(exact, pairs),
    withinOneRate: rate(withinOne, pairs),
    meanTotalDiff: published.length === 0 ? null : Math.round((totalDiff / published.length) * 10) / 10,
    perDimension: DIMENSION_NAMES.map((name) => {
      const stats = perDimension.get(name) ?? { pairs: 0, exact: 0 };
      return { name, exactRate: rate(stats.exact, stats.pairs) };
    }),
  };
}

/** One attempt's usage, already priced. Review attempts (self-study) are folded into their original. */
export interface AttemptUsage {
  finished: boolean;
  /** Self-study review attempts that belong to this attempt. */
  reviews: number;
  studentTurns: number;
  assistantInput: number;
  assistantOutput: number;
  assistantCostUsd: number;
  graderInput: number;
  graderOutput: number;
  graderCostUsd: number;
  safeFallbacks: number;
  /** Published grade versions a teacher reviewed (see teacherReviewed). */
  published: { result: StoredGrade; audit: AuditEntry[] }[];
  /** Published grade versions no teacher looked at, left out of the agreement. */
  unreviewed: number;
}

/** Totals over a group of attempts: a problem, an assignment, a course or everything. */
export interface UsageStats {
  started: number;
  finished: number;
  reviews: number;
  studentTurns: number;
  avgTurns: number;
  assistantInput: number;
  assistantOutput: number;
  graderInput: number;
  graderOutput: number;
  costUsd: number;
  costPerAttemptUsd: number;
  safeFallbacks: number;
  agreement: Agreement;
  /** Published grades left out of the agreement because no teacher reviewed them. */
  unreviewedPublished: number;
}

export interface ProblemUsage extends UsageStats {
  problemId: string;
  title: string;
}

export interface AssignmentUsage extends UsageStats {
  /** null groups attempts at problems no longer in any assignment of the course. */
  id: string | null;
  title: string;
  mode: "HOMEWORK" | "EXAM" | null;
  problemCount: number;
  problems: ProblemUsage[];
}

export interface CourseUsage extends UsageStats {
  id: string;
  name: string;
  term: string | null;
  assignments: AssignmentUsage[];
}

export interface UsageReport extends UsageStats {
  courses: CourseUsage[];
}

export function summarizeUsage(attempts: AttemptUsage[]): UsageStats {
  const sum = (pick: (attempt: AttemptUsage) => number) => attempts.reduce((total, attempt) => total + pick(attempt), 0);
  const started = attempts.length;
  const studentTurns = sum((attempt) => attempt.studentTurns);
  const costUsd = sum((attempt) => attempt.assistantCostUsd + attempt.graderCostUsd);
  return {
    started,
    finished: attempts.filter((attempt) => attempt.finished).length,
    reviews: sum((attempt) => attempt.reviews),
    studentTurns,
    avgTurns: started === 0 ? 0 : Math.round((studentTurns / started) * 10) / 10,
    assistantInput: sum((attempt) => attempt.assistantInput),
    assistantOutput: sum((attempt) => attempt.assistantOutput),
    graderInput: sum((attempt) => attempt.graderInput),
    graderOutput: sum((attempt) => attempt.graderOutput),
    costUsd,
    costPerAttemptUsd: started === 0 ? 0 : costUsd / started,
    safeFallbacks: sum((attempt) => attempt.safeFallbacks),
    agreement: computeAgreement(attempts.flatMap((attempt) => attempt.published)),
    unreviewedPublished: sum((attempt) => attempt.unreviewed),
  };
}

export interface UsageCourseInput {
  id: string;
  name: string;
  term: string | null;
  /** Assignments with their problems in order. */
  assignments: { id: string; title: string; mode: "HOMEWORK" | "EXAM"; startsAt: Date | null; createdAt: Date; problems: { problemId: string; title: string }[] }[];
  /** The course's (non-review) attempts, priced, with the problem they answer. */
  attempts: { problemId: string; problemTitle: string; usage: AttemptUsage }[];
}

/**
 * Groups priced attempts by course, assignment and problem. Assignments run newest first (by start time,
 * else creation), problems in assignment order; attempts at problems no longer in an assignment go last.
 * Problems nobody attempted are left out, and so are assignments with no attempts.
 */
export function buildUsageReport(courses: UsageCourseInput[]): UsageReport {
  const all: AttemptUsage[] = [];
  const result: CourseUsage[] = courses.map((course) => {
    const byProblem = new Map<string, { title: string; usage: AttemptUsage[] }>();
    for (const attempt of course.attempts) {
      const entry = byProblem.get(attempt.problemId) ?? { title: attempt.problemTitle, usage: [] };
      entry.usage.push(attempt.usage);
      byProblem.set(attempt.problemId, entry);
      all.push(attempt.usage);
    }
    const placed = new Set<string>();
    const problemRow = (problemId: string, title: string): ProblemUsage | null => {
      const entry = byProblem.get(problemId);
      if (!entry) return null;
      placed.add(problemId);
      return { problemId, title, ...summarizeUsage(entry.usage) };
    };
    const assignments: AssignmentUsage[] = [...course.assignments]
      .sort((a, b) => (b.startsAt ?? b.createdAt).getTime() - (a.startsAt ?? a.createdAt).getTime())
      .map((assignment) => {
        const problems = assignment.problems.map((problem) => problemRow(problem.problemId, problem.title)).filter((row): row is ProblemUsage => row !== null);
        const usage = problems.flatMap((problem) => byProblem.get(problem.problemId)?.usage ?? []);
        return { id: assignment.id, title: assignment.title, mode: assignment.mode, problemCount: assignment.problems.length, problems, ...summarizeUsage(usage) };
      })
      .filter((assignment) => assignment.started > 0);
    const orphans = [...byProblem.keys()].filter((problemId) => !placed.has(problemId));
    if (orphans.length > 0) {
      const problems = orphans.map((problemId) => problemRow(problemId, byProblem.get(problemId)?.title ?? "")).filter((row): row is ProblemUsage => row !== null);
      const usage = orphans.flatMap((problemId) => byProblem.get(problemId)?.usage ?? []);
      assignments.push({ id: null, title: "已移出課程的題目", mode: null, problemCount: problems.length, problems, ...summarizeUsage(usage) });
    }
    return { id: course.id, name: course.name, term: course.term, assignments, ...summarizeUsage(course.attempts.map((attempt) => attempt.usage)) };
  });
  return { courses: result, ...summarizeUsage(all) };
}

/**
 * Usage and grading agreement over the teacher's own courses, by course, assignment and problem.
 * Chat tokens are summed in the database (grouped by attempt, role and model) so message text is not loaded.
 */
export async function getUsageReport(ownerId: string): Promise<UsageReport> {
  const db = getDb();
  const courses = await db.course.findMany({
    where: { ownerId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      term: true,
      assignments: {
        select: {
          id: true,
          title: true,
          mode: true,
          startsAt: true,
          createdAt: true,
          problems: { orderBy: { order: "asc" }, select: { problemId: true, problem: { select: { title: true } } } },
        },
      },
      attempts: {
        select: {
          id: true,
          status: true,
          problemId: true,
          reviewOfId: true,
          problem: { select: { title: true } },
          grades: { select: { status: true, resultJson: true, auditLogs: { orderBy: { createdAt: "asc" }, select: { action: true, detailJson: true, actorEmail: true } } } },
        },
      },
    },
  });
  const courseIds = courses.map((course) => course.id);
  const [messageSums, fallbackCounts] = courseIds.length === 0
    ? [[], []]
    : await Promise.all([
        db.chatMessage.groupBy({
          by: ["attemptId", "role", "model"],
          where: { attempt: { courseId: { in: courseIds } } },
          _count: { _all: true },
          _sum: { inputTokens: true, outputTokens: true },
        }),
        db.chatMessage.groupBy({
          by: ["attemptId"],
          where: { attempt: { courseId: { in: courseIds } }, role: "ASSISTANT", content: { in: [SAFE_FALLBACK_REPLY, ...FOREIGN_FALLBACK_REPLIES] } },
          _count: { _all: true },
        }),
      ]);
  const messagesOf = new Map<string, typeof messageSums>();
  for (const row of messageSums) messagesOf.set(row.attemptId, [...(messagesOf.get(row.attemptId) ?? []), row]);
  const fallbacksOf = new Map(fallbackCounts.map((row) => [row.attemptId, row._count._all]));

  const input: UsageCourseInput[] = courses.map((course) => {
    const usageOf = new Map<string, AttemptUsage>();
    const priced = (attempt: (typeof course.attempts)[number]): AttemptUsage => {
      const usage: AttemptUsage = {
        finished: attempt.status !== "IN_PROGRESS",
        reviews: 0,
        studentTurns: 0,
        assistantInput: 0,
        assistantOutput: 0,
        assistantCostUsd: 0,
        graderInput: 0,
        graderOutput: 0,
        graderCostUsd: 0,
        safeFallbacks: fallbacksOf.get(attempt.id) ?? 0,
        published: [],
        unreviewed: 0,
      };
      for (const row of messagesOf.get(attempt.id) ?? []) {
        const inputTokens = row._sum.inputTokens ?? 0;
        const outputTokens = row._sum.outputTokens ?? 0;
        if (row.role === "STUDENT") usage.studentTurns += row._count._all;
        usage.assistantInput += inputTokens;
        usage.assistantOutput += outputTokens;
        // Older messages did not record their model; they are priced at the current default.
        usage.assistantCostUsd += estimateCostUsd(inputTokens, outputTokens, row.model ?? assistantModelId());
      }
      for (const grade of attempt.grades) {
        for (const entry of grade.auditLogs) {
          if (!GRADER_TOKEN_ACTIONS.has(entry.action)) continue;
          const tokens = tokensOf(entry.detailJson);
          usage.graderInput += tokens.input;
          usage.graderOutput += tokens.output;
          usage.graderCostUsd += graderEntryCostUsd(entry.detailJson);
        }
        if (grade.status !== "PUBLISHED" || !grade.resultJson) continue;
        if (teacherReviewed(grade.auditLogs)) usage.published.push({ result: grade.resultJson as unknown as StoredGrade, audit: grade.auditLogs });
        else usage.unreviewed += 1;
      }
      return usage;
    };
    const originals = course.attempts.filter((attempt) => attempt.reviewOfId === null);
    for (const attempt of originals) usageOf.set(attempt.id, priced(attempt));
    // A self-study review attempt is part of its original attempt's cost.
    for (const review of course.attempts) {
      if (review.reviewOfId === null) continue;
      const original = usageOf.get(review.reviewOfId);
      if (!original) continue;
      const usage = priced(review);
      original.reviews += 1;
      original.studentTurns += usage.studentTurns;
      original.assistantInput += usage.assistantInput;
      original.assistantOutput += usage.assistantOutput;
      original.assistantCostUsd += usage.assistantCostUsd;
      original.graderInput += usage.graderInput;
      original.graderOutput += usage.graderOutput;
      original.graderCostUsd += usage.graderCostUsd;
      original.safeFallbacks += usage.safeFallbacks;
    }
    return {
      id: course.id,
      name: course.name,
      term: course.term,
      assignments: course.assignments.map((assignment) => ({
        id: assignment.id,
        title: assignment.title,
        mode: assignment.mode,
        startsAt: assignment.startsAt,
        createdAt: assignment.createdAt,
        problems: assignment.problems.map((problem) => ({ problemId: problem.problemId, title: problem.problem.title })),
      })),
      attempts: originals.map((attempt) => ({ problemId: attempt.problemId, problemTitle: attempt.problem.title, usage: usageOf.get(attempt.id) as AttemptUsage })),
    };
  });
  return buildUsageReport(input);
}
