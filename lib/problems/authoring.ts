import { detectConcepts } from "@/lib/concepts/catalog";
import { randomBytes } from "node:crypto";
import { getDb } from "@/lib/db";
import { getLanguage, listLanguages } from "@/lib/languages";
import { runTestCases, type CodeRunner, type RunStatus, type TestCase } from "@/lib/runner";

/** Problems teachers add on the site: any teacher may add one; only its author may change or delete it. */
export const PROBLEM_LIMITS = {
  title: 80,
  statement: 20_000,
  variationHint: 300,
  solution: 20_000,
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
  samples: CaseInput[];
  hidden: CaseInput[];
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
  const samples = parseCases(data.samples, "範例測資", PROBLEM_LIMITS.samples);
  if (typeof samples === "string") return { ok: false, error: samples };
  const hidden = parseCases(data.hidden, "隱藏測資", PROBLEM_LIMITS.hidden);
  if (typeof hidden === "string") return { ok: false, error: hidden };

  return { ok: true, value: { title, languageId, statement, variationHint: variationHint || null, referenceSolution, samples, hidden } };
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
    // Knowledge points come from the reference solution, as for problems seeded without a concepts list.
    concepts: detectConcepts(input.languageId, input.referenceSolution),
  };
}

export async function createProblem(input: ProblemInput, authorId: string): Promise<{ id: string; slug: string }> {
  const slug = newProblemSlug();
  return getDb().$transaction(async (tx) => {
    const created = await tx.problem.create({ data: { slug, authorId, ...problemData(input) }, select: { id: true, slug: true } });
    await tx.testCase.createMany({ data: toTestCases(input).map((testCase, order) => ({ problemId: created.id, order, ...testCase })) });
    return created;
  });
}

type Change = { ok: true } | { ok: false; reason: "not_found" | "in_use" };

/** Replaces the author's problem and its tests. Earlier attempts keep their recorded results. */
export async function updateProblem(id: string, input: ProblemInput, authorId: string): Promise<Change> {
  return getDb().$transaction(async (tx) => {
    const updated = await tx.problem.updateMany({ where: { id, authorId }, data: problemData(input) });
    if (updated.count === 0) return { ok: false, reason: "not_found" } as const;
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

export interface BankProblem {
  id: string;
  slug: string;
  title: string;
  languageName: string;
  authorName: string | null;
  mine: boolean;
  courses: number;
  attempts: number;
  samples: number;
  hidden: number;
  updatedAt: string;
}

/** Every problem in the bank, newest first, marking the ones this teacher wrote. */
export async function listBank(teacherId: string): Promise<BankProblem[]> {
  const problems = await getDb().problem.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      languageId: true,
      authorId: true,
      updatedAt: true,
      author: { select: { name: true, email: true } },
      testCases: { select: { hidden: true } },
      _count: { select: { courses: true, attempts: STUDENT_ATTEMPTS } },
    },
  });
  return problems.map((problem) => ({
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    languageName: getLanguage(problem.languageId).name,
    authorName: problem.author ? (problem.author.name ?? problem.author.email) : null,
    mine: problem.authorId === teacherId,
    courses: problem._count.courses,
    attempts: problem._count.attempts,
    samples: problem.testCases.filter((item) => !item.hidden).length,
    hidden: problem.testCases.filter((item) => item.hidden).length,
    updatedAt: problem.updatedAt.toISOString(),
  }));
}

/** The full problem, reference solution and hidden tests included, for its author's edit form. */
export async function getEditableProblem(id: string, authorId: string): Promise<(ProblemInput & { id: string; slug: string; attempts: number }) | null> {
  const problem = await getDb().problem.findFirst({
    where: { id, authorId },
    select: {
      id: true,
      slug: true,
      title: true,
      languageId: true,
      statement: true,
      variationHint: true,
      referenceSolution: true,
      testCases: { orderBy: { order: "asc" }, select: { input: true, expectedOutput: true, hidden: true } },
      _count: { select: { attempts: STUDENT_ATTEMPTS } },
    },
  });
  if (!problem) return null;
  const cases = (hidden: boolean) => problem.testCases.filter((item) => item.hidden === hidden).map((item) => ({ input: item.input, output: item.expectedOutput }));
  return {
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    languageId: problem.languageId,
    statement: problem.statement,
    variationHint: problem.variationHint,
    referenceSolution: problem.referenceSolution,
    samples: cases(false),
    hidden: cases(true),
    attempts: problem._count.attempts,
  };
}
