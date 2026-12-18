import type { Page } from "@playwright/test";
import { resetStudentAttempts, withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake answers in English when the prompt carries the English mode block.
const SHOTS = process.env.E2E_SCREENSHOTS;
test.describe.configure({ mode: "serial" });

const setLanguage = (language: "ZH" | "EN") =>
  withDb((db) => db.query(`UPDATE "User" SET "chatLanguage" = $2 WHERE id = $1`, [E2E_STUDENT.id, language]));

test.beforeEach(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await setLanguage("ZH");
});
test.afterAll(() => setLanguage("ZH"));

const switchTo = (page: Page, label: "中文" | "EN") => page.getByTestId("chat-language").getByRole("button", { name: label });

test("a student switches the assistant to English once, and every chat box after that opens in English", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await expect(page.getByRole("log", { name: "對話紀錄" }).getByText("我不會直接給你答案")).toBeVisible();
  await expect(switchTo(page, "中文")).toHaveAttribute("aria-pressed", "true");

  const saved = page.waitForResponse((response) => response.url().endsWith("/api/me/chat-language") && response.ok());
  await switchTo(page, "EN").click();
  await saved;
  await expect(switchTo(page, "EN")).toHaveAttribute("aria-pressed", "true");
  const log = page.getByRole("log", { name: "Conversation" });
  await expect(log.getByText("I won't give you the answer")).toBeVisible();
  await expect(page.getByTestId("stage-label")).toHaveText("Stage 1 / 5");

  const input = page.getByRole("textbox", { name: "Message to the AI assistant" });
  await input.fill("I think the input is one number n");
  await input.press("Enter");
  await expect(page.getByTestId("chat-assistant").last()).toContainText("what is the input of this problem", { timeout: 15_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-english-light.png` });

  // Kept on the account: a reload and a new attempt both open in English without switching again.
  await page.reload();
  await expect(switchTo(page, "EN")).toHaveAttribute("aria-pressed", "true");
  await resetStudentAttempts(E2E_STUDENT.id);
  await page.reload();
  await expect(page.getByRole("log", { name: "Conversation" }).getByText("I won't give you the answer")).toBeVisible();
  await expect(page.getByTestId("chat-student")).toHaveCount(0);

  if (SHOTS) {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.getByRole("button", { name: "I don't know which syntax to use" }).click();
    await expect(page.getByTestId("chat-assistant")).toHaveCount(2, { timeout: 15_000 });
    await page.screenshot({ path: `${SHOTS}/chat-english-dark.png` });
    await page.emulateMedia({ colorScheme: "light" });
  }

  // Back to Chinese.
  await switchTo(page, "中文").click();
  await expect(page.getByRole("log", { name: "對話紀錄" }).getByText("我不會直接給你答案")).toBeVisible();
  await expect(page.getByTestId("stage-label")).toHaveText(/^階段 \d \/ 5$/);
});

test("a switch made right before sending already applies to that reply", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await switchTo(page, "EN").click();
  const input = page.getByRole("textbox", { name: "Message to the AI assistant" });
  await input.fill("hello");
  await input.press("Enter");
  await expect(page.getByTestId("chat-assistant").last()).toContainText("Good start!", { timeout: 15_000 });
});

test("English mode works on a phone", async ({ browser, baseURL }) => {
  await setLanguage("EN");
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await phone.newPage();
  await signIn(page, baseURL ?? "http://localhost:3100");
  await page.goto(STUDENT_PROBLEM_URL);
  await page.getByRole("tab", { name: "AI 助理" }).click();
  await expect(switchTo(page, "EN")).toHaveAttribute("aria-pressed", "true");
  const input = page.getByRole("textbox", { name: "Message to the AI assistant" });
  await input.fill("What does the problem ask?");
  await input.press("Enter");
  await expect(page.getByTestId("chat-assistant").last()).toContainText("Good start!", { timeout: 15_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-english-mobile.png` });
  await phone.close();
});
