import { getDb } from "@/lib/db";
import { conceptMap, orderConceptIds } from "@/lib/concepts/catalog";
import { coveredConcepts, loadCourseLearning, studentMastery, type CourseLearningData, type StudentRecord } from "@/lib/concepts/report";
import { getLanguage } from "@/lib/languages";
import { hasPlacementTest } from "@/lib/placement/bank";
import { submitHistory, type SubmitHistory } from "./celebrate";
import { cleanCompanionName, isSpeciesId, toStage, type CompanionStage, type SpeciesId } from "./species";
import { masteredByWork, reflectionAnswered, stageFor, stageGates, xpEvents, type StageGate, type XpAttempt, type XpEvent, type XpKind } from "./xp";

export interface CompanionState {
  id: string;
  userId: string;
  species: SpeciesId;
  name: string;
  stage: CompanionStage;
  /** The stage whose evolution the student has already watched. */
  stageSeen: CompanionStage;
  mythicPublic: boolean;
  xp: number;
  /** Newest first. */
  events: (XpEvent & { createdAt: Date })[];
  mastered: number;
  covered: number;
  gates: { grown: StageGate; final: StageGate };
}

const SELECT = { id: true, userId: true, species: true, name: true, stage: true, stageSeen: true, mythicPublic: true } as const;

/** The student's companion in a course without working anything out; null before they choose one. */
export async function findCompanion(userId: string, courseId: string) {
  const row = await getDb().companion.findUnique({ where: { userId_courseId: { userId, courseId } }, select: SELECT });
  if (!row || !isSpeciesId(row.species)) return null;
  return { ...row, species: row.species, stage: toStage(row.stage) };
}

export type CreateOutcome = { ok: true } | { ok: false; reason: "invalid" | "not_found" | "exists" };

/** Chooses the companion for a course: once per student and course. */
export async function createCompanion(userId: string, courseId: string, input: { species: unknown; name: unknown }): Promise<CreateOutcome> {
  const name = cleanCompanionName(input.name);
  if (!isSpeciesId(input.species) || !name) return { ok: false, reason: "invalid" };
  const db = getDb();
  const member = await db.rosterEntry.findFirst({ where: { userId, courseId }, select: { id: true } });
  if (!member) return { ok: false, reason: "not_found" };
  const { count } = await db.companion.createMany({ data: [{ userId, courseId, species: input.species, name }], skipDuplicates: true });
  return count === 1 ? { ok: true } : { ok: false, reason: "exists" };
}

/** What the student may change: the name, whether classmates see their mythic companion, and the evolution they have watched. */
export async function updateCompanion(userId: string, courseId: string, input: { name?: unknown; mythicPublic?: unknown; stageSeen?: unknown }): Promise<"ok" | "invalid" | "not_found"> {
  const companion = await findCompanion(userId, courseId);
  if (!companion) return "not_found";
  const data: { name?: string; mythicPublic?: boolean; stageSeen?: number } = {};
  if (input.name !== undefined) {
    const name = cleanCompanionName(input.name);
    if (!name) return "invalid";
    data.name = name;
  }
  if (input.mythicPublic !== undefined) {
    if (typeof input.mythicPublic !== "boolean" || companion.stage < 4) return "invalid";
    data.mythicPublic = input.mythicPublic;
  }
  if (input.stageSeen !== undefined) {
    if (typeof input.stageSeen !== "number" || !Number.isInteger(input.stageSeen)) return "invalid";
    data.stageSeen = Math.max(companion.stageSeen, Math.min(companion.stage, input.stageSeen));
  }
  if (Object.keys(data).length === 0) return "invalid";
  await getDb().companion.update({ where: { id: companion.id }, data });
  return "ok";
}

/** Placement finished or skipped (or the language has none): the egg hatches. */
function hatched(languageId: string, student: StudentRecord): boolean {
  return Boolean(student.placement) || !hasPlacementTest(languageId);
}

/**
 * Brings the companions of a course up to date with the students' work: adds the experience not given yet,
 * raises stages that are reached, and returns them by user id. Nothing is ever taken away.
 * Pass `userId` for one student, and `learning` when the page has already read it.
 */
export async function syncCompanions(
  courseId: string,
  options: { userId?: string; learning?: CourseLearningData | null; now?: Date } = {},
): Promise<Map<string, CompanionState>> {
  const db = getDb();
  const now = options.now ?? new Date();
  const [companions, course] = await Promise.all([
    db.companion.findMany({
      where: { courseId, ...(options.userId ? { userId: options.userId } : {}) },
      select: { ...SELECT, events: { select: { kind: true, ref: true, points: true, label: true, attemptId: true, createdAt: true } } },
    }),
    db.course.findUnique({ where: { id: courseId }, select: { plannedProblems: true, languageId: true } }),
  ]);
  if (companions.length === 0 || !course) return new Map();
  const learning = options.learning ?? (await loadCourseLearning(courseId, { userId: options.userId, startedBy: now }));
  if (!learning) return new Map();

  const userIds = companions.map((item) => item.userId);
  const extras = await loadAttemptExtras(
    courseId,
    userIds,
    new Set(companions.flatMap((item) => item.events.filter((event) => event.kind === "reflection").map((event) => `${item.userId}:${event.ref}`))),
  );
  const modes = new Map(learning.problems.map((problem) => [problem.id, problem]));
  const concepts = conceptMap(getLanguage(course.languageId).id);
  const conceptName = (id: string) => concepts.get(id)?.name ?? id;
  // The same for every student: what the assigned problems cover (one student's own notes would shift their threshold).
  const covered = orderConceptIds(course.languageId, new Set(learning.problems.flatMap((problem) => problem.concepts)));

  const created: { companionId: string; kind: string; ref: string; points: number; label: string; attemptId: string | null; createdAt: Date }[] = [];
  const raised: { companionId: string; kind: string; ref: string; points: number }[] = [];
  const result = new Map<string, CompanionState>();
  for (const companion of companions) {
    if (!isSpeciesId(companion.species)) continue;
    const student = learning.students.find((item) => item.userId === companion.userId);
    if (!student) continue;
    const mastery = studentMastery(learning, student, coveredConcepts(learning));
    const attempts = student.attempts.map((attempt): XpAttempt => {
      const extra = extras.get(attempt.id);
      const problem = modes.get(attempt.problemId);
      return {
        id: attempt.id,
        problemId: attempt.problemId,
        title: attempt.title,
        mode: extra?.reviewConceptId ? null : (problem?.mode ?? null),
        status: attempt.status,
        startedAt: attempt.startedAt,
        difficulty: extra?.difficulty ?? null,
        concepts: extra?.isReview ? (extra.reviewConceptId ? [extra.reviewConceptId] : []) : (problem?.concepts ?? []),
        isReview: extra?.isReview ?? false,
        observations: attempt.observations,
        reflected: extra?.reflected ?? false,
        publishedTotal: extra?.publishedTotal ?? null,
      };
    });

    const known = new Map(companion.events.map((event) => [`${event.kind}:${event.ref}`, { ...event, kind: event.kind as XpKind }]));
    for (const event of xpEvents(attempts, mastery, conceptName)) {
      const key = `${event.kind}:${event.ref}`;
      const before = known.get(key);
      if (!before) {
        created.push({ companionId: companion.id, ...event, createdAt: now });
        known.set(key, { ...event, createdAt: now });
      } else if (event.points > before.points) {
        raised.push({ companionId: companion.id, kind: event.kind, ref: event.ref, points: event.points });
        known.set(key, { ...before, points: event.points });
      }
    }
    const events = [...known.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const xp = events.reduce((sum, event) => sum + event.points, 0);
    const mastered = masteredByWork(mastery).filter((item) => covered.includes(item.conceptId)).length;
    const reached = stageFor({ hatched: hatched(course.languageId, student), xp, mastered, covered: covered.length, planned: course.plannedProblems });
    const stage = toStage(Math.max(companion.stage, reached));
    if (stage > companion.stage) await db.companion.updateMany({ where: { id: companion.id, stage: { lt: stage } }, data: { stage } });
    result.set(companion.userId, {
      id: companion.id,
      userId: companion.userId,
      species: companion.species,
      name: companion.name,
      stage,
      stageSeen: toStage(companion.stageSeen),
      mythicPublic: companion.mythicPublic,
      xp,
      events,
      mastered,
      covered: covered.length,
      gates: stageGates(course.plannedProblems, covered.length),
    });
  }
  // The unique key keeps two pages opened at once from giving the same experience twice.
  if (created.length > 0) await db.companionXpEvent.createMany({ data: created, skipDuplicates: true });
  for (const item of raised) {
    await db.companionXpEvent.updateMany({ where: { companionId: item.companionId, kind: item.kind, ref: item.ref, points: { lt: item.points } }, data: { points: item.points } });
  }
  return result;
}

interface AttemptExtra {
  difficulty: number | null;
  isReview: boolean;
  reviewConceptId: string | null;
  reflected: boolean;
  publishedTotal: number | null;
}

/** What experience needs beyond the learning map. `reflectedBefore`: `<user>:<problem>` whose reflection was already counted, so its messages are not read again. */
async function loadAttemptExtras(courseId: string, userIds: string[], reflectedBefore: Set<string>): Promise<Map<string, AttemptExtra>> {
  const db = getDb();
  const attempts = await db.attempt.findMany({
    where: { courseId, userId: { in: userIds } },
    select: {
      id: true,
      userId: true,
      problemId: true,
      status: true,
      reviewOfId: true,
      reviewConceptId: true,
      problem: { select: { difficulty: true } },
      grades: { where: { status: "PUBLISHED" }, orderBy: { version: "desc" }, take: 1, select: { total: true } },
    },
  });
  const toRead = attempts.filter((attempt) => attempt.status === "COMPLETED" && !attempt.reviewOfId && !reflectedBefore.has(`${attempt.userId}:${attempt.problemId}`)).map((attempt) => attempt.id);
  const messages = toRead.length
    ? await db.chatMessage.findMany({ where: { attemptId: { in: toRead }, stage: 5 }, orderBy: { createdAt: "asc" }, select: { attemptId: true, role: true, content: true } })
    : [];
  const byAttempt = Map.groupBy(messages, (message) => message.attemptId);
  return new Map(
    attempts.map((attempt) => [
      attempt.id,
      {
        difficulty: attempt.problem.difficulty,
        isReview: attempt.reviewOfId !== null,
        reviewConceptId: attempt.reviewConceptId,
        reflected: reflectionAnswered(byAttempt.get(attempt.id) ?? []),
        publishedTotal: attempt.grades[0]?.total ?? null,
      },
    ]),
  );
}

/** The submissions of an attempt so far, so a reload does not celebrate the first pass twice. */
export async function loadSubmitHistory(attemptId: string): Promise<SubmitHistory> {
  const runs = await getDb().runRecord.findMany({ where: { attemptId, kind: "submit" }, orderBy: { createdAt: "asc" }, select: { passedCount: true, totalCount: true } });
  return submitHistory(runs.map((run) => ({ passed: run.passedCount, total: run.totalCount })));
}
