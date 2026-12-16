import { SAFE_FALLBACK_REPLY } from "@/lib/ai/guards";
import { assistantModelId, graderModelId, priceOf } from "@/lib/ai/models";
import { getDb } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { AUTO_PUBLISH_AI_ACTOR } from "./auto-publish";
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

/** Usage summed over a set of attempts (a course, an assignment or one problem). */
export interface UsageTotals {
  /** Attempts started (self-study review problems are not counted; their cost is). */
  started: number;
  finished: number;
  studentTurns: number;
  avgTurns: number;
  assistantInput: number;
  assistantOutput: number;
  graderInput: number;
  graderOutput: number;
  costUsd: number;
  costPerAttemptUsd: number;
  safeFallbacks: number;
}

/** One row of the report: a course, one of its assignments, or one problem of an assignment. */
export interface UsageNode {
  id: string;
  label: string;
  /** Assignments only. */
  mode?: "HOMEWORK" | "EXAM";
  usage: UsageTotals;
  agreement: Agreement;
  children: UsageNode[];
}

export interface UsageReport {
  totals: UsageTotals;
  agreement: Agreement;
  courses: UsageNode[];
  /** Published grades left out of the agreement because nobody reviewed them (published automatically or in bulk). */
  unreviewedPublished: number;
}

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

/** Actors that publish without a teacher looking at the grade: applying AI grades directly, and a bulk publish by the platform's rules. */
export const AUTOMATIC_PUBLISHERS = new Set([AUTO_PUBLISH_AI_ACTOR, "platform-rules"]);

/**
 * Whether a teacher looked at this grade version: they edited it or published it themselves. A grade published
 * automatically and never touched says nothing about agreement, so it is left out.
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

/** What one attempt adds to the report. */
interface AttemptStats {
  counted: boolean;
  finished: boolean;
  studentTurns: number;
  assistantInput: number;
  assistantOutput: number;
  graderInput: number;
  graderOutput: number;
  costUsd: number;
  safeFallbacks: number;
  /** Published grade versions a teacher reviewed. */
  reviewed: { result: StoredGrade; audit: AuditEntry[] }[];
  unreviewed: number;
}

export interface AttemptInput {
  status: string;
  /** A self-study review problem: its cost goes to the original problem, but it is not an attempt of its own. */
  review: boolean;
  /** Chat messages summed per role and model (the database does the sums). */
  messages: { role: string; model: string | null; count: number; inputTokens: number; outputTokens: number }[];
  /** Assistant replies replaced by the safe fallback. */
  safeFallbacks: number;
  /** Details of the audit entries that hold grader tokens, over all grade versions. */
  graderEntries: unknown[];
  /** Published grade versions with their audit trail. */
  published: { resultJson: unknown; auditLogs: AuditEntry[] }[];
}

export function attemptStats(attempt: AttemptInput): AttemptStats {
  const stats: AttemptStats = { counted: !attempt.review, finished: !attempt.review && attempt.status !== "IN_PROGRESS", studentTurns: 0, assistantInput: 0, assistantOutput: 0, graderInput: 0, graderOutput: 0, costUsd: 0, safeFallbacks: 0, reviewed: [], unreviewed: 0 };
  for (const message of attempt.messages) {
    if (message.role === "STUDENT" && !attempt.review) stats.studentTurns += message.count;
    stats.assistantInput += message.inputTokens;
    stats.assistantOutput += message.outputTokens;
    // Older messages did not record their model; they are priced at the current default.
    stats.costUsd += estimateCostUsd(message.inputTokens, message.outputTokens, message.model ?? assistantModelId());
  }
  stats.safeFallbacks = attempt.safeFallbacks;
  for (const detail of attempt.graderEntries) {
    const tokens = tokensOf(detail);
    stats.graderInput += tokens.input;
    stats.graderOutput += tokens.output;
    stats.costUsd += graderEntryCostUsd(detail);
  }
  for (const grade of attempt.published) {
    if (!grade.resultJson) continue;
    if (teacherReviewed(grade.auditLogs)) stats.reviewed.push({ result: grade.resultJson as StoredGrade, audit: grade.auditLogs });
    else stats.unreviewed += 1;
  }
  return stats;
}

/** Sums attempts into one row's usage. */
export function sumUsage(all: AttemptStats[]): UsageTotals {
  const started = all.filter((item) => item.counted).length;
  const add = (key: "studentTurns" | "assistantInput" | "assistantOutput" | "graderInput" | "graderOutput" | "costUsd" | "safeFallbacks") => all.reduce((sum, item) => sum + item[key], 0);
  const studentTurns = add("studentTurns");
  const costUsd = add("costUsd");
  return {
    started,
    finished: all.filter((item) => item.finished).length,
    studentTurns,
    avgTurns: started === 0 ? 0 : Math.round((studentTurns / started) * 10) / 10,
    assistantInput: add("assistantInput"),
    assistantOutput: add("assistantOutput"),
    graderInput: add("graderInput"),
    graderOutput: add("graderOutput"),
    costUsd,
    costPerAttemptUsd: started === 0 ? 0 : costUsd / started,
    safeFallbacks: add("safeFallbacks"),
  };
}

const node = (id: string, label: string, stats: AttemptStats[], children: UsageNode[] = [], mode?: "HOMEWORK" | "EXAM"): UsageNode => ({
  id,
  label,
  ...(mode ? { mode } : {}),
  usage: sumUsage(stats),
  agreement: computeAgreement(stats.flatMap((item) => item.reviewed)),
  children,
});

export interface CourseInput {
  id: string;
  name: string;
  /** The course's assignments in display order, each with its problems in assignment order. */
  assignments: { id: string; title: string; mode: "HOMEWORK" | "EXAM"; problems: { id: string; title: string }[] }[];
  /** `problemId`: the problem the attempt belongs to in the report (a review problem: its original problem). */
  attempts: (AttemptInput & { problemId: string; problemTitle: string })[];
}

/** Rolls attempts up into course → assignment → problem rows. Problems no longer in an assignment get a row of their own. */
export function buildUsageTree(courses: CourseInput[]): UsageReport {
  const everything: AttemptStats[] = [];
  const nodes = courses.map((course) => {
    const byProblem = new Map<string, AttemptStats[]>();
    const titles = new Map<string, string>();
    for (const attempt of course.attempts) {
      const stats = attemptStats(attempt);
      everything.push(stats);
      byProblem.set(attempt.problemId, [...(byProblem.get(attempt.problemId) ?? []), stats]);
      if (!titles.has(attempt.problemId)) titles.set(attempt.problemId, attempt.problemTitle);
    }
    const placed = new Set<string>();
    const assignments = course.assignments.map((assignment) => {
      const problems = assignment.problems.map((problem) => {
        placed.add(problem.id);
        return node(problem.id, problem.title, byProblem.get(problem.id) ?? []);
      });
      return node(assignment.id, assignment.title, assignment.problems.flatMap((problem) => byProblem.get(problem.id) ?? []), problems, assignment.mode);
    });
    const loose = [...byProblem.keys()].filter((id) => !placed.has(id));
    if (loose.length > 0) {
      const problems = loose.map((id) => node(id, titles.get(id) ?? id, byProblem.get(id) ?? []));
      assignments.push(node(`${course.id}:loose`, "不在作業中的題目（已移出或刪除作業）", loose.flatMap((id) => byProblem.get(id) ?? []), problems));
    }
    return node(course.id, course.name, [...byProblem.values()].flat(), assignments);
  });
  return {
    totals: sumUsage(everything),
    agreement: computeAgreement(everything.flatMap((item) => item.reviewed)),
    courses: nodes,
    unreviewedPublished: everything.reduce((sum, item) => sum + item.unreviewed, 0),
  };
}

/** Usage and grading agreement over the teacher's own courses, by course, assignment and problem. */
export async function getUsageReport(ownerId: string): Promise<UsageReport> {
  const db = getDb();
  const courses = await db.course.findMany({
    where: { ownerId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      assignments: {
        orderBy: [{ startsAt: { sort: "asc", nulls: "first" } }, { createdAt: "asc" }],
        select: { id: true, title: true, mode: true, problems: { orderBy: { order: "asc" }, select: { problem: { select: { id: true, title: true } } } } },
      },
      attempts: {
        orderBy: { startedAt: "asc" },
        select: { id: true, status: true, problemId: true, problem: { select: { title: true } }, reviewOf: { select: { problemId: true, problem: { select: { title: true } } } } },
      },
    },
  });
  const inCourses = { attempt: { courseId: { in: courses.map((course) => course.id) } } };
  // Sums in the database: message text is never read, except to count safe fallbacks.
  const [messageSums, fallbacks, graderEntries, published] = await Promise.all([
    db.chatMessage.groupBy({ by: ["attemptId", "role", "model"], where: inCourses, _count: { _all: true }, _sum: { inputTokens: true, outputTokens: true } }),
    db.chatMessage.groupBy({ by: ["attemptId"], where: { ...inCourses, role: "ASSISTANT", content: SAFE_FALLBACK_REPLY }, _count: { _all: true } }),
    db.gradeAuditLog.findMany({ where: { grade: inCourses, action: { in: [...GRADER_TOKEN_ACTIONS] } }, select: { detailJson: true, grade: { select: { attemptId: true } } } }),
    db.grade.findMany({
      where: { ...inCourses, status: "PUBLISHED", resultJson: { not: Prisma.DbNull } },
      select: { attemptId: true, resultJson: true, auditLogs: { orderBy: { createdAt: "asc" }, select: { action: true, detailJson: true, actorEmail: true } } },
    }),
  ]);
  const group = <T,>(items: T[], key: (item: T) => string) => {
    const map = new Map<string, T[]>();
    for (const item of items) map.set(key(item), [...(map.get(key(item)) ?? []), item]);
    return map;
  };
  const messagesOf = group(messageSums, (row) => row.attemptId);
  const fallbacksOf = new Map(fallbacks.map((row) => [row.attemptId, row._count._all]));
  const graderOf = group(graderEntries, (row) => row.grade.attemptId);
  const publishedOf = group(published, (row) => row.attemptId);
  return buildUsageTree(
    courses.map((course) => ({
      id: course.id,
      name: course.name,
      assignments: course.assignments.map((assignment) => ({ id: assignment.id, title: assignment.title, mode: assignment.mode, problems: assignment.problems.map((item) => item.problem) })),
      attempts: course.attempts.map((attempt) => ({
        status: attempt.status,
        review: attempt.reviewOf !== null,
        problemId: attempt.reviewOf?.problemId ?? attempt.problemId,
        problemTitle: attempt.reviewOf?.problem.title ?? attempt.problem.title,
        messages: (messagesOf.get(attempt.id) ?? []).map((row) => ({ role: row.role, model: row.model, count: row._count._all, inputTokens: row._sum.inputTokens ?? 0, outputTokens: row._sum.outputTokens ?? 0 })),
        safeFallbacks: fallbacksOf.get(attempt.id) ?? 0,
        graderEntries: (graderOf.get(attempt.id) ?? []).map((row) => row.detailJson),
        published: publishedOf.get(attempt.id) ?? [],
      })),
    })),
  );
}
