import type { Page } from "@playwright/test";
import { assignSumToN, withDb } from "./db";
import { editorText, expect, focusEditor, signIn, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

test.describe.configure({ mode: "serial" });

const STUDENT = { id: "e2e-terminal-student", email: "e2e-terminal-student@example.test", name: "終端機同學" };
const COURSE = "e2e-terminal-course";
const PATH = `/courses/${COURSE}/problems/sum-to-n`;
const SHOTS = process.env.E2E_SCREENSHOTS;

const attempts = () =>
  withDb(async (db) => (await db.query(`SELECT id, "leaveCount" FROM "Attempt" WHERE "courseId" = $1`, [COURSE])).rows as { id: string; leaveCount: number }[]);
const flaggedEdits = () =>
  withDb(async (db) => Number((await db.query(`SELECT count(*) FROM "EditEvent" e JOIN "Attempt" a ON a.id = e."attemptId" WHERE a."courseId" = $1 AND e.flagged`, [COURSE])).rows[0].count));

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now()) ON CONFLICT (id) DO NOTHING`, [STUDENT.id, STUDENT.email, STUDENT.name]);
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" = $1`, [STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-terminal-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [STUDENT.id],
    );
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '終端機測試課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE, { title: "期中考", mode: "EXAM" });
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-terminal-roster', $1, 'T001', $2, $3, now(), now())`,
      [COURSE, STUDENT.name, STUDENT.id],
    );
  });
});

test.afterAll(async () => {
  if (process.env.E2E_KEEP) return;
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
  });
});

async function startExam(page: Page, baseURL: string | undefined) {
  await signIn(page, baseURL ?? "http://localhost:3100", STUDENT);
  await page.goto(PATH);
  await page.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
}

test("pressing Enter after { deep in nested code is not a violation", async ({ page, baseURL }) => {
  await startExam(page, baseURL);
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  // Four blocks deep, Enter between {} makes the editor insert 38 characters of line breaks and spaces at once.
  for (let level = 0; level < 4; level++) {
    await page.keyboard.type("if 1:", { delay: 60 });
    await page.keyboard.press("Enter");
  }
  await page.keyboard.type("d = {", { delay: 60 });
  await page.keyboard.press("Enter");
  await page.keyboard.type("1: 2", { delay: 60 });

  await expect(page.getByTestId("save-status")).toHaveAttribute("data-status", "saved", { timeout: 10_000 });
  await expect(page.getByTestId("violation-warning")).toHaveCount(0);
  await expect(page.getByTestId("exam-badge")).toContainText("違規 0 / 3 次");
  expect(await editorText(page)).toContain("1: 2");
  expect((await attempts())[0].leaveCount).toBe(0);
  expect(await flaggedEdits()).toBe(0);
});

test("the terminal runs the program with the student's own input during an exam, without comparing answers", async ({ page, baseURL }) => {
  await startExam(page, baseURL);
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("n = int(input())", { delay: 40 });
  await page.keyboard.press("Enter");
  await page.keyboard.type("print('n =', n)", { delay: 40 });
  await page.keyboard.press("Enter");
  await page.keyboard.type("print(10 // n)", { delay: 40 });

  await page.getByRole("tab", { name: "終端機" }).click();
  const input = page.getByTestId("terminal-input");
  await input.fill("4");
  await page.getByTestId("terminal-run").click();
  await expect(page.getByTestId("terminal-output")).toHaveText("n = 4\n2", { timeout: 30_000 });
  await expect(page.getByTestId("terminal-result")).toContainText("執行結束");
  // Nothing is compared: no pass count on the tab, no expected output.
  await expect(page.getByRole("tab", { name: "終端機" })).toHaveText("終端機");
  await expect(page.getByTestId("terminal-result")).not.toContainText("預期輸出");

  // An error shows the program's output so far, the beginner explanation and the raw message.
  await input.fill("0");
  await input.press("ControlOrMeta+Enter");
  await expect(page.getByTestId("terminal-result")).toContainText("除以零", { timeout: 30_000 });
  await expect(page.getByTestId("terminal-result")).toContainText("（第 3 行）");
  await expect(page.getByTestId("terminal-output")).toHaveText("n = 0");
  await expect(page.getByTestId("terminal-stderr")).toContainText("ZeroDivisionError");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/terminal-exam-error.png` });

  // The input and the last result come back after a reload.
  await page.reload();
  await page.getByRole("dialog", { name: "開始前請先閱讀" }).getByRole("button", { name: "開始考試" }).click();
  await page.getByRole("tab", { name: "終端機" }).click();
  await expect(page.getByTestId("terminal-input")).toHaveValue("0");
  await expect(page.getByTestId("terminal-stderr")).toContainText("ZeroDivisionError");
  expect((await attempts())[0].leaveCount).toBe(0);
});
