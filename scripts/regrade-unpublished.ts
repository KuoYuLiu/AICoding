/**
 * Re-grades the unpublished grades with the platform's current grading rules and applies each
 * assignment's auto-publish setting (直接套用 AI 評分 and its high/low range), as if the student had
 * just finished. A published grade never changes. Each regrade is a new grade version; the old one
 * stays, with a `rules_regrade` audit entry.
 *
 *   npx tsx scripts/regrade-unpublished.ts                      # list only (read-only)
 *   npx tsx scripts/regrade-unpublished.ts --apply              # regrade (calls the grader model, full price)
 *   options: --course <courseId>  --include-confirmed  --include-edited  --limit <n>
 *   --skip-regraded-since <ISO time>: skip attempts already regraded by this script since then (to finish a
 *     stopped run without regrading them twice); a version left PENDING by the stop is still retried.
 *   --publish-max <n>: instead of each assignment's auto-publish setting, publish every regraded grade at or
 *     below n (exams included); add --hold-integrity to keep 疑似抄襲／疑似貼上／離開畫面／AI 信心低 for the
 *     teacher, and --hold-exams to keep every exam grade.
 *
 * Skipped by default: TEACHER_CONFIRMED grades and versions a teacher edited or asked for with a
 * note (teacher work), PENDING grades waiting in a batch (they get the current rules anyway), locked
 * exams and 0-point grades without an AI result. Needs DATABASE_URL and ANTHROPIC_API_KEY
 * (.env.local). Output holds no student names, IDs or emails: attempts are shown by a short id.
 */
import { config } from "dotenv";
import { getDb } from "@/lib/db";
import { latestPerAttempt, planRegrade, regradeWithCurrentRules, RULES_REGRADE_ACTION, type RegradeCandidate, type SkipReason } from "@/lib/grading/rules-regrade";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 ? process.argv[index + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);
const apply = flag("apply");
const courseId = arg("course");
const limit = Number(arg("limit") ?? Infinity);
const publishMax = arg("publish-max");
const publishOverride = publishMax === undefined ? undefined : { max: Number(publishMax), holdIntegrity: flag("hold-integrity"), holdExams: flag("hold-exams") };
if (publishOverride && !Number.isFinite(publishOverride.max)) throw new Error("--publish-max 要是數字");
const options = { includeConfirmed: flag("include-confirmed"), includeEdited: flag("include-edited") };
const skipSinceArg = arg("skip-regraded-since");
const skipSince = skipSinceArg === undefined ? undefined : new Date(skipSinceArg);
if (skipSince && Number.isNaN(skipSince.getTime())) throw new Error("--skip-regraded-since 要是時間，例如 2026-12-15T15:55:00Z");

const SKIP_LABELS: Record<SkipReason, string> = {
  published: "已公佈",
  queued: "批次評分中",
  locked: "考試鎖定",
  no_result: "沒有 AI 結果（0 分）",
  confirmed: "老師已確認",
  edited: "老師改過或要求重改",
};

async function main() {
  const db = getDb();
  const grades = await db.grade.findMany({
    where: { attempt: { courseId: courseId ? courseId : { not: null }, reviewOfId: null, status: { not: "IN_PROGRESS" } } },
    orderBy: [{ attemptId: "asc" }, { version: "desc" }],
    select: {
      id: true,
      attemptId: true,
      version: true,
      status: true,
      total: true,
      resultJson: true,
      aiBatchId: true,
      auditLogs: { select: { action: true, createdAt: true } },
      attempt: { select: { status: true, courseId: true, problemId: true, course: { select: { name: true } }, problem: { select: { title: true } } } },
    },
  });
  const latest = latestPerAttempt(grades);
  const rows = await db.courseProblem.findMany({
    where: { courseId: { in: [...new Set(latest.map((grade) => grade.attempt.courseId as string))] } },
    select: { courseId: true, problemId: true, assignment: { select: { title: true, mode: true, autoPublish: true, autoPublishHigh: true, autoPublishLow: true } } },
  });
  const assignmentOf = new Map(rows.map((row) => [`${row.courseId}:${row.problemId}`, row.assignment]));

  const skipped = new Map<SkipReason, number>();
  let skippedDone = 0;
  /** This script already made a new version of the attempt since `since` (the old version carries the audit entry). */
  const alreadyRegraded = (attemptId: string, since: Date) =>
    grades.some((other) => other.attemptId === attemptId && other.auditLogs.some((entry) => entry.action === RULES_REGRADE_ACTION && entry.createdAt >= since));
  const todo: { candidate: RegradeCandidate; action: "regrade" | "retry"; label: string; total: number | null }[] = [];
  for (const grade of latest) {
    const candidate: RegradeCandidate = {
      gradeId: grade.id,
      attemptId: grade.attemptId,
      version: grade.version,
      status: grade.status,
      hasResult: Boolean((grade.resultJson as { dimensions?: unknown } | null)?.dimensions),
      queued: Boolean(grade.aiBatchId),
      attemptStatus: grade.attempt.status,
      teacherEdited: grade.auditLogs.some((entry) => entry.action === "edited"),
      teacherRequested: grade.version > 1 && grades.some((other) => other.attemptId === grade.attemptId && other.version === grade.version - 1 && other.auditLogs.some((entry) => entry.action === "regrade_requested")),
    };
    const plan = planRegrade(candidate, options);
    if (plan.action === "skip") {
      skipped.set(plan.reason, (skipped.get(plan.reason) ?? 0) + 1);
      continue;
    }
    if (skipSince && plan.action === "regrade" && alreadyRegraded(grade.attemptId, skipSince)) {
      skippedDone += 1;
      continue;
    }
    const assignment = assignmentOf.get(`${grade.attempt.courseId}:${grade.attempt.problemId}`);
    const auto = assignment?.autoPublish ? `直接套用 ${assignment.autoPublishLow}–${assignment.autoPublishHigh}` : "老師審核";
    const label = `${grade.attempt.course?.name ?? "?"}｜${assignment?.title ?? "?"}${assignment?.mode === "EXAM" ? "（考試）" : ""}｜${grade.attempt.problem.title}｜${auto}`;
    todo.push({ candidate, action: plan.action, label, total: grade.total });
  }

  const byLabel = new Map<string, number>();
  for (const item of todo) byLabel.set(item.label, (byLabel.get(item.label) ?? 0) + 1);
  console.log(`# 用目前評分規則重評未公佈的成績（${apply ? "執行" : "只列出"}，${new Date().toISOString().slice(0, 16)}Z）\n`);
  console.log(`要重評 ${todo.length} 份：`);
  for (const [label, count] of byLabel) console.log(`- ${label}：${count} 份`);
  if (publishOverride)
    console.log(`\n公佈規則（這次重評用，取代各作業設定）：${publishOverride.max} 分以下直接公佈${publishOverride.holdIntegrity ? "，疑似抄襲／貼上／離開畫面／AI 信心低留審" : ""}${publishOverride.holdExams ? "，考試全部留審" : ""}`);
  console.log(`\n略過：${[...skipped].map(([reason, count]) => `${SKIP_LABELS[reason]} ${count}`).join("、") || "無"}${skipSince ? `；${skipSince.toISOString()} 之後已重評過 ${skippedDone}` : ""}`);
  if (!apply) return;

  const selected = todo.slice(0, limit);
  console.log(`\n| 作答 | 課程｜作業｜題目｜公佈方式 | 原總分 | 新總分 | 結果 |\n| --- | --- | --- | --- | --- |`);
  const counts = { published: 0, held: 0, off: 0, failed: 0 };
  for (const [index, item] of selected.entries()) {
    const result = await regradeWithCurrentRules(item.candidate, item.action, undefined, publishOverride);
    const outcome = !result.ok ? "失敗" : result.autoPublish === "published" ? "已自動公佈" : result.autoPublish === "held" ? "留給老師審核（例外）" : "AI 已評，待老師審核";
    if (!result.ok) counts.failed += 1;
    else counts[result.autoPublish === "unknown" ? "off" : result.autoPublish] += 1;
    console.log(`| ${item.candidate.attemptId.slice(-6)} | ${item.label} | ${item.total ?? "—"} | ${result.total ?? "—"} | ${outcome} |`);
    console.error(`regraded ${index + 1}/${selected.length}`);
  }
  console.log(`\n自動公佈 ${counts.published}、因例外留審 ${counts.held}、作業沒開直接套用 ${counts.off}、失敗 ${counts.failed}。`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
