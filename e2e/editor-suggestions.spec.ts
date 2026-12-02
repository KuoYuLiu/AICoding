import { assignSumToN, withDb } from "./db";
import { editorText, expect, focusEditor, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-hints-student", email: "e2e-hints-student@example.test", name: "提示同學" };
const COURSE = "e2e-hints-course";
const URL = `/courses/${COURSE}/problems/sum-to-n`;

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '提示測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await db.query(`INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-hints-roster', $1, 'HNT001', $2, $3, now(), now())`, [COURSE, STUDENT.name, STUDENT.id]);
    await assignSumToN(db, COURSE, { title: "提示作業" });
  });
});

test.afterAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
  });
});

test("the editor suggests names that Tab accepts, unless the assignment turns suggestions off", async ({ page, baseURL }) => {
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);
  await page.goto(URL);
  const widget = page.locator(".monaco-editor .suggest-widget");

  // Typing part of a name lists it with a short explanation; Tab puts it in.
  await focusEditor(page);
  await page.keyboard.type("total = 0\npri");
  await expect(widget.getByText("print", { exact: true })).toBeVisible();
  await expect(widget).toContainText("印出內容");
  await page.keyboard.press("Tab");
  await expect.poll(() => editorText(page)).toContain("print");

  // The student's own names are offered too; Enter still starts a new line.
  await page.keyboard.type("(tot");
  await expect(widget.getByText("total", { exact: true })).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.type(")");
  await expect.poll(() => editorText(page)).toContain("print(total)");
  await page.keyboard.press("Enter");
  await page.keyboard.type("ran");
  await expect(widget.getByText("range", { exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await page.keyboard.type("# next");
  await expect.poll(() => editorText(page)).toMatch(/print\(total\)\nran\n# next/);

  // Accepting suggestions is ordinary typing, not a flagged sudden insertion.
  await page.waitForTimeout(2_500);
  const flagged = await withDb(async (db) => (await db.query(`SELECT count(*)::int AS n FROM "EditEvent" e JOIN "Attempt" a ON a.id = e."attemptId" WHERE a."courseId" = $1 AND e.flagged`, [COURSE])).rows[0].n);
  expect(flagged).toBe(0);

  // With suggestions off for the assignment, nothing pops up.
  await withDb((db) => db.query(`UPDATE "Assignment" SET "codeHints" = false WHERE "courseId" = $1`, [COURSE]));
  await page.reload();
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type("\npri");
  await page.waitForTimeout(800);
  await expect(widget.getByText("print", { exact: true })).toHaveCount(0);
});
