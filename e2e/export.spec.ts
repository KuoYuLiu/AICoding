import { readFile } from "node:fs/promises";
import { withDb } from "./db";
import { expect, openCourseTab, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

const STUDENT = { id: "e2e-export-student", email: "e2e-export-student@example.test", name: "匯出同學" };
const COURSE = "e2e-export-course";

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`,
      [STUDENT.id, STUDENT.email, STUDENT.name],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '匯出測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await db.query(`INSERT INTO "CourseProblem" ("courseId", "problemId", mode) SELECT $1, id, 'EXAM' FROM "Problem" WHERE slug = 'sum-to-n'`, [COURSE]);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES
        ('e2e-export-r1', $1, 'EXP001', $2, $3, now(), now()),
        ('e2e-export-r2', $1, 'EXP002', '=沒綁定', NULL, NULL, now())`,
      [COURSE, STUDENT.name, STUDENT.id],
    );
    await db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, code, "finishedAt", "leaveCount")
       SELECT 'e2e-export-attempt', $2, id, $1, 'COMPLETED', 'print(1)', now(), 1 FROM "Problem" WHERE slug = 'sum-to-n'`,
      [COURSE, STUDENT.id],
    );
    await db.query(`INSERT INTO "RunRecord" (id, "attemptId", kind, code, "passedCount", "totalCount", "resultJson") VALUES ('e2e-export-run', 'e2e-export-attempt', 'submit', 'print(1)', 4, 5, '[]')`);
    const result = {
      dimensions: [],
      feedback_to_student: "思路清楚",
      total: 70,
      exam: { testWeight: 30, passed: 4, totalTests: 5, testScore: 24, thinkingScore: 49 },
    };
    await db.query(
      `INSERT INTO "Grade" (id, "attemptId", version, status, "resultJson", total, "updatedAt") VALUES ('e2e-export-grade', 'e2e-export-attempt', 1, 'PUBLISHED', $1, 73, now())`,
      [JSON.stringify(result)],
    );
    await db.query(`INSERT INTO "ChatMessage" (id, "attemptId", role, content, stage) VALUES ('e2e-export-m1', 'e2e-export-attempt', 'STUDENT', '要怎麼讀 n？', 1)`);
  });
});

test.afterAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
  });
});

test("the teacher picks columns and downloads the course's grades as CSV", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "匯出成績");
  const section = teacher.getByRole("region", { name: "匯出成績" });
  await section.getByRole("radio", { name: "只有考試" }).check();
  await expect(section.getByRole("checkbox", { name: "從 1 加到 n" })).toBeChecked();
  await section.getByRole("checkbox", { name: "作答狀態" }).uncheck();
  await section.getByRole("checkbox", { name: "AI 對話全文" }).check();
  await expect(section).toContainText("檔案請妥善保管");

  const [download] = await Promise.all([teacher.waitForEvent("download"), section.getByTestId("export-download").click()]);
  expect(download.suggestedFilename()).toMatch(/^匯出測試課-考試-成績-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = await readFile((await download.path())!, "utf8");
  expect(text.startsWith("﻿")).toBe(true);
  const lines = text.slice(1).trimEnd().split("\r\n");
  expect(lines[0]).toBe("學號,姓名,題目,類型,測資通過,測資總數,測資分,思路分,總分,成績狀態,離開次數,AI 對話全文");
  expect(lines[1]).toBe("EXP001,匯出同學,從 1 加到 n,考試,4,5,24,49,73,已公佈,1,學生：要怎麼讀 n？");
  // A name that looks like a formula is neutralised; a student who never started still has a row.
  expect(lines[2]).toBe("EXP002,'=沒綁定,從 1 加到 n,考試,,,,,,,,");

  // Unchecking every problem disables the download.
  await section.getByRole("checkbox", { name: "從 1 加到 n" }).uncheck();
  await expect(section.getByTestId("export-download")).toHaveCount(0);
  await expect(section).toContainText("請至少勾選一題與一個欄位");
});

test("another teacher's course cannot be exported", async ({ teacher }) => {
  const response = await teacher.request.get(`/api/teacher/courses/not-mine/export`);
  expect(response.status()).toBe(404);
});
