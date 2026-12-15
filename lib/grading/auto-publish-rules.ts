/**
 * "Apply the AI grade directly" (Assignment.autoPublish): an AI grade with nothing unusual is
 * published right away; anything a teacher should look at stays AI_GRADED for review.
 */
export const AUTO_PUBLISH_DEFAULTS = { high: 90, low: 50 } as const;

/**
 * The grader starts every flag with one of these tags (the platform appends the format to the grader
 * prompt). Only the kinds in HOLDING_FLAG_KINDS keep a grade for the teacher; 助理回應問題 and 其他 are shown on the
 * review page but does not stop publishing. A flag without a known tag (older grades) holds, to be safe.
 */
export const FLAG_KINDS = ["等級待確認", "助理回應問題", "疑似抄襲", "其他"] as const;
export type FlagKind = (typeof FLAG_KINDS)[number];
export const HOLDING_FLAG_KINDS: readonly FlagKind[] = ["等級待確認", "疑似抄襲"];

export function flagKind(flag: string): FlagKind | null {
  const match = /^\s*[【\[]([^】\]]+)[】\]]/.exec(flag);
  const tag = match?.[1].trim();
  return FLAG_KINDS.find((kind) => kind === tag) ?? null;
}

/** The flags that keep a grade for the teacher. */
export function holdingFlags(flags: string[]): string[] {
  return flags.filter((flag) => {
    const kind = flagKind(flag);
    return kind === null || HOLDING_FLAG_KINDS.includes(kind);
  });
}

/** What the rules look at, gathered from the grade and the attempt. */
export interface AutoPublishFacts {
  total: number;
  confidence: string;
  flags: string[];
  /** Likely-pasted edits (EditEvent.flagged), editor or chat box. */
  pastedCount: number;
  /** Leaving the screen, likely paste and integrity checks (LEAVE_KINDS), plus locks. */
  violationCount: number;
  lowEngagement: boolean;
  /** Finished without passing every hidden test (submitted as incomplete). */
  incomplete: boolean;
  /** A self-study review problem the student did not finish. */
  unfinishedReview: boolean;
  /** The teacher asked for this grade (a regrade note): it is already in the teacher's hands. */
  teacherNote: boolean;
}

export interface AutoPublishSettings {
  high: number;
  low: number;
}

/** Why the grade stays with the teacher; empty: publish it. Teacher-facing wording. */
export function autoPublishHolds(facts: AutoPublishFacts, settings: AutoPublishSettings): string[] {
  const holds: string[] = [];
  if (facts.teacherNote) holds.push("老師要求重改");
  if (facts.total >= settings.high) holds.push(`總分 ${facts.total}，達 ${settings.high} 分以上`);
  if (facts.total <= settings.low) holds.push(`總分 ${facts.total}，在 ${settings.low} 分以下`);
  if (facts.confidence === "低") holds.push("AI 評分信心低");
  const flags = holdingFlags(facts.flags);
  if (flags.length > 0) holds.push(`AI 提醒：${flags.join("；")}`);
  if (facts.pastedCount > 0) holds.push(`疑似貼上 ${facts.pastedCount} 次`);
  if (facts.violationCount > 0) holds.push(`離開畫面或防弊紀錄 ${facts.violationCount} 次`);
  if (facts.lowEngagement) holds.push("解題過程幾乎沒有和 AI 助理對話");
  if (facts.incomplete) holds.push("沒有通過全部隱藏測資");
  if (facts.unfinishedReview) holds.push("自學複習題沒有完成");
  return holds;
}

/**
 * A one-off publishing rule a teacher chose for a rules regrade (scripts/regrade-unpublished.ts), in place of
 * each assignment's own setting: publish every grade at or below `max`, except, when asked, signs of cheating or
 * an unsure AI, and exams.
 */
export interface PublishOverride {
  max: number;
  holdIntegrity: boolean;
  holdExams: boolean;
}

export function overridePublishHolds(facts: AutoPublishFacts & { exam: boolean }, policy: PublishOverride): string[] {
  const holds: string[] = [];
  if (facts.teacherNote) holds.push("老師要求重改");
  if (facts.total > policy.max) holds.push(`總分 ${facts.total}，超過 ${policy.max} 分`);
  if (policy.holdExams && facts.exam) holds.push("考試留給老師審核");
  if (policy.holdIntegrity) {
    if (facts.confidence === "低") holds.push("AI 評分信心低");
    const cheating = facts.flags.filter((flag) => flagKind(flag) === "疑似抄襲");
    if (cheating.length > 0) holds.push(`AI 提醒：${cheating.join("；")}`);
    if (facts.pastedCount > 0) holds.push(`疑似貼上 ${facts.pastedCount} 次`);
    if (facts.violationCount > 0) holds.push(`離開畫面或防弊紀錄 ${facts.violationCount} 次`);
  }
  return holds;
}

/** The reasons stored on an "auto_publish_held" audit entry. */
export function heldReasons(detail: unknown): string[] {
  if (typeof detail !== "object" || detail === null) return [];
  const reasons = (detail as { reasons?: unknown }).reasons;
  return Array.isArray(reasons) ? reasons.filter((item): item is string => typeof item === "string") : [];
}
