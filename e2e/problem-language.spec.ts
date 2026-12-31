import type { Page } from "@playwright/test";
import { resetStudentAttempts, withDb } from "./db";
import { expect, test } from "./fixtures";
import { E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake translates with fixed sentences and keeps the statement's code and numbers.
const SHOTS = process.env.E2E_SCREENSHOTS;
test.describe.configure({ mode: "serial" });

const reset = () =>
  withDb(async (db) => {
    await db.query(`UPDATE "User" SET "chatLanguage" = 'ZH', "problemLanguage" = NULL WHERE id = $1`, [E2E_STUDENT.id]);
    await db.query(`DELETE FROM "ProblemTranslation" WHERE "problemId" = (SELECT id FROM "Problem" WHERE slug = 'sum-to-n')`);
  });
test.beforeEach(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await reset();
});
test.afterAll(reset);

const menu = (page: Page) => page.getByTestId("problem-language");

test("a student reads the problem in English and Vietnamese, and the choice is kept", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await expect(menu(page)).toHaveValue("zh");
  await expect(page.getByRole("heading", { level: 1, name: "從 1 加到 n" })).toBeVisible();

  const saved = page.waitForResponse((response) => response.url().endsWith("/api/me/problem-language") && response.ok());
  await menu(page).selectOption("en");
  await saved;
  await expect(page.getByRole("heading", { level: 1, name: "Test problem in English" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("This is the English version of the problem.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Examples" })).toBeVisible();
  await expect(page.getByTestId("translation-note")).toContainText("Translated by AI");
  // Only the problem changes: the assistant keeps its own language.
  await expect(page.getByTestId("chat-language")).toHaveValue("zh");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/problem-english.png` });

  // Kept on the account, and the saved version opens without asking again.
  let asked = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/translation")) asked += 1;
  });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Test problem in English" })).toBeVisible();
  expect(asked).toBe(0);

  await menu(page).selectOption("vi");
  await expect(page.getByText("Đây là phiên bản tiếng Việt của đề bài này.")).toBeVisible({ timeout: 15_000 });
  await menu(page).selectOption("zh");
  await expect(page.getByRole("heading", { level: 1, name: "從 1 加到 n" })).toBeVisible();
  await expect(page.getByTestId("translation-note")).toHaveCount(0);
});

test("the problem follows the assistant's language until the student picks one", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await page.getByTestId("chat-language").selectOption("en");
  await expect(menu(page)).toHaveValue("en");
  await expect(page.getByText("This is the English version of the problem.")).toBeVisible({ timeout: 15_000 });
  await menu(page).selectOption("zh");
  await expect(page.getByRole("heading", { level: 1, name: "從 1 加到 n" })).toBeVisible();
  await expect(page.getByTestId("chat-language")).toHaveValue("en");
});

test("when a translation fails the Chinese version stays, with a way to try again", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await page.route("**/translation", (route) => route.fulfill({ status: 503, json: { error: "x" } }));
  await menu(page).selectOption("en");
  await expect(page.getByTestId("translation-note")).toContainText("can't be translated right now");
  await expect(page.getByRole("heading", { level: 1, name: "從 1 加到 n" })).toBeVisible();
  await page.unroute("**/translation");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("This is the English version of the problem.")).toBeVisible({ timeout: 15_000 });
});
