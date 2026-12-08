/**
 * Re-grades finished attempts with the current grader prompt and compares the result with the
 * AI grade already stored (and the teacher's final grade where a teacher edited it).
 * Read-only: it never writes to the database. It calls the real grader model directly (full price).
 *
 *   npx tsx scripts/grader-compare.ts [--limit 30] [--course <courseId>] > grader-compare.md
 *
 * Needs DATABASE_URL and ANTHROPIC_API_KEY (read from .env.local). The report holds no student
 * names, IDs or emails: attempts are shown by a short id only.
 */
import { config } from "dotenv";
import { buildGraderPrompt, ClaudeGraderModel, loadGradingRecord, runGrader } from "@/lib/ai/grader";
import { getDb } from "@/lib/db";
import { applyIncompleteRule, applyReviewRule, computeTotal, DIMENSION_NAMES, type StoredGrade } from "@/lib/grading/rubric";
import { aiLevelsOf } from "@/lib/grading/usage";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 ? process.argv[index + 1] : undefined;
}
const limit = Number(arg("limit") ?? 30);
const courseId = arg("course");

/** Little engagement: the case the teacher asked to leave out of the comparison. */
function engagementOf(messages: { role: string; content: string }[]) {
  const student = messages.filter((message) => message.role === "STUDENT");
  const chars = student.reduce((sum, message) => sum + message.content.trim().length, 0);
  return { turns: student.length, chars, low: student.length <= 1 || chars < 20 };
}

interface Row {
  id: string;
  turns: number;
  chars: number;
  low: boolean;
  incomplete: boolean;
  submit: string;
  oldLevels: Record<string, number>;
  oldTotal: number;
  teacherLevels: Record<string, number> | null;
  teacherTotal: number | null;
  newLevels: Record<string, number>;
  newTotal: number;
  newConfidence: string;
  newFeedback: string;
}

async function main() {
  const db = getDb();
  const grades = await db.grade.findMany({
    where: {
      status: { in: ["AI_GRADED", "TEACHER_CONFIRMED", "PUBLISHED"] },
      attempt: { courseId: courseId ? courseId : { not: null }, reviewOfId: null, status: { in: ["COMPLETED", "INCOMPLETE"] } },
    },
    orderBy: [{ attemptId: "asc" }, { version: "desc" }],
    select: { id: true, attemptId: true, version: true, resultJson: true, auditLogs: { orderBy: { createdAt: "asc" }, select: { action: true, detailJson: true } } },
  });
  // Latest grade version per attempt, newest attempts first.
  const latest = [...new Map(grades.map((grade) => [grade.attemptId, grade])).values()].reverse().slice(0, limit);
  const model = new ClaudeGraderModel();
  const rows: Row[] = [];

  for (const grade of latest) {
    const result = grade.resultJson as unknown as StoredGrade | null;
    if (!result?.dimensions) continue;
    const record = await loadGradingRecord(grade.attemptId);
    const ai = aiLevelsOf(result, grade.auditLogs);
    const edited = grade.auditLogs.some((entry) => entry.action === "edited");
    const outcome = await runGrader(model, buildGraderPrompt(record));
    if (!outcome.ok) {
      console.error(`${grade.attemptId.slice(-6)}: grader failed ${outcome.errors.join("; ")}`);
      continue;
    }
    const unfinishedReview = (record.reviews ?? []).some((review) => !review.completed);
    const ruled = unfinishedReview ? applyReviewRule(outcome.result) : outcome.result;
    const fresh = record.incomplete ? applyIncompleteRule(ruled) : ruled;
    const engagement = engagementOf(record.messages);
    const submit = record.latestSubmit ? `${record.latestSubmit.passed}/${record.latestSubmit.total}` : "—";
    rows.push({
      id: grade.attemptId.slice(-6),
      ...engagement,
      incomplete: record.incomplete,
      submit,
      oldLevels: ai.levels,
      // Rubric total (exam test points left out) so homework and exams compare alike.
      oldTotal: computeTotal(DIMENSION_NAMES.map((name) => ({ name, level: ai.levels[name] ?? 0 }))),
      teacherLevels: edited ? Object.fromEntries(result.dimensions.map((item) => [item.name, item.level])) : null,
      teacherTotal: edited ? computeTotal(result.dimensions) : null,
      newLevels: Object.fromEntries(fresh.dimensions.map((item) => [item.name, item.level])),
      newTotal: computeTotal(fresh.dimensions),
      newConfidence: fresh.confidence,
      newFeedback: fresh.feedback_to_student,
    });
    console.error(`graded ${rows.length}/${latest.length}`);
  }

  const mean = (values: number[]) => (values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : "—");
  const fmt = (levels: Record<string, number>) => DIMENSION_NAMES.map((name) => levels[name] ?? "?").join(" ");

  function summary(title: string, list: Row[]) {
    const lines = [`## ${title}（${list.length} 份）`, "", "| | 原 AI | 新 prompt | 老師改過的 |", "| --- | --- | --- | --- |"];
    const teacher = list.filter((row) => row.teacherTotal !== null);
    lines.push(`| 平均總分（尺規 100 分） | ${mean(list.map((row) => row.oldTotal))} | ${mean(list.map((row) => row.newTotal))} | ${mean(teacher.map((row) => row.teacherTotal as number))}（${teacher.length} 份） |`);
    for (const name of DIMENSION_NAMES) {
      lines.push(`| ${name} 平均等級 | ${mean(list.map((row) => row.oldLevels[name] ?? 0))} | ${mean(list.map((row) => row.newLevels[name] ?? 0))} | ${mean(teacher.map((row) => row.teacherLevels?.[name] ?? 0))} |`);
    }
    if (teacher.length) {
      lines.push("", `老師改過的 ${teacher.length} 份：原 AI 與老師平均差 ${mean(teacher.map((row) => Math.abs(row.oldTotal - (row.teacherTotal as number))))} 分，新 prompt 與老師平均差 ${mean(teacher.map((row) => Math.abs(row.newTotal - (row.teacherTotal as number))))} 分。`);
    }
    return lines.join("\n");
  }

  const engaged = rows.filter((row) => !row.low);
  const out = [
    `# AI 評分前後比較（${new Date().toISOString().slice(0, 16)}，${rows.length} 份）`,
    "",
    "等級順序：題目理解、找尋解答語法、組合解題邏輯、語法理解、學習反饋。總分只算尺規（考試的測資分不計）。",
    "",
    summary("有認真對話的作答", engaged),
    "",
    summary("幾乎沒有對話的作答（對照組，不應調高）", rows.filter((row) => row.low)),
    "",
    "## 每份作答",
    "",
    "| 作答 | 學生發言 | 隱藏測資 | 原 AI 等級 | 原總分 | 新等級 | 新總分 | 老師 | 新信心 |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows.map((row) => `| ${row.id}${row.low ? "（少對話）" : ""} | ${row.turns} 輪 ${row.chars} 字 | ${row.submit}${row.incomplete ? " 未完成" : ""} | ${fmt(row.oldLevels)} | ${row.oldTotal} | ${fmt(row.newLevels)} | ${row.newTotal} | ${row.teacherLevels ? `${fmt(row.teacherLevels)}（${row.teacherTotal}）` : "—"} | ${row.newConfidence} |`),
    "",
    "## 新回饋範例",
    "",
    ...rows.slice(0, 8).map((row) => `- ${row.id}：${row.newFeedback.replace(/\n/g, " ")}`),
  ];
  console.log(out.join("\n"));
  await db.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
