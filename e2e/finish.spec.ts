import type { Page } from "@playwright/test";
import { resetStudentAttempts, withDb } from "./db";
import { expect, focusEditor, test } from "./fixtures";
import { E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake: the grader returns a fixed, valid result.
test.describe.configure({ mode: "serial" });
test.beforeEach(() => resetStudentAttempts(E2E_STUDENT.id));

async function replaceCode(page: Page, code: string) {
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(code);
}

async function latestGrade(): Promise<{ status: string; total: number | null } | null> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ status: string; total: number | null }>(
      `SELECT g.status, g.total FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1 ORDER BY g."createdAt" DESC LIMIT 1`,
      [E2E_STUDENT.id],
    );
    return rows[0] ?? null;
  });
}

test("passing every hidden test opens reflection, and finishing sends the work to AI grading", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await replaceCode(page, "n = int(input())\nprint(n * (n + 1) // 2)");
  await page.getByRole("button", { name: "提交測試" }).click();

  await expect(page.getByTestId("chat-assistant").last()).toContainText("第一個問題", { timeout: 30_000 });
  await expect(page.getByTestId("stage-label")).toHaveText("階段 5 / 5");
  await expect(page.getByTestId("reflection-banner")).toBeVisible();

  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click();
  // None of the three reflection questions answered yet: the dialog says so and offers to go back.
  const dialog = page.getByRole("dialog", { name: "還有 3 個回顧問題沒回答" });
  await expect(dialog).toContainText("學習反饋");
  await dialog.getByRole("button", { name: "回去回答" }).click();
  await expect(dialog).toBeHidden();

  const box = page.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await box.fill("先讀入 n，再用公式算出總和並印出來。");
  await box.press("Enter");
  await expect(page.getByTestId("chat-assistant")).toHaveCount(3, { timeout: 15_000 });
  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click();
  await expect(page.getByRole("dialog", { name: "還有 2 個回顧問題沒回答" })).toBeVisible();
  await page.getByRole("dialog", { name: "還有 2 個回顧問題沒回答" }).getByRole("button", { name: "結束並送交" }).click();

  await expect(page.getByTestId("closed-notice")).toContainText("已完成");
  await expect(page.getByRole("button", { name: "執行" })).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "輸入訊息給 AI 助理" })).toHaveCount(0);

  await expect.poll(async () => (await latestGrade())?.status, { timeout: 15_000 }).toBe("AI_GRADED");
  // The student does not see an unpublished grade.
  await page.reload();
  await expect(page.getByTestId("closed-notice")).toBeVisible();
  await expect(page.getByTestId("grade-card")).toHaveCount(0);
});

test("finishing early warns first and ends as incomplete", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await page.getByRole("button", { name: "結束作答" }).click();
  const dialog = page.getByRole("dialog", { name: "這題還沒做提交測試" });
  await expect(dialog).toContainText("學習反饋");

  await dialog.getByRole("button", { name: "繼續作答" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "執行" })).toBeEnabled();

  await page.getByRole("button", { name: "結束作答" }).click();
  await dialog.getByRole("button", { name: "仍要結束" }).click();
  await expect(page.getByTestId("closed-notice")).toContainText("未完成");

  // Incomplete: reflection is forced to 1; no conversation caps the other four at 2: 85 × 0.5 + 15 × 0.25 = 46.25.
  await expect.poll(async () => (await latestGrade())?.total, { timeout: 15_000 }).toBe(46.3);
});

test("finishing without 提交測試 offers to submit first, and an edit after submitting asks to submit again", async ({ signedIn: page }) => {
  await page.goto(STUDENT_PROBLEM_URL);
  await replaceCode(page, "n = int(input())\nprint(n * (n + 1) // 2)");
  // Running the samples is not a submission.
  await page.getByRole("button", { name: "執行", exact: true }).click();
  await expect(page.getByTestId("result-summary")).toBeVisible({ timeout: 30_000 });

  await page.getByRole("button", { name: "結束作答" }).click();
  const notSubmitted = page.getByRole("dialog", { name: "這題還沒做提交測試" });
  await expect(notSubmitted).toContainText("只按「執行」不算完成");
  await notSubmitted.getByRole("button", { name: "先提交測試" }).click();
  await expect(notSubmitted).toBeHidden();
  await expect(page.getByTestId("chat-assistant").last()).toContainText("第一個問題", { timeout: 30_000 });

  // Edited after the passing submission: finishing goes by that submission, so it asks to submit again.
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type("\n# done");
  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click();
  const outdated = page.getByRole("dialog", { name: "程式改過後還沒重新提交" });
  await expect(outdated).toContainText("上一次提交測試全部通過");
  await outdated.getByRole("button", { name: "先提交測試" }).click();
  await expect(page.getByRole("button", { name: "提交測試" })).toBeEnabled({ timeout: 30_000 });

  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click();
  const ready = page.getByRole("dialog", { name: "還有 3 個回顧問題沒回答" });
  await ready.getByRole("button", { name: "結束並送交" }).click();
  await expect(page.getByTestId("closed-notice")).toContainText("已完成");
});
