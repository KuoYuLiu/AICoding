import type { Page } from "@playwright/test";
import { resetStudentAttempts, withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake answers in English／Vietnamese when the prompt carries that language's block.
const SHOTS = process.env.E2E_SCREENSHOTS;
test.describe.configure({ mode: "serial" });

const setLanguage = (language: "ZH" | "EN" | "VI") =>
  withDb((db) => db.query(`UPDATE "User" SET "chatLanguage" = $2 WHERE id = $1`, [E2E_STUDENT.id, language]));

test.beforeEach(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await setLanguage("ZH");
});
test.afterAll(() => setLanguage("ZH"));

const menu = (page: Page) => page.getByTestId("chat-language");
const switchTo = (page: Page, language: "zh" | "en" | "vi") => menu(page).selectOption(language);

test("a student switches the assistant to English once, and every chat box after that opens in English", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await expect(page.getByRole("log", { name: "對話紀錄" }).getByText("我不會直接給你答案")).toBeVisible();
  await expect(menu(page)).toHaveValue("zh");

  const saved = page.waitForResponse((response) => response.url().endsWith("/api/me/chat-language") && response.ok());
  await switchTo(page, "en");
  await saved;
  await expect(menu(page)).toHaveValue("en");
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
  await expect(menu(page)).toHaveValue("en");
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
  await switchTo(page, "zh");
  await expect(page.getByRole("log", { name: "對話紀錄" }).getByText("我不會直接給你答案")).toBeVisible();
  await expect(page.getByTestId("stage-label")).toHaveText(/^階段 \d \/ 5$/);
});

test("a switch made right before sending already applies to that reply", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await switchTo(page, "en");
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
  await expect(menu(page)).toHaveValue("en");
  const input = page.getByRole("textbox", { name: "Message to the AI assistant" });
  await input.fill("What does the problem ask?");
  await input.press("Enter");
  await expect(page.getByTestId("chat-assistant").last()).toContainText("Good start!", { timeout: 15_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-english-mobile.png` });
  await phone.close();
});

test("a student picks Vietnamese, and the chat box and the assistant's replies are in Vietnamese", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/me/chat-language") && response.ok());
  await switchTo(page, "vi");
  await saved;
  const log = page.getByRole("log", { name: "Cuộc trò chuyện" });
  await expect(log.getByText("Mình sẽ không đưa đáp án")).toBeVisible();
  await expect(page.getByTestId("stage-label")).toHaveText("Giai đoạn 1 / 5");
  await expect(page.getByText("Hiểu đề bài", { exact: true })).toBeVisible();

  const input = page.getByRole("textbox", { name: "Tin nhắn gửi trợ lý AI" });
  await input.fill("Mình nghĩ đầu vào là một số n");
  await input.press("Enter");
  await expect(page.getByTestId("chat-assistant").last()).toContainText("đầu vào của bài này là gì", { timeout: 15_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-vietnamese-light.png` });

  // Kept on the account.
  await page.reload();
  await expect(menu(page)).toHaveValue("vi");
  if (SHOTS) {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.screenshot({ path: `${SHOTS}/chat-vietnamese-dark.png` });
    await page.emulateMedia({ colorScheme: "light" });
  }
});

test("Vietnamese mode works on a phone", async ({ browser, baseURL }) => {
  await setLanguage("VI");
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await phone.newPage();
  await signIn(page, baseURL ?? "http://localhost:3100");
  await page.goto(STUDENT_PROBLEM_URL);
  await page.getByRole("tab", { name: "AI 助理" }).click();
  await expect(menu(page)).toHaveValue("vi");
  await page.getByRole("button", { name: "Chương trình của mình bị lỗi" }).click();
  await expect(page.getByTestId("chat-assistant").last()).toContainText("thông báo lỗi", { timeout: 15_000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/chat-vietnamese-mobile.png` });
  await phone.close();
});
