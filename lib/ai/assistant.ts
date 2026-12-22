import { latestRunViews } from "@/lib/attempts/run";
import { cleanDiagnosis, latestSignals } from "@/lib/concepts/diagnosis";
import { loadLearnerProfile } from "@/lib/concepts/learner-profile";
import { placementStatusLine } from "@/lib/placement/record";
import { loadCourseContext } from "@/lib/courses/materials";
import { selfStudyFor } from "@/lib/courses/assignments";
import { getDb } from "@/lib/db";
import { getLanguage } from "@/lib/languages";
import { languageReminder, SAFE_FALLBACK_REPLY, checkReply, correctionFor, longestCodeBlockLines } from "./guards";
import { assistantModelFor } from "./models";
import { createAssistantModel, REFUSAL_REPLY, type AssistantModel, type ChatTurn, type ModelReply, type ModelRequest } from "./model";
import { buildAssistantSystemPrompt, SELF_STUDY_CODE_LINES } from "./prompts";
import { conceptMap } from "@/lib/concepts/catalog";
import { formatReviewStatus, listReviews, startReview, type ReviewLink, type StartReviewDeps } from "@/lib/self-study/reviews";
import { buildStatusMessage, reflectionReplies } from "./status";
import { materialsFor } from "@/lib/materials/builtin";
import { referenceIdsFor } from "@/lib/materials/references";
import { formatKeyPointStatus, mergeKeyPoints, parseKeyPoints, type KeyPoint } from "@/lib/self-study/key-points";
import { cleanTaughtConcept, countLessons, formatTeachingStatus, referenceForReply } from "@/lib/self-study/teaching";
import { GREETING, MAX_MESSAGE_CHARS, SELF_STUDY_GREETING, type ChatMessageView } from "./chat-constants";
import { chatLanguageFromDb, FOREIGN_TEXT, greetingFor, REFLECTION_OPENERS, type ChatLanguage } from "./chat-language";

export { GREETING, MAX_MESSAGE_CHARS, SELF_STUDY_GREETING, type ChatMessageView };

/** Student messages per minute. */
export const CHAT_PER_MINUTE = 12;
/** Earlier turns sent to the model. */
const HISTORY_TURNS = 40;

export async function listChat(attemptId: string): Promise<ChatMessageView[]> {
  const rows = await getDb().chatMessage.findMany({
    where: { attemptId },
    orderBy: { createdAt: "asc" },
    select: { id: true, role: true, content: true, createdAt: true, referenceId: true },
  });
  return rows.map((row) => ({
    id: row.id,
    role: row.role === "STUDENT" ? "student" : "assistant",
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    ...(row.referenceId ? { referenceId: row.referenceId } : {}),
  }));
}

/** Added to the reply when the assistant promised a review problem but none could be given. */
export const NO_REVIEW_NOTE = "（這次沒有找到合適的練習題，我們就在這一題繼續練習。）";

export type ChatOutcome =
  | { ok: true; reply: ChatMessageView; stage: number; review?: ReviewLink; keyPoints?: KeyPoint[] | null }
  | { ok: false; reason: "not_found" | "closed" | "empty" | "too_long" }
  | { ok: false; reason: "rate_limited"; retryAfterSec: number };

export async function respond(
  attemptId: string,
  userId: string,
  rawMessage: string,
  /** Tests pass a model; otherwise the assignment's choice (lib/ai/models.ts) decides. */
  givenModel?: AssistantModel,
  now: Date = new Date(),
  reviewDeps: StartReviewDeps = {},
): Promise<ChatOutcome> {
  const message = rawMessage.trim();
  if (!message) return { ok: false, reason: "empty" };
  if (message.length > MAX_MESSAGE_CHARS) return { ok: false, reason: "too_long" };

  const db = getDb();
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: {
      userId: true,
      status: true,
      stage: true,
      code: true,
      starterCode: true,
      courseId: true,
      problemId: true,
      reviewOfId: true,
      reviewOf: { select: { problemId: true } },
      reviewConceptId: true,
      keyPoints: true,
      user: { select: { chatLanguage: true } },
      problem: {
        select: {
          statement: true,
          concepts: true,
          languageId: true,
          referenceSolution: true,
          variationHint: true,
          testCases: { where: { hidden: false }, orderBy: { order: "asc" }, select: { input: true, expectedOutput: true } },
        },
      },
    },
  });
  if (!attempt || attempt.userId !== userId) return { ok: false, reason: "not_found" };
  if (attempt.status !== "IN_PROGRESS") return { ok: false, reason: "closed" };

  const recent = await db.chatMessage.findMany({
    where: { role: "STUDENT", attempt: { userId }, createdAt: { gt: new Date(now.getTime() - 60_000) } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
    take: CHAT_PER_MINUTE,
  });
  if (recent.length >= CHAT_PER_MINUTE) {
    return {
      ok: false,
      reason: "rate_limited",
      retryAfterSec: Math.max(1, Math.ceil((recent[0].createdAt.getTime() + 60_000 - now.getTime()) / 1000)),
    };
  }

  const language = getLanguage(attempt.problem.languageId);
  // The student's own choice in the chat box: English or Vietnamese mode for international students.
  const chatLanguage = chatLanguageFromDb(attempt.user?.chatLanguage);
  // Decided before the history is built: a self-study attempt opens with its own greeting.
  const course = await loadCourseContext(attempt.courseId);
  // Exams only guide toward a solution; homework (and a teacher's preview) also diagnoses knowledge points.
  const assignment = attempt.courseId
    ? ((
        await db.courseProblem.findUnique({
          where: { courseId_problemId: { courseId: attempt.courseId, problemId: attempt.problemId } },
          select: { assignment: { select: { mode: true, referenceConcepts: true, assistantModel: true, selfStudy: true } } },
        })
      )?.assignment ?? null)
    : null;
  const mode = assignment?.mode ?? "HOMEWORK";
  // The teacher's model for the assignment; a self-study review problem follows its original problem's assignment.
  const modelChoice =
    attempt.reviewOf && attempt.courseId
      ? ((
          await db.courseProblem.findUnique({
            where: { courseId_problemId: { courseId: attempt.courseId, problemId: attempt.reviewOf.problemId } },
            select: { assignment: { select: { assistantModel: true } } },
          })
        )?.assignment.assistantModel ?? null)
      : (assignment?.assistantModel ?? null);
  const modelId = assistantModelFor(modelChoice);
  const model = givenModel ?? createAssistantModel(process.env, modelId);
  const diagnosing = mode === "HOMEWORK";
  // Self-study (homework only): the assistant may teach with longer examples and ask for review problems.
  const isReview = Boolean(attempt.reviewOfId);
  // The homework assignment decides; a review problem follows the assignment of the problem it reviews.
  const selfStudy = diagnosing && (attempt.reviewOf ? await selfStudyFor(attempt.courseId, attempt.reviewOf.problemId) : Boolean(assignment?.selfStudy));
  // Homework: the assignment's reference materials the assistant may point the student to. Exams do not.
  const references = diagnosing
    ? materialsFor(
        language.id,
        referenceIdsFor({
          languageId: language.id,
          courseId: attempt.courseId,
          problemConcepts: attempt.problem.concepts,
          reviewConceptId: attempt.reviewConceptId,
          assignment,
          selfStudy,
        }),
      )
    : [];
  // Self-study: the key points are listed and checked before the guidance starts.
  const checking = selfStudy && !isReview;
  const keyPoints = checking ? parseKeyPoints(attempt.keyPoints) : null;

  const earlier = await db.chatMessage.findMany({
    where: { attemptId },
    orderBy: { createdAt: "desc" },
    take: HISTORY_TURNS,
    select: { role: true, content: true },
  });
  await db.chatMessage.create({ data: { attemptId, role: "STUDENT", content: message, stage: attempt.stage } });

  const earlierTurns = earlier.reverse().map((row) => ({ role: row.role === "STUDENT" ? ("user" as const) : ("assistant" as const), content: row.content }));
  const history = buildChatHistory(
    earlierTurns,
    message,
    greetingFor(chatLanguage, checking),
  );

  const { run, submit, terminal } = await latestRunViews(attemptId, language.id);
  const reviewConcept = isReview ? (conceptMap(language.id).get(attempt.reviewConceptId ?? "")?.name ?? attempt.reviewConceptId) : null;
  const system = buildAssistantSystemPrompt(
    {
      statement: attempt.problem.statement,
      samples: attempt.problem.testCases,
      variationHint: attempt.problem.variationHint,
      languageId: language.id,
      concepts: attempt.problem.concepts,
    },
    { ...course, mode, languageId: language.id, selfStudy, reviewConcept, references, chatLanguage },
  );
  // Homework only: what the student showed in earlier attempts of this course, so the assistant skips what they know.
  const profile = !diagnosing
    ? undefined
    : attempt.courseId
      ? await loadLearnerProfile({ userId, courseId: attempt.courseId, attemptId, languageId: language.id })
      : { weak: [], mastered: [], placement: null };
  // Earlier assistant turns that gave a reference or taught a knowledge point (self-study).
  const marked =
    references.length > 0 || checking
      ? await db.chatMessage.findMany({
          where: { attemptId, role: "ASSISTANT", OR: [{ referenceId: { not: null } }, { taughtConceptId: { not: null } }] },
          orderBy: { createdAt: "asc" },
          select: { referenceId: true, taughtConceptId: true },
        })
      : [];
  const given = new Set(marked.map((row) => row.referenceId).filter(Boolean));
  const lessons = countLessons(marked.map((row) => row.taughtConceptId));
  const status = buildStatusMessage({
    stage: attempt.stage,
    code: attempt.code,
    starterCode: attempt.starterCode,
    statement: attempt.problem.statement,
    languageHints: language.aiHints,
    run,
    submit,
    terminal,
    weakConcepts: profile?.weak,
    masteredConcepts: profile?.mastered,
    // A teacher's preview (no course) has no student level to adapt to.
    reflectionReplies: attempt.stage >= 5 ? reflectionReplies(earlierTurns, REFLECTION_OPENERS) : undefined,
    startingLevel: profile && attempt.courseId ? placementStatusLine(profile.placement) : undefined,
    reviews: selfStudy && !isReview ? formatReviewStatus(await listReviews(attemptId)) : undefined,
    keyPoints: checking ? formatKeyPointStatus(keyPoints, attempt.stage >= 5) : undefined,
    teaching: checking ? formatTeachingStatus(language.id, lessons) : undefined,
    givenReferences: references.length > 0 ? references.filter((material) => given.has(material.conceptId)).map((material) => material.title) : undefined,
  });

  const draft = await generateCheckedReply(
    model,
    { system, history, status },
    attempt.problem.referenceSolution,
    attempt.code,
    selfStudy ? SELF_STUDY_CODE_LINES : undefined,
    checking && asksForLesson(message),
    chatLanguage,
  );
  // The assistant asked for a review problem: give one now (from the bank, or written by AI and verified).
  let review: ReviewLink | undefined;
  let reply = draft.reply;
  if (selfStudy && !isReview && draft.review.trim()) {
    const started = await startReview(attemptId, draft.review.trim(), reviewDeps);
    if (started.ok) review = started.review;
    else if (started.reason === "no_problem") reply = `${reply}\n\n${chatLanguage === "zh" ? NO_REVIEW_NOTE : FOREIGN_TEXT[chatLanguage].noReviewNote}`;
  }
  const observations = diagnosing
    ? cleanDiagnosis(
        language.id,
        draft.diagnosis,
        latestSignals(await db.conceptObservation.findMany({ where: { attemptId }, orderBy: { createdAt: "asc" }, select: { conceptId: true, signal: true } })),
      )
    : [];

  // Stage only moves within 1–4 here and at most one step forward per turn; stage 5 starts when all hidden tests pass.
  const proposed = Number.isInteger(draft.stage) && draft.stage >= 1 && draft.stage <= 4 ? draft.stage : attempt.stage;
  const stage = attempt.stage >= 5 ? attempt.stage : Math.min(proposed, attempt.stage + 1);

  // Self-study: the knowledge point taught this turn, counted so the assistant knows when to try another way.
  const taughtConceptId = checking ? cleanTaughtConcept(language.id, draft.teach) : null;
  // Only a material of this assignment, and not one already given earlier in the conversation. A lesson
  // without a chosen material brings the taught point's own one.
  const available = references.map((material) => material.conceptId);
  const chosen = available.includes(draft.reference) && !given.has(draft.reference) ? draft.reference : null;
  const referenceId = referenceForReply({ chosen, taught: taughtConceptId, available, given });
  // The list is taken once; after that the model only ticks points off. Once all tests pass it no longer changes.
  const nextKeyPoints: KeyPoint[] | null = checking && attempt.stage < 5 ? mergeKeyPoints(keyPoints, draft.keyPoints) : keyPoints;
  const keyPointsChanged = nextKeyPoints !== null && JSON.stringify(nextKeyPoints) !== JSON.stringify(keyPoints);

  const saved = await db.$transaction(async (tx) => {
    const message = await tx.chatMessage.create({
      data: { attemptId, role: "ASSISTANT", content: reply, stage, inputTokens: draft.inputTokens, outputTokens: draft.outputTokens, referenceId, taughtConceptId, model: modelId },
      select: { id: true, createdAt: true },
    });
    await tx.attempt.update({
      where: { id: attemptId },
      data: { stage, ...(keyPointsChanged && nextKeyPoints ? { keyPoints: nextKeyPoints.map((point) => ({ text: point.text, passed: point.passed })) } : {}) },
    });
    if (observations.length > 0) {
      await tx.conceptObservation.createMany({ data: observations.map((item) => ({ ...item, attemptId, messageId: message.id })) });
    }
    return message;
  });
  return {
    ok: true,
    stage,
    reply: { id: saved.id, role: "assistant", content: reply, createdAt: saved.createdAt.toISOString(), ...(referenceId ? { referenceId } : {}) },
    ...(review ? { review } : {}),
    ...(checking ? { keyPoints: nextKeyPoints } : {}),
  };
}

export interface CheckedReply {
  reply: string;
  stage: number;
  /** The final draft's knowledge point evidence, still unvalidated. Kept even when the reply falls back. */
  diagnosis: unknown;
  /** Self-study: the knowledge point id the assistant asked a review problem for, still unvalidated; "" for none. */
  review: string;
  /** A reference material id the assistant pointed to, still unvalidated; "" for none. */
  reference: string;
  /** Self-study: the knowledge point id the assistant taught this turn, still unvalidated; "" for none. */
  teach: string;
  /** Self-study: the final draft's key point list, still unvalidated; [] when the reply fell back. */
  keyPoints: unknown;
  inputTokens: number;
  outputTokens: number;
  /** The first draft failed the output check, so the model was asked to rewrite it. */
  rewritten: boolean;
  /** The rewrite failed too, so the safe fallback reply was used. */
  fellBack: boolean;
  /** Self-study: the first reply taught without an example, so the model was asked once for a lesson. */
  lessonRequested?: boolean;
}

/** Self-study: the student says they have not learned or do not know something. */
export function asksForLesson(message: string): boolean {
  return (
    /沒(有)?學過|沒(有)?教過|沒看過|不會|不太?懂|看不懂|聽不懂/.test(message) ||
    /\b(?:don'?t|do not|didn'?t|never|haven'?t|have not)\s+(?:know|understand|get it|learn(?:ed|t)?|been taught|seen)\b|\bno idea\b|\bnot sure how\b/i.test(message) ||
    /không (?:biết|hiểu|rõ)|chưa (?:học|hiểu|biết|được dạy|thấy)|không có ý tưởng/i.test(message.normalize("NFC"))
  );
}

/** Asked once when a self-study student does not know a concept and the reply has no example. */
export const LESSON_CORRECTION =
  "學生說他不會或沒學過這個觀念，你上一版沒有真的教。請照自學模式第 1 條重寫這一則：用白話講解，附一段與本題無關、用三個反引號包起來的範例程式（6 行以內）並說明，附上相關的參考教材，最後用一個答案不在講解裡的小問題確認；teach 填教的知識點代號。仍然不給本題的程式。";

/** A lesson is wanted but the reply has no fenced example or no taught knowledge point. */
function missesLesson(reply: ModelReply): boolean {
  return longestCodeBlockLines(reply.reply) === 0 || !(reply.teach ?? "").trim();
}

/** One assistant turn with the output check: a failing draft is rewritten once, then replaced by a safe reply. */
export async function generateCheckedReply(
  model: AssistantModel,
  request: Omit<ModelRequest, "correction">,
  referenceSolution: string,
  studentCode: string,
  maxCodeLines = 3,
  /** Self-study: the student said they do not know a concept, so the reply should teach it with an example. */
  lessonWanted = false,
  /** The conversation language the student chose; English／Vietnamese mode checks that the reply is in it. */
  language: ChatLanguage = "zh",
): Promise<CheckedReply> {
  let draft = await model.generate(request);
  let inputTokens = draft.inputTokens;
  let outputTokens = draft.outputTokens;
  let problem = checkReply(draft.reply, referenceSolution, studentCode, maxCodeLines, language);
  const rewritten = problem !== null;
  if (problem) {
    draft = await model.generate({ ...request, correction: correctionFor(problem, maxCodeLines, language) });
    inputTokens += draft.inputTokens;
    outputTokens += draft.outputTokens;
    problem = checkReply(draft.reply, referenceSolution, studentCode, maxCodeLines, language);
  }
  // A safe reply that skipped the lesson gets one more try; the lesson is kept only if it passes the check too.
  let lessonRequested = false;
  if (!problem && lessonWanted && !(draft.review ?? "").trim() && missesLesson(draft)) {
    lessonRequested = true;
    const lesson = await model.generate({ ...request, correction: `${LESSON_CORRECTION}${languageReminder(language)}` });
    inputTokens += lesson.inputTokens;
    outputTokens += lesson.outputTokens;
    if (lesson.reply.trim() && !checkReply(lesson.reply, referenceSolution, studentCode, maxCodeLines, language)) draft = lesson;
  }
  const fellBack = problem !== null;
  const foreign = language === "zh" ? null : FOREIGN_TEXT[language];
  const text = draft.reply.trim();
  return {
    reply: fellBack ? (foreign?.safeFallback ?? SAFE_FALLBACK_REPLY) : !text || text === REFUSAL_REPLY ? (foreign?.refusal ?? REFUSAL_REPLY) : text,
    stage: draft.stage,
    diagnosis: draft.diagnosis,
    // A reply that fell back asks for nothing.
    review: fellBack ? "" : (draft.review ?? ""),
    reference: fellBack ? "" : (draft.reference ?? "").trim(),
    teach: fellBack ? "" : (draft.teach ?? "").trim(),
    keyPoints: fellBack ? [] : draft.keyPoints,
    inputTokens,
    outputTokens,
    rewritten,
    fellBack,
    ...(lessonRequested ? { lessonRequested } : {}),
  };
}

/** Earlier turns (oldest first) plus the new message, in the shape the model expects. */
export function buildChatHistory(earlier: ChatTurn[], message: string, greeting: string = GREETING): ChatTurn[] {
  const history: ChatTurn[] = [...earlier, { role: "user", content: message }];
  // The greeting is shown in the UI as the first assistant turn; the model sees it too.
  if (history[0]?.role === "user") history.unshift({ role: "assistant", content: greeting });
  // The API requires the first message to come from the user.
  history.unshift({ role: "user", content: "（學生打開了這一題）" });
  return history;
}
