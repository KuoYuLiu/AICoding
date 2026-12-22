import { conceptMap, conceptNames, detectConcepts, getConceptUnits, orderConceptIds, type UnitId } from "@/lib/concepts/catalog";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import type { Role } from "@/lib/generated/prisma/enums";
import { getLanguage, listLanguages } from "@/lib/languages";
import { primaryConcept } from "./bank-sort";
import { parseDifficulty, type Difficulty } from "./difficulty";
import { runTestCases, type CodeRunner, type RunStatus, type TestCase } from "@/lib/runner";

/**
 * Problems teachers add on the site: any teacher may add one; its author may change or delete it.
 * An administrator may change every problem, the built-in ones included.
 */
export const PROBLEM_LIMITS = {
  title: 80,
  statement: 20_000,
  variationHint: 300,
  solution: 20_000,
  starterCode: 5_000,
  samples: { min: 1, max: 10 },
  hidden: { min: 1, max: 30 },
  caseChars: 10_000,
} as const;

export interface CaseInput {
  input: string;
  output: string;
}

export interface ProblemInput {
  title: string;
  languageId: string;
  statement: string;
  variationHint: string | null;
  referenceSolution: string;
  /** What the student's editor starts with; "" for an empty editor, null to take it from the statement. */
  starterCode: string | null;
  samples: CaseInput[];
  hidden: CaseInput[];
  /** Knowledge points the author chose, in catalog order. Empty: tagged from the reference solution. */
  concepts: string[];
  /** 1–5 stars; null: not set. */
  difficulty: Difficulty | null;
}

type Parsed = { ok: true; value: ProblemInput } | { ok: false; error: string };

/** Windows line endings and a trailing newline are normalised, so answers compare the same everywhere. */
function normaliseText(value: string): string {
  return value.replace(/\r\n?/g, "\n");
}

function parseCases(value: unknown, label: string, limits: { min: number; max: number }): CaseInput[] | string {
  if (!Array.isArray(value)) return `${label}格式錯誤`;
  if (value.length < limits.min) return `至少要有 ${limits.min} 筆${label}`;
  if (value.length > limits.max) return `${label}最多 ${limits.max} 筆`;
  const cases: CaseInput[] = [];
  for (const [index, item] of value.entries()) {
    const record = item as Record<string, unknown> | null;
    if (typeof record?.input !== "string" || typeof record.output !== "string") return `${label}第 ${index + 1} 筆格式錯誤`;
    const input = normaliseText(record.input);
    const output = normaliseText(record.output);
    if (!output.trim()) return `${label}第 ${index + 1} 筆沒有預期輸出`;
    if (input.length > PROBLEM_LIMITS.caseChars || output.length > PROBLEM_LIMITS.caseChars) return `${label}第 ${index + 1} 筆超過 ${PROBLEM_LIMITS.caseChars.toLocaleString("en-US")} 字`;
    cases.push({ input, output });
  }
  return cases;
}

/** Missing means "tag it for me"; ids must belong to the chosen language's catalog. */
function parseConcepts(value: unknown, languageId: string): string[] | string {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) return "知識點格式錯誤";
  const known = conceptMap(languageId);
  const unknown = value.filter((id) => !known.has(id));
  if (unknown.length > 0) return "有知識點不屬於所選的程式語言，請重新勾選";
  return orderConceptIds(languageId, value);
}

export function parseProblemInput(body: unknown): Parsed {
  const data = (body ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof data[key] === "string" ? normaliseText(data[key] as string) : "");
  const title = text("title").trim();
  const statement = text("statement").trim();
  const variationHint = text("variationHint").trim();
  const referenceSolution = text("referenceSolution");
  const languageId = text("languageId");

  if (!title) return { ok: false, error: "請輸入題目名稱" };
  if (title.length > PROBLEM_LIMITS.title) return { ok: false, error: `題目名稱最多 ${PROBLEM_LIMITS.title} 字` };
  if (!listLanguages().some((language) => language.id === languageId)) return { ok: false, error: "請選擇程式語言" };
  if (!statement) return { ok: false, error: "請輸入題目說明" };
  if (statement.length > PROBLEM_LIMITS.statement) return { ok: false, error: `題目說明最多 ${PROBLEM_LIMITS.statement.toLocaleString("en-US")} 字` };
  if (variationHint.length > PROBLEM_LIMITS.variationHint) return { ok: false, error: `變化題提示最多 ${PROBLEM_LIMITS.variationHint} 字` };
  if (!referenceSolution.trim()) return { ok: false, error: "請輸入參考解答" };
  if (referenceSolution.length > PROBLEM_LIMITS.solution) return { ok: false, error: `參考解答最多 ${PROBLEM_LIMITS.solution.toLocaleString("en-US")} 字` };
  const starterCode = typeof data.starterCode === "string" ? (text("starterCode").trim() ? `${text("starterCode").trimEnd()}\n` : "") : null;
  if (starterCode && starterCode.length > PROBLEM_LIMITS.starterCode) return { ok: false, error: `預設程式碼最多 ${PROBLEM_LIMITS.starterCode.toLocaleString("en-US")} 字` };
  if (starterCode && starterCode.trim() === referenceSolution.trim()) return { ok: false, error: "預設程式碼和參考解答相同，學生一打開就會看到答案" };
  const samples = parseCases(data.samples, "範例測資", PROBLEM_LIMITS.samples);
  if (typeof samples === "string") return { ok: false, error: samples };
  const hidden = parseCases(data.hidden, "隱藏測資", PROBLEM_LIMITS.hidden);
  if (typeof hidden === "string") return { ok: false, error: hidden };
  const concepts = parseConcepts(data.concepts, languageId);
  if (typeof concepts === "string") return { ok: false, error: concepts };
  const difficulty = parseDifficulty(data.difficulty);
  if (difficulty === "invalid") return { ok: false, error: "難易度要是 1 到 5 顆星" };

  return { ok: true, value: { title, languageId, statement, variationHint: variationHint || null, referenceSolution, starterCode, samples, hidden, concepts, difficulty } };
}

/** Test cases in the stored order and naming the seed uses: sample-01…, secret-01…. */
export function toTestCases(input: ProblemInput): TestCase[] {
  const name = (prefix: string, index: number) => `${prefix}-${String(index + 1).padStart(2, "0")}`;
  return [
    ...input.samples.map((item, index) => ({ name: name("sample", index), input: item.input, expectedOutput: item.output, hidden: false })),
    ...input.hidden.map((item, index) => ({ name: name("secret", index), input: item.input, expectedOutput: item.output, hidden: true })),
  ];
}

export interface VerifyResult {
  name: string;
  hidden: boolean;
  passed: boolean;
  status: RunStatus;
  /** Shown to the author only: what the reference solution printed. */
  stdout: string;
  stderr: string;
}

/** Runs the reference solution on every case; the problem is saved only when all pass. */
export async function verifyProblem(runner: CodeRunner, input: ProblemInput): Promise<VerifyResult[]> {
  const results = await runTestCases(runner, getLanguage(input.languageId), input.referenceSolution, toTestCases(input));
  return results.map((result) => ({
    name: result.name,
    hidden: result.hidden,
    passed: result.passed,
    status: result.run.status,
    stdout: result.run.stdout.slice(0, 2_000),
    stderr: result.run.stderr.slice(0, 2_000),
  }));
}

/** Teacher problems get "t-" plus random letters: never clashes with the seeded folder names. */
export function newProblemSlug(): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(8);
  return `t-${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("")}`;
}

/** Attempts inside a course; a teacher's preview attempts (no course) do not count as use. */
const STUDENT_ATTEMPTS = { where: { courseId: { not: null } } } as const;

function problemData(input: ProblemInput) {
  return {
    title: input.title,
    statement: input.statement,
    languageId: input.languageId,
    referenceSolution: input.referenceSolution,
    variationHint: input.variationHint,
    starterCode: input.starterCode,
    difficulty: input.difficulty,
    // The author's choice; none chosen: from the reference solution, as for problems seeded without a concepts list.
    concepts: input.concepts.length > 0 ? input.concepts : detectConcepts(input.languageId, input.referenceSolution),
  };
}

/** `aiGenerated`: a self-study review problem written by AI; it waits in the bank for its author (the course's teacher) to check it. */
export async function createProblem(input: ProblemInput, authorId: string, options: { aiGenerated?: boolean } = {}): Promise<{ id: string; slug: string }> {
  const slug = newProblemSlug();
  const ai = options.aiGenerated ? { aiGenerated: true, aiReviewPending: true } : {};
  return getDb().$transaction(async (tx) => {
    const created = await tx.problem.create({ data: { slug, authorId, ...ai, ...problemData(input) }, select: { id: true, slug: true } });
    await tx.testCase.createMany({ data: toTestCases(input).map((testCase, order) => ({ problemId: created.id, order, ...testCase })) });
    return created;
  });
}

type Change = { ok: true } | { ok: false; reason: "not_found" | "in_use" };

/** Who is editing: the signed-in account with the role it acts in (an administrator viewing as a teacher is a teacher). */
export interface ProblemEditor {
  id: string;
  role: Role;
}

/** An administrator may edit every problem; a teacher only their own. Built-in problems have no author. */
export function canEditProblem(problem: { authorId: string | null }, editor: ProblemEditor): boolean {
  return editor.role === "ADMIN" || problem.authorId === editor.id;
}

/** The form sends knowledge points in catalog order; the problem's main one (the first) stays first while it is still chosen. */
function keepMainConcept(before: string[], after: string[]): string[] {
  const main = before[0];
  return main && after.includes(main) ? [main, ...after.filter((id) => id !== main)] : after;
}

/**
 * Replaces a problem and its tests. Earlier attempts keep their recorded results. Saving an AI problem marks it checked;
 * saving a built-in problem sets `editedAt`, so seed leaves it alone from then on.
 */
export async function updateProblem(id: string, input: ProblemInput, editor: ProblemEditor): Promise<Change> {
  return getDb().$transaction(async (tx) => {
    const current = await tx.problem.findUnique({ where: { id }, select: { authorId: true, slug: true, concepts: true } });
    if (!current || !canEditProblem(current, editor)) return { ok: false, reason: "not_found" } as const;
    const data = problemData(input);
    await tx.problem.update({
      where: { id },
      data: { ...data, concepts: keepMainConcept(current.concepts, data.concepts), aiReviewPending: false, ...(isBuiltIn(current) ? { editedAt: new Date() } : {}) },
    });
    await tx.testCase.deleteMany({ where: { problemId: id } });
    await tx.testCase.createMany({ data: toTestCases(input).map((testCase, order) => ({ problemId: id, order, ...testCase })) });
    return { ok: true } as const;
  });
}

/** Deletes the author's problem while no course uses it and no student has answered it. */
export async function deleteProblem(id: string, authorId: string): Promise<Change> {
  const db = getDb();
  const problem = await db.problem.findFirst({ where: { id, authorId }, select: { _count: { select: { courses: true, attempts: STUDENT_ATTEMPTS } } } });
  if (!problem) return { ok: false, reason: "not_found" };
  if (problem._count.courses > 0 || problem._count.attempts > 0) return { ok: false, reason: "in_use" };
  await db.problem.delete({ where: { id } });
  return { ok: true };
}

/** Seeded from problems/. A teacher's problem whose author's account is gone has no author either, but keeps its "t-" slug. */
export function isBuiltIn(problem: { authorId: string | null; slug: string }): boolean {
  return problem.authorId === null && !problem.slug.startsWith("t-");
}

export interface BankProblem {
  id: string;
  slug: string;
  title: string;
  languageId: string;
  languageName: string;
  /** Knowledge points in catalog order. */
  concepts: { id: string; name: string }[];
  /** The main knowledge point, used to order the bank. */
  primaryConceptId: string | null;
  difficulty: Difficulty | null;
  authorName: string | null;
  mine: boolean;
  canEdit: boolean;
  /** A built-in problem an administrator changed on the site. */
  edited: boolean;
  /** Written by AI for a self-study review; `aiReviewPending` until its author saves it from the edit form. */
  aiGenerated: boolean;
  aiReviewPending: boolean;
  courses: number;
  attempts: number;
  samples: number;
  hidden: number;
  updatedAt: string;
  createdAt: string;
}

/** A stored difficulty outside 1–5 (should not happen) reads as not set. */
export function asDifficulty(value: number | null): Difficulty | null {
  const parsed = parseDifficulty(value);
  return parsed === "invalid" ? null : parsed;
}

export interface BankFilter {
  languageId: string | null;
  /** Only problems whose main knowledge point is in this unit (needs a language). */
  unitId: UnitId | null;
  /** A problem must have every one of these. */
  conceptIds: string[];
  /** A star count, "unset" for problems without one, or null for any. */
  difficulty: Difficulty | "unset" | null;
}

function readDifficultyFilter(value: string | string[] | undefined): BankFilter["difficulty"] {
  if (value === "unset") return "unset";
  const parsed = typeof value === "string" ? parseDifficulty(value) : null;
  return parsed === "invalid" ? null : parsed;
}

/** Reads ?language=…&unit=…&concept=… ; units and concepts count only with a known language. */
export function parseBankFilter(params: Record<string, string | string[] | undefined>): BankFilter {
  const language = typeof params.language === "string" && listLanguages().some((item) => item.id === params.language) ? params.language : null;
  const difficulty = readDifficultyFilter(params.difficulty);
  if (!language) return { languageId: null, unitId: null, conceptIds: [], difficulty };
  const unit = getConceptUnits(language).find((item) => item.id === params.unit) ?? null;
  const raw = params.concept === undefined ? [] : Array.isArray(params.concept) ? params.concept : [params.concept];
  const known = conceptMap(language);
  // A concept outside the chosen unit would hide every problem of the unit, so it is dropped.
  const allowed = (id: string) => known.has(id) && (!unit || known.get(id)?.unit === unit.id);
  return { languageId: language, unitId: unit?.id ?? null, conceptIds: orderConceptIds(language, raw.filter(allowed)), difficulty };
}

export function filterBank<T extends { languageId: string; concepts: { id: string }[]; difficulty: number | null; primaryConceptId?: string | null }>(problems: T[], filter: BankFilter): T[] {
  return problems.filter((problem) => {
    if (filter.languageId && problem.languageId !== filter.languageId) return false;
    if (filter.unitId) {
      const main = problem.primaryConceptId === undefined ? problem.concepts[0]?.id : problem.primaryConceptId;
      if (!main || conceptMap(problem.languageId).get(main)?.unit !== filter.unitId) return false;
    }
    if (filter.difficulty === "unset" ? problem.difficulty !== null : filter.difficulty !== null && problem.difficulty !== filter.difficulty) return false;
    const has = new Set(problem.concepts.map((concept) => concept.id));
    return filter.conceptIds.every((id) => has.has(id));
  });
}

/** Every problem in the bank (newest first; the page orders it with groupBank), marking the ones this teacher wrote and may edit. */
export async function listBank(viewer: ProblemEditor): Promise<BankProblem[]> {
  const problems = await getDb().problem.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      languageId: true,
      concepts: true,
      difficulty: true,
      authorId: true,
      editedAt: true,
      aiGenerated: true,
      aiReviewPending: true,
      updatedAt: true,
      createdAt: true,
      author: { select: { name: true, email: true } },
      testCases: { select: { hidden: true } },
      _count: { select: { courses: true, attempts: STUDENT_ATTEMPTS } },
    },
  });
  return problems.map((problem) => ({
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    languageId: problem.languageId,
    languageName: getLanguage(problem.languageId).name,
    concepts: conceptNames(problem.languageId, problem.concepts),
    primaryConceptId: primaryConcept(problem.languageId, problem.concepts),
    difficulty: asDifficulty(problem.difficulty),
    authorName: problem.author ? (problem.author.name ?? problem.author.email) : null,
    mine: problem.authorId === viewer.id,
    canEdit: canEditProblem(problem, viewer),
    edited: problem.editedAt !== null,
    aiGenerated: problem.aiGenerated,
    aiReviewPending: problem.aiReviewPending,
    courses: problem._count.courses,
    attempts: problem._count.attempts,
    samples: problem.testCases.filter((item) => !item.hidden).length,
    hidden: problem.testCases.filter((item) => item.hidden).length,
    updatedAt: problem.updatedAt.toISOString(),
    createdAt: problem.createdAt.toISOString(),
  }));
}

/** The full problem, reference solution and hidden tests included, for the edit form of its author or an administrator. */
export async function getEditableProblem(id: string, editor: ProblemEditor): Promise<(ProblemInput & { id: string; slug: string; attempts: number; mine: boolean; builtIn: boolean }) | null> {
  const problem = await getDb().problem.findUnique({
    where: { id },
    select: {
      id: true,
      authorId: true,
      slug: true,
      title: true,
      languageId: true,
      statement: true,
      variationHint: true,
      referenceSolution: true,
      starterCode: true,
      concepts: true,
      difficulty: true,
      testCases: { orderBy: { order: "asc" }, select: { input: true, expectedOutput: true, hidden: true } },
      _count: { select: { attempts: STUDENT_ATTEMPTS } },
    },
  });
  if (!problem || !canEditProblem(problem, editor)) return null;
  const cases = (hidden: boolean) => problem.testCases.filter((item) => item.hidden === hidden).map((item) => ({ input: item.input, output: item.expectedOutput }));
  return {
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    languageId: problem.languageId,
    statement: problem.statement,
    variationHint: problem.variationHint,
    referenceSolution: problem.referenceSolution,
    starterCode: problem.starterCode,
    samples: cases(false),
    hidden: cases(true),
    concepts: orderConceptIds(problem.languageId, problem.concepts),
    difficulty: asDifficulty(problem.difficulty),
    attempts: problem._count.attempts,
    mine: problem.authorId === editor.id,
    builtIn: isBuiltIn(problem),
  };
}
