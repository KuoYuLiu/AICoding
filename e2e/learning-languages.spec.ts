import type { Client } from "pg";
import { withDb } from "./db";
import { expect, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

/** One course per language, each with a sum-to-n problem tagged by that language's catalog. */
const COURSES = [
  { languageId: "c-gcc", label: "C", input: "讀取輸入 scanf", only: "pointers", onlyName: "指標與位址" },
  { languageId: "cpp-gpp", label: "C++", input: "讀取輸入 cin", only: "maps", onlyName: "map 與 set" },
  { languageId: "java", label: "Java", input: "讀取輸入 Scanner", only: "collections", onlyName: "ArrayList 與 HashMap" },
  { languageId: "csharp", label: "C#", input: "讀取輸入 Console.ReadLine", only: "collections", onlyName: "List 與 Dictionary" },
].map((course) => ({ ...course, id: `e2e-lang-${course.languageId}`, problem: `e2e-lang-${course.languageId}-sum` }));
const SUM_CONCEPTS = ["print", "variables", "input", "arithmetic", "comparison-logic", "for-loop", "accumulator"];
const STUDENT = { id: "e2e-lang-student", name: "林小安", number: "J001" };

async function cleanup(db: Client) {
  await db.query(`DELETE FROM "Attempt" WHERE "userId" = $1`, [STUDENT.id]);
  await db.query(`DELETE FROM "Course" WHERE id = ANY($1)`, [COURSES.map((course) => course.id)]);
  await db.query(`DELETE FROM "Problem" WHERE slug = ANY($1)`, [COURSES.map((course) => course.problem)]);
}

test.beforeAll(() =>
  withDb(async (db) => {
    await cleanup(db);
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [
      STUDENT.id,
      `${STUDENT.id}@example.test`,
      STUDENT.name,
    ]);
    for (const course of COURSES) {
      await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, $3, $4, now())`, [course.id, `${course.label} 程式設計`, course.languageId, E2E_TEACHER.id]);
      const problemId = `${course.problem}-id`;
      await db.query(
        `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, "updatedAt") VALUES ($1, $2, '1 加到 n', '計算 1 + 2 + … + n。', $3, '', $4, now())`,
        [problemId, course.problem, course.languageId, SUM_CONCEPTS],
      );
      await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "updatedAt") VALUES ($1, $2, '第一週作業', now())`, [`${course.id}-hw1`, course.id]);
      await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", "assignmentId") VALUES ($1, $2, $3)`, [course.id, problemId, `${course.id}-hw1`]);
      await db.query(
        `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())`,
        [`${course.id}-roster`, course.id, STUDENT.number, STUDENT.name, STUDENT.id],
      );
      const attemptId = `${course.id}-attempt`;
      await db.query(
        `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, "startedAt", "finishedAt", "updatedAt") VALUES ($1, $2, $3, $4, 'COMPLETED', now() - interval '1 day', now() - interval '1 day' + interval '30 minutes', now())`,
        [attemptId, STUDENT.id, problemId, course.id],
      );
      const notes: [string, string, string][] = [
        ["input", "STRUGGLING", "不確定讀進來的值存到哪個變數"],
        ["accumulator", "UNDERSTOOD", "能說明每一輪總和怎麼變"],
      ];
      for (const [order, [conceptId, signal, evidence]] of notes.entries()) {
        await db.query(`INSERT INTO "ConceptObservation" (id, "attemptId", "conceptId", signal, evidence) VALUES ($1, $2, $3, $4, $5)`, [
          `${attemptId}-o${order}`,
          attemptId,
          conceptId,
          signal,
          evidence,
        ]);
      }
    }
  }),
);
test.afterAll(() => withDb(cleanup));

for (const course of COURSES) {
  test(`a ${course.label} course has its own learning map`, async ({ teacher }) => {
    await teacher.goto(`/teacher/courses/${course.id}/learning`);
    await expect(teacher.getByRole("heading", { level: 1, name: "學習地圖" })).toBeVisible();
    const map = teacher.getByTestId("concept-map");
    await expect(map.getByTestId("map-node-input")).toContainText(course.input);
    await expect(map.getByTestId(`map-node-${course.only}`)).toContainText(course.onlyName);
    await expect(map.getByTestId(`map-node-${course.only}`)).toHaveAttribute("data-level", "NOT_COVERED");
    await expect(map.getByTestId("map-node-accumulator")).toHaveAttribute("data-level", /DEVELOPING|MASTERED/);
    // No Python concepts in another language's map.
    await expect(map.getByTestId("map-node-for-range")).toHaveCount(0);
    await expect(teacher.getByTestId("coverage")).toContainText("累加與計數");
    await teacher.screenshot({ path: `test-results/learning-map-${course.languageId}.png`, fullPage: true });

    await teacher.getByTestId("heatmap-row").filter({ hasText: STUDENT.name }).getByRole("link").click();
    await expect(teacher.getByTestId("report-concepts")).toContainText("不確定讀進來的值存到哪個變數");
    await expect(teacher.getByTestId("report-concepts")).toContainText(course.input);
    if (course.languageId === "java") {
      await teacher.screenshot({ path: "test-results/learning-report-java.png", fullPage: true });
      await teacher.emulateMedia({ colorScheme: "dark" });
      await teacher.goto(`/teacher/courses/${course.id}/learning`);
      await teacher.screenshot({ path: "test-results/learning-map-java-dark.png", fullPage: true });
    }
  });
}
