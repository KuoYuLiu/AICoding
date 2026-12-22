import { parseKeyPoints, type KeyPoint } from "@/lib/self-study/key-points";
import { getDb } from "@/lib/db";
import type { AttemptStatus } from "@/lib/generated/prisma/enums";
import { starterFor } from "@/lib/problems/starter-code";
import { clampEditTime, isFlaggedEdit, type AutosavePayload } from "./edit-history";
import { SNIPPET_CHARS, type SuspectKind } from "./paste-detect";

export interface AttemptView {
  id: string;
  status: AttemptStatus;
  code: string;
  stage: number;
  updatedAt: string;
  leaveCount: number;
  /** Self-study key point check; null until the assistant has listed the points. */
  keyPoints: KeyPoint[] | null;
}

/**
 * No redo yet: a student keeps one attempt per problem in each course. A teacher's preview has no
 * course (courseId null).
 */
export async function getOrCreateAttempt(userId: string, problemId: string, courseId: string | null): Promise<AttemptView> {
  const db = getDb();
  const existing = await db.attempt.findFirst({
    // Self-study review attempts live beside the course's own; never pick one up here.
    where: { userId, problemId, courseId, reviewOfId: null },
    orderBy: { startedAt: "desc" },
  });
  const attempt = existing ?? (await db.attempt.create({ data: { userId, problemId, courseId } }));
  return toAttemptView(await syncStarterCode(attempt));
}

/** One attempt by id, for a self-study review problem (created when the assistant asked for it). */
export async function getAttemptView(attemptId: string): Promise<AttemptView | null> {
  const attempt = await getDb().attempt.findUnique({ where: { id: attemptId } });
  return attempt ? toAttemptView(await syncStarterCode(attempt)) : null;
}

/**
 * Puts the problem's starter code in the editor of an attempt the student has not worked on yet (also one
 * opened before the problem had any, or before its author changed it). Never replaces the student's own
 * code: any edit or run, even one that emptied the editor, leaves the attempt as it is.
 */
async function syncStarterCode<T extends { id: string; problemId: string; status: AttemptStatus; code: string; starterCode: string | null }>(attempt: T): Promise<T> {
  if (attempt.status !== "IN_PROGRESS" || attempt.code !== (attempt.starterCode ?? "")) return attempt;
  const db = getDb();
  const problem = await db.problem.findUnique({ where: { id: attempt.problemId }, select: { starterCode: true, statement: true, languageId: true } });
  const starter = problem ? starterFor(problem) : "";
  if (!problem || starter === attempt.code) return attempt;
  const starterCode = starter || null;
  const updated = await db.attempt.updateMany({
    where: { id: attempt.id, status: "IN_PROGRESS", code: attempt.code, editEvents: { none: { source: "editor" } }, runs: { none: {} } },
    data: { code: starter, starterCode },
  });
  return updated.count > 0 ? { ...attempt, code: starter, starterCode } : attempt;
}

function toAttemptView(attempt: { id: string; status: AttemptStatus; code: string; stage: number; updatedAt: Date; leaveCount: number; keyPoints: unknown }): AttemptView {
  return {
    id: attempt.id,
    status: attempt.status,
    code: attempt.code,
    stage: attempt.stage,
    updatedAt: attempt.updatedAt.toISOString(),
    leaveCount: attempt.leaveCount,
    keyPoints: parseKeyPoints(attempt.keyPoints),
  };
}

export type AutosaveResult = { ok: true; savedAt: string; flagged: number } | { ok: false; reason: "not_found" | "closed" };

export async function saveAutosave(attemptId: string, userId: string, payload: AutosavePayload): Promise<AutosaveResult> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true } });
  // Someone else's attempt looks the same as a missing one.
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };

  const now = Date.now();
  const rows = payload.edits.map((edit) => ({
    attemptId,
    insertedChars: edit.inserted,
    deletedChars: edit.deleted,
    kind: edit.kind,
    flagged: isFlaggedEdit(edit),
    snippet: isFlaggedEdit(edit) ? (edit.text ?? null) : null,
    offset: edit.offset ?? null,
    text: edit.insert ?? null,
    createdAt: clampEditTime(edit.at, now),
  }));

  const [updated] = await db.$transaction([
    db.attempt.update({ where: { id: attemptId }, data: { code: payload.code }, select: { updatedAt: true } }),
    db.editEvent.createMany({ data: rows }),
  ]);
  return { ok: true, savedAt: updated.updatedAt.toISOString(), flagged: rows.filter((row) => row.flagged).length };
}

export interface ChatSuspectInput {
  suspect: SuspectKind;
  chars: number;
  text: string;
}

/** Validates what the browser reports about the assistant's message box. */
export function parseChatSuspect(body: unknown): ChatSuspectInput | null {
  if (typeof body !== "object" || body === null) return null;
  const { suspect, chars, text } = body as Record<string, unknown>;
  if (suspect !== "paste" && suspect !== "large" && suspect !== "burst") return null;
  if (!Number.isInteger(chars) || (chars as number) < 1 || (chars as number) > 100_000) return null;
  if (typeof text !== "string") return null;
  return { suspect, chars: chars as number, text: text.slice(0, SNIPPET_CHARS) };
}

/** Records text that likely did not come from typing into the assistant's message box, for the teacher. */
export async function recordChatSuspect(attemptId: string, userId: string, input: ChatSuspectInput): Promise<"ok" | "not_found" | "closed"> {
  const db = getDb();
  const attempt = await db.attempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true } });
  if (!attempt || attempt.userId !== userId) return "not_found";
  if (attempt.status !== "IN_PROGRESS") return "closed";
  await db.editEvent.create({
    data: { attemptId, source: "chat", insertedChars: input.chars, deletedChars: 0, kind: "edit", flagged: true, snippet: input.text },
  });
  return "ok";
}
