import type { Client } from "pg";
import { withDb } from "./db";
import { expect, test } from "./fixtures";
import { E2E_COURSE } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENTS = [
  { id: "e2e-learn-1", number: "L001", name: "王小明" },
  { id: "e2e-learn-2", number: "L002", name: "李小華" },
  { id: "e2e-learn-3", number: "L003", name: "陳小美" },
];

function grade(levels: number[]) {
  const names = ["題目理解", "找尋解答語法", "組合解題邏輯", "語法理解", "學習反饋"];
  const weights = [20, 20, 25, 20, 15];
  const total = Math.round(levels.reduce((sum, level, index) => sum + (level / 4) * weights[index], 0) * 10) / 10;
  return {
    total,
    json: JSON.stringify({ dimensions: names.map((name, index) => ({ name, level: levels[index], evidence: [], comment: "" })), feedback_to_student: "", confidence: "中", flags: [], total }),
  };
}

async function seed(db: Client) {
  const problemId = (await db.query(`SELECT id FROM "Problem" WHERE slug = 'sum-to-n'`)).rows[0].id as string;
  for (const [index, student] of STUDENTS.entries()) {
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name`,
      [student.id, `${student.id}@example.test`, student.name],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "userId" = $1`, [student.id]);
    await db.query(`DELETE FROM "RosterEntry" WHERE "userId" = $1`, [student.id]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())`,
      [`${student.id}-roster`, E2E_COURSE.id, student.number, student.name, student.id],
    );
    const attemptId = `${student.id}-attempt`;
    const status = index === 2 ? "INCOMPLETE" : "COMPLETED";
    await db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, "startedAt", "finishedAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now() - interval '2 days', now() - interval '2 days' + interval '40 minutes', now())`,
      [attemptId, student.id, problemId, E2E_COURSE.id, status],
    );
    await db.query(
      `INSERT INTO "RunRecord" (id, "attemptId", kind, code, "passedCount", "totalCount", "resultJson") VALUES ($1, $2, 'submit', '', $3, 6, '[]')`,
      [`${attemptId}-run`, attemptId, index === 2 ? 2 : 6],
    );
    for (let turn = 0; turn < 4 + index; turn += 1) {
      await db.query(`INSERT INTO "ChatMessage" (id, "attemptId", role, content, stage) VALUES ($1, $2, 'STUDENT', '…', 1)`, [`${attemptId}-m${turn}`, attemptId]);
    }
    const notes: [string, string, string][] =
      index === 0
        ? [["for-range", "UNDERSTOOD", "能說明 range(1, n + 1) 會跑到 n"]]
        : index === 1
          ? [
              ["accumulator", "STRUGGLING", "忘了在迴圈前先設 total = 0"],
              ["accumulator", "UNDERSTOOD", "能說出每一輪 total 的變化"],
              ["type-conversion", "STRUGGLING", "以為 input() 讀到的就是整數"],
            ]
          : [
              ["for-range", "STRUGGLING", "以為 range(1, n) 會包含 n"],
              ["type-conversion", "STRUGGLING", "把字串和整數直接相加"],
            ];
    for (const [order, [conceptId, signal, evidence]] of notes.entries()) {
      await db.query(
        `INSERT INTO "ConceptObservation" (id, "attemptId", "conceptId", signal, evidence, "createdAt") VALUES ($1, $2, $3, $4, $5, now() - interval '2 days' + $6 * interval '1 minute')`,
        [`${attemptId}-o${order}`, attemptId, conceptId, signal, evidence, order + 1],
      );
    }
    const { total, json } = grade(index === 0 ? [4, 4, 3, 4, 3] : index === 1 ? [3, 3, 3, 2, 3] : [2, 2, 1, 1, 1]);
    await db.query(`INSERT INTO "Grade" (id, "attemptId", version, status, "resultJson", total, "updatedAt") VALUES ($1, $2, 1, 'AI_GRADED', $3, $4, now())`, [`${attemptId}-g`, attemptId, json, total]);
  }
}

test.beforeAll(() => withDb(seed));
test.afterAll(() =>
  withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "userId" = ANY($1)`, [STUDENTS.map((student) => student.id)]);
    await db.query(`DELETE FROM "RosterEntry" WHERE "userId" = ANY($1)`, [STUDENTS.map((student) => student.id)]);
  }),
);

test("the teacher sees the course's learning map and a student's report", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await teacher.getByRole("link", { name: "學習地圖與報表" }).click();
  await expect(teacher.getByRole("heading", { level: 1, name: "學習地圖" })).toBeVisible();

  const map = teacher.getByTestId("concept-map");
  await expect(map.getByTestId("map-node-accumulator")).toHaveAttribute("data-level", /NEEDS_WORK|DEVELOPING|MASTERED/);
  await expect(map.getByTestId("map-node-dicts")).toHaveAttribute("data-level", "NOT_COVERED");
  await expect(map.getByTestId("map-node-type-conversion")).toContainText("平均 50% · 1 人需加強");
  await expect(teacher.getByTestId("coverage")).toContainText("累加與計數");
  const rows = teacher.getByTestId("heatmap-row");
  await expect(rows.filter({ hasText: "王小明" })).toContainText("掌握");
  await expect(rows.filter({ hasText: "陳小美" })).toContainText("加強");
  await teacher.screenshot({ path: "test-results/learning-map.png", fullPage: true });

  await rows.filter({ hasText: "陳小美" }).getByRole("link").click();
  await expect(teacher.getByRole("heading", { level: 1 })).toHaveText("L003 陳小美 的學習報表");
  await expect(teacher.getByTestId("report-tiles")).toContainText("需要加強");
  await expect(teacher.getByTestId("report-suggestions")).toContainText("型別與轉型");
  await expect(teacher.getByTestId("report-concepts")).toContainText("以為 range(1, n) 會包含 n");
  await expect(teacher.getByTestId("report-dimensions")).toContainText("1 待加強");
  await expect(teacher.getByTestId("timeline-item")).toContainText("最後一次隱藏測資 2/6");
  await expect(teacher.getByTestId("timeline-item")).toContainText("for 迴圈與 range· 卡住");
  await teacher.screenshot({ path: "test-results/learning-report.png", fullPage: true });

  await teacher.emulateMedia({ colorScheme: "dark" });
  await teacher.screenshot({ path: "test-results/learning-report-dark.png", fullPage: true });
});

test("students cannot open the learning map or a report", async ({ signedIn: student }) => {
  await student.goto(`/teacher/courses/${E2E_COURSE.id}/learning`);
  await expect(student).toHaveURL(/\/$/);
  await student.goto(`/teacher/courses/${E2E_COURSE.id}/students/${STUDENTS[0].id}-roster`);
  await expect(student).toHaveURL(/\/$/);
});
