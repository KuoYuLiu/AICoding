/** The stage-0 rubric: five dimensions, four levels, weights add up to 100 (prompts/grader.md). */
export const DIMENSIONS = [
  { name: "題目理解", weight: 20 },
  { name: "找尋解答語法", weight: 20 },
  { name: "組合解題邏輯", weight: 25 },
  { name: "語法理解", weight: 20 },
  { name: "學習反饋", weight: 15 },
] as const;

export type DimensionName = (typeof DIMENSIONS)[number]["name"];
export const DIMENSION_NAMES = DIMENSIONS.map((dimension) => dimension.name) as DimensionName[];
export const REFLECTION_DIMENSION: DimensionName = "學習反饋";

export const LEVEL_LABELS: Record<number, string> = { 4: "優秀", 3: "良好", 2: "發展中", 1: "待加強" };
export const CONFIDENCE_VALUES = ["高", "中", "低"] as const;
export type Confidence = (typeof CONFIDENCE_VALUES)[number];

export interface DimensionResult {
  name: DimensionName;
  level: number;
  evidence: string[];
  comment: string;
}

/** What the AI grader returns (and what a teacher edits). The total is always computed, never trusted. */
export interface GradeResult {
  dimensions: DimensionResult[];
  feedback_to_student: string;
  confidence: Confidence;
  flags: string[];
}

/** What an exam grade adds: the share of hidden tests passed, weighted against the rubric. */
export interface ExamScoreInput {
  /** Points for hidden tests out of 100; the rubric (thinking) gets the rest. */
  testWeight: number;
  passed: number;
  totalTests: number;
}

export interface ExamScore extends ExamScoreInput {
  testScore: number;
  thinkingScore: number;
  /** The rubric total out of 100 before weighting. */
  rubricTotal: number;
}

/** Stored in Grade.resultJson. */
export interface StoredGrade extends GradeResult {
  total: number;
  /** Only for exams: total = testScore + thinkingScore. */
  exam?: ExamScore;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Exam total: testWeight × share of hidden tests passed, plus the rubric scaled to the remaining points. */
export function computeExamScore(rubricTotal: number, input: ExamScoreInput): ExamScore & { total: number } {
  const share = input.totalTests > 0 ? input.passed / input.totalTests : 0;
  const testScore = round1(input.testWeight * share);
  const thinkingScore = round1((rubricTotal * (100 - input.testWeight)) / 100);
  return {
    testWeight: input.testWeight,
    passed: input.passed,
    totalTests: input.totalTests,
    testScore,
    thinkingScore,
    rubricTotal,
    total: round1(testScore + thinkingScore),
  };
}

/** Each dimension scores level ÷ 4 × weight; the total is rounded to one decimal. */
export function computeTotal(dimensions: Pick<DimensionResult, "name" | "level">[]): number {
  const sum = DIMENSIONS.reduce((total, dimension) => {
    const level = dimensions.find((item) => item.name === dimension.name)?.level ?? 0;
    return total + (level / 4) * dimension.weight;
  }, 0);
  return Math.round(sum * 10) / 10;
}

const isLevel = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 4;
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");

/**
 * Checks a grader reply: every dimension exactly once, a level 1–4, at least one piece of evidence,
 * feedback and a confidence value. Returns the cleaned result in rubric order, or the reasons it failed.
 */
export function validateGradeResult(value: unknown): { ok: true; result: GradeResult } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (typeof value !== "object" || value === null) return { ok: false, errors: ["not an object"] };
  const raw = value as Record<string, unknown>;
  const dimensions = Array.isArray(raw.dimensions) ? (raw.dimensions as Record<string, unknown>[]) : [];
  if (!Array.isArray(raw.dimensions)) errors.push("dimensions missing");

  const cleaned: DimensionResult[] = [];
  for (const name of DIMENSION_NAMES) {
    const matches = dimensions.filter((item) => item?.name === name);
    if (matches.length !== 1) {
      errors.push(`${name}: expected once, got ${matches.length}`);
      continue;
    }
    const [item] = matches;
    if (!isLevel(item.level)) errors.push(`${name}: level must be 1–4`);
    const evidence = isStringArray(item.evidence) ? item.evidence.map((line) => line.trim()).filter(Boolean) : [];
    if (evidence.length === 0) errors.push(`${name}: needs evidence`);
    if (typeof item.comment !== "string") errors.push(`${name}: comment missing`);
    cleaned.push({ name, level: Number(item.level), evidence, comment: typeof item.comment === "string" ? item.comment.trim() : "" });
  }
  if (dimensions.length !== DIMENSION_NAMES.length) errors.push(`expected ${DIMENSION_NAMES.length} dimensions`);
  if (typeof raw.feedback_to_student !== "string" || !raw.feedback_to_student.trim()) errors.push("feedback_to_student missing");
  if (!CONFIDENCE_VALUES.includes(raw.confidence as Confidence)) errors.push("confidence must be 高, 中 or 低");
  if (raw.flags !== undefined && !isStringArray(raw.flags)) errors.push("flags must be strings");

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    result: {
      dimensions: cleaned,
      feedback_to_student: (raw.feedback_to_student as string).trim(),
      confidence: raw.confidence as Confidence,
      flags: isStringArray(raw.flags) ? raw.flags : [],
    },
  };
}

/**
 * Almost no conversation: at most one student message, or under 20 characters in all.
 * The rubric grades thinking; without any talk a correct program alone does not show it, so every
 * dimension but reflection (already 1 when the student skipped it) is capped.
 * Answers to the learning-reflection questions (stage 5, asked by the platform after every hidden
 * test passes) do not count: they come after the problem is solved, so they don't show how it was solved.
 */
export const LOW_ENGAGEMENT_MAX_TURNS = 1;
export const LOW_ENGAGEMENT_MIN_CHARS = 20;
/** Almost no conversation: every dimension gets the base level, so the rubric total is the base score (2026-12-15 使用者要求). */
export const LOW_ENGAGEMENT_DIMENSIONS: DimensionName[] = [...DIMENSION_NAMES];
export const LOW_ENGAGEMENT_MAX_LEVEL = 1;

/** The stage of the learning-reflection questions; see `lib/ai/stages.ts`. */
export const REFLECTION_STAGE = 5;

export function isLowEngagement(messages: { role: string; content: string; stage?: number }[]): boolean {
  const student = messages.filter((message) => message.role === "STUDENT" && (message.stage ?? 0) < REFLECTION_STAGE);
  const chars = student.reduce((sum, message) => sum + message.content.trim().length, 0);
  return student.length <= LOW_ENGAGEMENT_MAX_TURNS || chars < LOW_ENGAGEMENT_MIN_CHARS;
}

export function applyLowEngagementRule(result: GradeResult): GradeResult {
  return {
    ...result,
    dimensions: result.dimensions.map((dimension) =>
      LOW_ENGAGEMENT_DIMENSIONS.includes(dimension.name) && dimension.level > LOW_ENGAGEMENT_MAX_LEVEL
        ? { ...dimension, level: LOW_ENGAGEMENT_MAX_LEVEL, comment: `${dimension.comment}（解題過程中幾乎沒有和 AI 助理對話，依規則只給基本分 ${LOW_ENGAGEMENT_MAX_LEVEL} 級。）`.trim() }
        : dimension,
    ),
  };
}

/** Incomplete attempts (tests not all passed) score 1 on reflection; the rest is graded as usual. */
/** The dimensions a self-study review problem counts toward. */
export const REVIEW_DIMENSIONS: DimensionName[] = ["語法理解", "學習反饋"];
/** Highest level for those dimensions when a review problem was not completed. */
export const UNFINISHED_REVIEW_MAX_LEVEL = 2;

/** Self-study: a review problem the student did not complete caps 語法理解 and 學習反饋 at 2. */
export function applyReviewRule(result: GradeResult): GradeResult {
  return {
    ...result,
    dimensions: result.dimensions.map((dimension) =>
      REVIEW_DIMENSIONS.includes(dimension.name) && dimension.level > UNFINISHED_REVIEW_MAX_LEVEL
        ? { ...dimension, level: UNFINISHED_REVIEW_MAX_LEVEL, comment: `${dimension.comment}（自學複習題沒有完成，依規則最多 ${UNFINISHED_REVIEW_MAX_LEVEL} 級。）`.trim() }
        : dimension,
    ),
  };
}

export function applyIncompleteRule(result: GradeResult): GradeResult {
  return {
    ...result,
    dimensions: result.dimensions.map((dimension) =>
      dimension.name === REFLECTION_DIMENSION && dimension.level !== 1
        ? { ...dimension, level: 1, comment: `${dimension.comment}（未通過全部測資即結束作答，依規則記 1。）`.trim() }
        : dimension,
    ),
  };
}

export function toStoredGrade(result: GradeResult, exam?: ExamScoreInput): StoredGrade {
  const rubricTotal = computeTotal(result.dimensions);
  if (!exam) return { ...result, total: rubricTotal };
  const { total, ...score } = computeExamScore(rubricTotal, exam);
  return { ...result, total, exam: score };
}
