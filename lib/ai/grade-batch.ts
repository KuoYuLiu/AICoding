import Anthropic from "@anthropic-ai/sdk";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { validateGradeResult } from "@/lib/grading/rubric";
import {
  AI_GRADER_ACTOR,
  buildGraderPrompt,
  gradeVersion,
  graderRequest,
  loadGradingRecord,
  readGraderMessage,
  retryNoteFor,
  saveGrade,
} from "./grader";
import { gradesInBatches, graderModelId } from "./models";

/**
 * AI grading through the Message Batches API: half the price of a direct call, but results come back
 * later (usually within an hour, at most 24 hours). Grades a student finished are queued here; a grade
 * stays PENDING with its batch id until collectGradeBatches() reads the result. A teacher's retry or
 * regrade still calls the model directly, since the teacher is waiting for it.
 */

type GraderParams = ReturnType<typeof graderRequest>;

export type BatchResult =
  | { type: "succeeded"; message: Parameters<typeof readGraderMessage>[0] }
  | { type: "errored" | "expired" | "canceled" };

/** The part of the Batches API used here, so tests can stand in for it. */
export interface GradeBatchClient {
  create(requests: { custom_id: string; params: GraderParams }[]): Promise<{ id: string }>;
  /** Whether the batch has ended (every request succeeded, failed, expired or was canceled). */
  ended(batchId: string): Promise<boolean>;
  results(batchId: string): AsyncIterable<{ custom_id: string; result: BatchResult }>;
}

export function anthropicBatchClient(client: Anthropic = new Anthropic()): GradeBatchClient {
  return {
    async create(requests) {
      const batch = await client.messages.batches.create({ requests });
      return { id: batch.id };
    },
    async ended(batchId) {
      return (await client.messages.batches.retrieve(batchId)).processing_status === "ended";
    },
    async *results(batchId) {
      for await (const item of await client.messages.batches.results(batchId)) {
        yield { custom_id: item.custom_id, result: item.result };
      }
    },
  };
}

/** A batch request id: the grade id and which try this is (custom ids allow letters, digits, _ and -). */
export function customIdFor(gradeId: string, attempt: number): string {
  return `${gradeId}_${attempt}`;
}

export function parseCustomId(customId: string): { gradeId: string; attempt: number } | null {
  const match = /^(.+)_(\d+)$/.exec(customId);
  return match ? { gradeId: match[1], attempt: Number(match[2]) } : null;
}

/**
 * Puts PENDING grades into one batch. When retryNotes holds a grade's note, that grade is a second try.
 * Returns the batch id, or null when nothing needed grading.
 */
export async function queueGrades(gradeIds: string[], client: GradeBatchClient = anthropicBatchClient(), retryNotes: Map<string, string> = new Map()): Promise<string | null> {
  const db = getDb();
  const model = graderModelId();
  const requests: { custom_id: string; params: GraderParams }[] = [];
  for (const gradeId of gradeIds) {
    const grade = await db.grade.findUniqueOrThrow({ where: { id: gradeId }, select: { attemptId: true, status: true } });
    if (grade.status !== "PENDING") continue;
    const record = await loadGradingRecord(grade.attemptId);
    const note = retryNotes.get(gradeId);
    requests.push({ custom_id: customIdFor(gradeId, note ? 2 : 1), params: graderRequest(buildGraderPrompt(record), note, model) });
  }
  if (requests.length === 0) return null;

  const batch = await client.create(requests);
  const ids = requests.map((request) => parseCustomId(request.custom_id)?.gradeId ?? "");
  await db.$transaction([
    db.grade.updateMany({ where: { id: { in: ids }, status: "PENDING" }, data: { aiBatchId: batch.id } }),
    ...requests.map((request) =>
      db.gradeAuditLog.create({
        data: {
          gradeId: parseCustomId(request.custom_id)?.gradeId ?? "",
          actorEmail: AI_GRADER_ACTOR,
          action: "ai_queued",
          detailJson: { batchId: batch.id, model, attempt: parseCustomId(request.custom_id)?.attempt ?? 1 },
        },
      }),
    ),
  ]);
  return batch.id;
}

/**
 * Starts AI grading for grades a student (or the deadline) just finished: queued in one batch, or graded
 * right away when batches are off (AI_GRADER_BATCH=off, or fake replies in tests). Never throws.
 */
export async function startGrading(gradeIds: string[]): Promise<void> {
  if (gradeIds.length === 0) return;
  if (gradesInBatches()) {
    try {
      await queueGrades(gradeIds);
      return;
    } catch (error) {
      // The batch could not be created: grade directly instead, so the work is not lost.
      console.error("queueing grades failed", error instanceof Error ? error.message : error);
    }
  }
  for (const gradeId of gradeIds) {
    try {
      await gradeVersion(gradeId, undefined, null, { automatic: true });
    } catch (error) {
      console.error("grading failed", error instanceof Error ? error.message : error);
    }
  }
}

export interface CollectSummary {
  /** Batches still running. */
  waiting: number;
  graded: number;
  retried: number;
  failed: number;
}

/**
 * Reads the results of ended batches that pending grades are waiting on. A reply that fails validation
 * gets one more try in a new batch; an error, an expired request or a second bad reply is logged as
 * ai_failed and the grade stays PENDING for the teacher to retry. Safe to run from several places at
 * once: each grade is claimed by clearing its batch id before anything is written.
 */
export async function collectGradeBatches(client?: GradeBatchClient): Promise<CollectSummary> {
  const summary: CollectSummary = { waiting: 0, graded: 0, retried: 0, failed: 0 };
  if (!gradesInBatches()) return summary;
  const db = getDb();
  const rows = await db.grade.findMany({ where: { status: "PENDING", aiBatchId: { not: null } }, select: { aiBatchId: true }, distinct: ["aiBatchId"] });
  const batchIds = rows.flatMap((row) => (row.aiBatchId ? [row.aiBatchId] : []));
  if (batchIds.length === 0) return summary;
  const api = client ?? anthropicBatchClient();
  const model = graderModelId();

  for (const batchId of batchIds) {
    if (!(await api.ended(batchId))) {
      summary.waiting += 1;
      continue;
    }
    const retryNotes = new Map<string, string>();
    for await (const item of api.results(batchId)) {
      const parsed = parseCustomId(item.custom_id);
      if (!parsed) continue;
      const { gradeId, attempt } = parsed;
      // Claim the grade: only one collector gets count 1.
      const claimed = await db.grade.updateMany({ where: { id: gradeId, status: "PENDING", aiBatchId: batchId }, data: { aiBatchId: null } });
      if (claimed.count !== 1) continue;

      const fail = async (detail: Record<string, unknown>) => {
        summary.failed += 1;
        await db.gradeAuditLog.create({
          data: { gradeId, actorEmail: AI_GRADER_ACTOR, action: "ai_failed", detailJson: { batchId, batch: true, model, attempts: attempt, ...detail } as Prisma.InputJsonValue },
        });
      };

      if (item.result.type !== "succeeded") {
        await fail({ errors: [`批次評分沒有完成（${item.result.type}）`], inputTokens: 0, outputTokens: 0 });
        continue;
      }
      const reply = readGraderMessage(item.result.message);
      const usage = { inputTokens: reply.inputTokens, outputTokens: reply.outputTokens };
      const checked = validateGradeResult(reply.value);
      if (checked.ok) {
        const grade = await db.grade.findUniqueOrThrow({ where: { id: gradeId }, select: { attemptId: true } });
        const record = await loadGradingRecord(grade.attemptId);
        await saveGrade(gradeId, grade.attemptId, record, checked.result, { attempts: attempt, model, batch: true, batchId, ...usage }, { automatic: true });
        summary.graded += 1;
      } else if (attempt < 2) {
        await db.gradeAuditLog.create({
          data: { gradeId, actorEmail: AI_GRADER_ACTOR, action: "ai_retried", detailJson: { batchId, batch: true, model, errors: checked.errors, ...usage } },
        });
        retryNotes.set(gradeId, retryNoteFor(checked.errors));
      } else {
        await fail({ errors: checked.errors, ...usage });
      }
    }
    if (retryNotes.size > 0) {
      await queueGrades([...retryNotes.keys()], api, retryNotes);
      summary.retried += retryNotes.size;
    }
  }
  return summary;
}

/** For pages: collects finished batches, logging instead of failing the page. */
export async function collectGradeBatchesQuietly(): Promise<void> {
  try {
    await collectGradeBatches();
  } catch (error) {
    console.error("collecting grade batches failed", error instanceof Error ? error.message : error);
  }
}
