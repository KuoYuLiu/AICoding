import { createHash } from "node:crypto";
import { chatLanguageFromDb, chatLanguageToDb, type ChatLanguage, type ForeignChatLanguage } from "@/lib/ai/chat-language";
import { getDb } from "@/lib/db";
import { literalText, type ProblemText } from "./translation-check";
import { createProblemTranslator, translateChecked, type ProblemTranslator } from "./translator";

/**
 * English and Vietnamese versions of bank problems. Each is written by AI the first time someone needs
 * it, checked, and kept for everyone. `sourceHash` is of the Chinese text it was made from: once a
 * teacher edits the problem the old version no longer matches and a new one is made.
 */
export function sourceHash(source: ProblemText): string {
  return createHash("sha256").update(JSON.stringify([source.title, source.statement])).digest("hex");
}

/** The language the student reads problems in; null until they choose one (then it follows the assistant's language). */
export async function getProblemLanguage(userId: string): Promise<ChatLanguage | null> {
  const user = await getDb().user.findUnique({ where: { id: userId }, select: { problemLanguage: true } });
  return user?.problemLanguage ? chatLanguageFromDb(user.problemLanguage) : null;
}

export async function setProblemLanguage(userId: string, language: ChatLanguage): Promise<void> {
  await getDb().user.update({ where: { id: userId }, data: { problemLanguage: chatLanguageToDb(language) } });
}

/** The versions already written for the problem's present text. */
export async function savedTranslations(problemId: string): Promise<Partial<Record<ForeignChatLanguage, ProblemText>>> {
  const problem = await getDb().problem.findUnique({
    where: { id: problemId },
    select: { title: true, statement: true, translations: { select: { language: true, title: true, statement: true, sourceHash: true } } },
  });
  if (!problem) return {};
  const hash = sourceHash(problem);
  const saved: Partial<Record<ForeignChatLanguage, ProblemText>> = {};
  for (const row of problem.translations) {
    const language = chatLanguageFromDb(row.language);
    if (language !== "zh" && row.sourceHash === hash) saved[language] = { title: row.title, statement: row.statement };
  }
  return saved;
}

/** Students of one class open a problem together: on one server they share one request. */
const inFlight = new Map<string, Promise<ProblemText | null>>();

/** The problem in that language: the saved version, or a new one that is then saved. Null when it could not be translated. */
export async function getTranslation(problemId: string, language: ForeignChatLanguage, translator: ProblemTranslator = createProblemTranslator()): Promise<ProblemText | null> {
  const saved = (await savedTranslations(problemId))[language];
  if (saved) return saved;
  const key = `${problemId}:${language}`;
  const running = inFlight.get(key);
  if (running) return running;
  const work = translateAndSave(problemId, language, translator).finally(() => inFlight.delete(key));
  inFlight.set(key, work);
  return work;
}

async function translateAndSave(problemId: string, language: ForeignChatLanguage, translator: ProblemTranslator): Promise<ProblemText | null> {
  const problem = await getDb().problem.findUnique({
    where: { id: problemId },
    select: { title: true, statement: true, testCases: { select: { input: true, expectedOutput: true } } },
  });
  if (!problem) return null;
  const source = { title: problem.title, statement: problem.statement };
  // Compared with here only: the model gets just the parts of the statement that must stay Chinese.
  const literals = literalText(source.statement, problem.testCases.flatMap((item) => [item.input, item.expectedOutput]));
  try {
    const translated = await translateChecked(translator, source, language, literals);
    if (!translated) return null;
    const data = { ...translated, sourceHash: sourceHash(source), model: translator.modelId };
    const dbLanguage = chatLanguageToDb(language);
    await getDb().problemTranslation.upsert({
      where: { problemId_language: { problemId, language: dbLanguage } },
      create: { problemId, language: dbLanguage, ...data },
      update: data,
    });
    return translated;
  } catch (error) {
    console.error("problem translation failed", error instanceof Error ? error.message : error);
    return null;
  }
}

const PREPARE_CONCURRENCY = 3;

/**
 * After an assignment is saved: translates its problems into the languages its students use, so nobody
 * waits when it opens. Classes where everyone reads Chinese cost nothing.
 */
export async function prepareAssignmentTranslations(assignmentId: string, translator: ProblemTranslator = createProblemTranslator()): Promise<void> {
  const db = getDb();
  const assignments = await db.assignment.findMany({
    where: { OR: [{ id: assignmentId }, { sourceId: assignmentId }] },
    select: { courseId: true, problems: { select: { problemId: true } } },
  });
  const readers = await db.user.findMany({
    where: { roster: { some: { courseId: { in: assignments.map((item) => item.courseId) } } }, OR: [{ chatLanguage: { not: "ZH" } }, { problemLanguage: { not: null } }] },
    select: { chatLanguage: true, problemLanguage: true },
  });
  const languages = new Set(readers.map((reader) => chatLanguageFromDb(reader.problemLanguage ?? reader.chatLanguage)));
  const problemIds = [...new Set(assignments.flatMap((item) => item.problems.map((problem) => problem.problemId)))];
  const jobs = problemIds.flatMap((problemId) => [...languages].flatMap((language) => (language === "zh" ? [] : [{ problemId, language }])));
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await getTranslation(job.problemId, job.language, translator);
  };
  await Promise.all(Array.from({ length: PREPARE_CONCURRENCY }, worker));
}

/** For `after()`: a failure here only means the first reader waits for the translation. */
export async function prepareTranslationsQuietly(assignmentId: string): Promise<void> {
  try {
    await prepareAssignmentTranslations(assignmentId);
  } catch (error) {
    console.error("preparing translations failed", error instanceof Error ? error.message : error);
  }
}
