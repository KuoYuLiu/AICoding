import { resetStudentAttempts, withDb } from "./db";
import { expect, focusEditor, openCourseTab, test } from "./fixtures";
import { E2E_COURSE, E2E_STUDENT, E2E_TEACHER, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake: in a self-study assignment, 「還是不懂」 makes the assistant ask for a review problem on the
// problem's first knowledge point (sum-to-n: 輸出 print, 1 star), which the bank has.
test.describe.configure({ mode: "serial" });
/** Self-study is set on the assignment that holds sum-to-n in the e2e course (e2e/db.ts assignSumToN). */
const setSelfStudy = (on: boolean) => withDb((db) => db.query(`UPDATE "Assignment" SET "selfStudy" = $2 WHERE id = $1 || '-a'`, [E2E_COURSE.id, on]));
test.beforeEach(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await setSelfStudy(true);
});
test.afterAll(async () => {
  await resetStudentAttempts(E2E_STUDENT.id);
  await withDb(async (db) => {
    await db.query(`UPDATE "Assignment" SET "selfStudy" = false WHERE id = $1 || '-a'`, [E2E_COURSE.id]);
    await db.query(`UPDATE "Course" SET "selfStudy" = false WHERE id = $1`, [E2E_COURSE.id]);
    await db.query(`DELETE FROM "Problem" WHERE slug = 't-e2e-ai-review'`);
  });
});

async function reviewRows() {
  return withDb(async (db) => {
    const { rows } = await db.query<{ id: string; status: string; reviewConceptId: string; difficulty: number; concepts: string[] }>(
      `SELECT a.id, a.status, a."reviewConceptId", p.difficulty, p.concepts FROM "Attempt" a JOIN "Problem" p ON p.id = a."problemId"
       WHERE a."userId" = $1 AND a."reviewOfId" IS NOT NULL`,
      [E2E_STUDENT.id],
    );
    return rows;
  });
}

test("a student stuck after the explanation gets one review problem, and an unfinished review caps the grade", async ({ signedIn: student, teacher }) => {
  await student.setViewportSize({ width: 1440, height: 900 });
  await student.goto(STUDENT_PROBLEM_URL);
  const input = student.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.fill("print 我還是不懂");
  await input.press("Enter");

  const banner = student.getByTestId("review-banner");
  await expect(banner).toContainText("先做一題複習", { timeout: 20_000 });
  await expect(banner).toContainText("輸出 print");
  const [review] = await reviewRows();
  expect(review).toMatchObject({ status: "IN_PROGRESS", reviewConceptId: "print", difficulty: 1 });
  expect(review.concepts).toContain("print");
  await student.screenshot({ path: "test-results/self-study/01-review-offered.png" });

  // Asking again while a review is open gives no second one.
  await input.fill("我還是不懂");
  await input.press("Enter");
  await expect(student.getByTestId("chat-assistant")).toHaveCount(3, { timeout: 15_000 });
  expect(await reviewRows()).toHaveLength(1);

  await banner.getByRole("link", { name: "前往複習題" }).click();
  await expect(student).toHaveURL(new RegExp(`/courses/${E2E_COURSE.id}/practice/${review.id}$`));
  await expect(student.getByText("複習題", { exact: true })).toBeVisible();
  // The original page may stay mounted (hidden) for back navigation: look at the visible banner only.
  await expect(student.getByTestId("review-banner").filter({ visible: true })).toContainText("練習「輸出 print」");
  await expect(student.getByRole("navigation", { name: "導覽路徑" }).getByRole("link", { name: "從 1 加到 n" })).toBeVisible();
  await student.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).fill("print 是什麼？");
  await student.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).press("Enter");
  await expect(student.getByTestId("chat-assistant").filter({ visible: true })).toHaveCount(2, { timeout: 15_000 });
  await student.screenshot({ path: "test-results/self-study/02-review-problem.png" });

  // Leaving it unfinished goes back to the original problem.
  await student.getByRole("button", { name: "完成複習" }).click();
  await expect(student.getByRole("heading", { name: "複習題還沒做提交測試" })).toBeVisible();
  await student.screenshot({ path: "test-results/self-study/03-leave-review.png" });
  await student.getByRole("button", { name: "仍要離開" }).click();
  await expect(student).toHaveURL(new RegExp(`${STUDENT_PROBLEM_URL}$`));
  await expect(student.getByTestId("review-banner").filter({ visible: true })).toHaveCount(0);
  expect((await reviewRows())[0].status).toBe("INCOMPLETE");

  await focusEditor(student);
  await student.keyboard.press("ControlOrMeta+A");
  await student.keyboard.press("Backspace");
  await student.keyboard.type("n = int(input())\nprint(n * (n + 1) // 2)");
  await student.getByRole("button", { name: "提交測試" }).click();
  await student.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click({ timeout: 30_000 });
  await student.getByRole("button", { name: "結束並送交" }).click();
  await expect(student.getByTestId("closed-notice")).toBeVisible();

  // The review is not graded on its own and not in the review queue; the original's grade is capped.
  const grades = await withDb(async (db) => {
    const { rows } = await db.query<{ attemptId: string; total: number; resultJson: { dimensions: { name: string; level: number }[] } | null }>(
      `SELECT g."attemptId", g.total, g."resultJson" FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1`,
      [E2E_STUDENT.id],
    );
    return rows;
  });
  expect(grades.map((grade) => grade.attemptId)).not.toContain(review.id);
  await expect
    .poll(async () => {
      const [grade] = await withDb(async (db) => (await db.query(`SELECT g."resultJson" FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1`, [E2E_STUDENT.id])).rows);
      return (grade?.resultJson as { dimensions: { name: string; level: number }[] } | null)?.dimensions.map((dimension) => `${dimension.name}${dimension.level}`) ?? null;
    }, { timeout: 30_000 })
    // The student only wrote two short messages (under 20 characters), so all but 學習反饋 get the base level 1;
    // 學習反饋 is capped at 2 by the unfinished review problem.
    .toEqual(["題目理解1", "找尋解答語法1", "組合解題邏輯1", "語法理解1", "學習反饋2"]);

  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "userId" = $1 AND "reviewOfId" IS NULL`, [E2E_STUDENT.id])).rows[0].id as string);
  await teacher.setViewportSize({ width: 1440, height: 900 });
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  const section = teacher.getByTestId("self-study-reviews");
  await expect(section).toContainText("練習 輸出 print");
  await expect(section).toContainText("沒有完成");
  await section.getByText(/看程式與對話/).click();
  await expect(section).toContainText("print 是什麼？");
  await section.scrollIntoViewIfNeeded();
  await teacher.screenshot({ path: "test-results/self-study/04-teacher-review.png" });

  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "審核作答");
  const queue = teacher.locator("#panel-review");
  await expect(queue).toContainText("從 1 加到 n");
  await expect(queue).not.toContainText((await reviewTitle(review.id)) ?? "（無）");
});

test("a finished review sends the student back with one question about the knowledge point", async ({ signedIn: student, browser, baseURL }) => {
  await student.setViewportSize({ width: 1440, height: 900 });
  await student.goto(STUDENT_PROBLEM_URL);
  const input = student.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.fill("print 我還是不懂");
  await input.press("Enter");
  await student.getByTestId("review-banner").getByRole("link", { name: "前往複習題" }).click({ timeout: 20_000 });
  const [review] = await reviewRows();
  await expect(student).toHaveURL(new RegExp(`/practice/${review.id}$`));
  const solution = await withDb(async (db) => (await db.query(`SELECT p."referenceSolution" FROM "Attempt" a JOIN "Problem" p ON p.id = a."problemId" WHERE a.id = $1`, [review.id])).rows[0].referenceSolution as string);
  expect(solution.trim().split("\n")).toHaveLength(1);

  await focusEditor(student);
  await student.keyboard.type(solution.trim(), { delay: 40 });
  await student.getByRole("button", { name: "提交測試" }).click();
  const banner = student.getByTestId("reflection-banner").filter({ visible: true });
  await expect(banner.getByRole("button", { name: "完成複習" })).toBeVisible({ timeout: 30_000 });
  await expect(student.getByTestId("chat-assistant").filter({ visible: true }).last()).toContainText("「輸出 print」是做什麼用的");
  await student.screenshot({ path: "test-results/self-study/07-review-passed.png" });

  // Dark mode and a phone, on the same review.
  const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const phone = await context.newPage();
  const { signIn } = await import("./fixtures");
  await signIn(phone, baseURL ?? "http://localhost:3100");
  await phone.goto(`/courses/${E2E_COURSE.id}/practice/${review.id}`);
  await expect(phone.getByTestId("review-banner")).toBeVisible();
  await expect(phone.locator(".monaco-editor")).toBeVisible({ timeout: 20_000 });
  await phone.screenshot({ path: "test-results/self-study/08-review-mobile-dark.png" });
  await context.close();

  await banner.getByRole("button", { name: "完成複習" }).click();
  await expect(student.getByRole("heading", { name: "完成複習，回到原來的題目？" })).toBeVisible();
  await student.getByRole("dialog").getByRole("button", { name: "完成複習" }).click();
  await expect(student).toHaveURL(new RegExp(`${STUDENT_PROBLEM_URL}$`));
  expect((await reviewRows())[0].status).toBe("COMPLETED");
  await expect(student.getByTestId("review-banner").filter({ visible: true })).toHaveCount(0);
});

async function reviewTitle(attemptId: string): Promise<string | null> {
  return withDb(async (db) => (await db.query(`SELECT p.title FROM "Attempt" a JOIN "Problem" p ON p.id = a."problemId" WHERE a.id = $1`, [attemptId])).rows[0]?.title ?? null);
}

test("the teacher turns self-study on for one assignment and sees AI problems marked in the bank", async ({ teacher }) => {
  await setSelfStudy(false);
  await withDb((db) => db.query(`UPDATE "Course" SET "selfStudy" = false WHERE id = $1`, [E2E_COURSE.id]));
  await teacher.setViewportSize({ width: 1440, height: 900 });
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "作業");
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "第一次作業" });
  await expect(card.getByTestId("assignment-self-study")).toHaveCount(0);
  await card.getByRole("button", { name: "編輯「第一次作業」" }).click();
  const edit = teacher.getByRole("form", { name: "編輯作業" });
  const toggle = edit.getByTestId("assignment-self-study-toggle");
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await toggle.scrollIntoViewIfNeeded();
  await teacher.screenshot({ path: "test-results/self-study/05-assignment-setting.png" });
  await edit.getByRole("button", { name: "儲存作業" }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已更新「第一次作業」" })).toBeVisible();
  await expect(card.getByTestId("assignment-self-study")).toBeVisible();
  expect(await withDb(async (db) => (await db.query(`SELECT "selfStudy" FROM "Assignment" WHERE id = $1 || '-a'`, [E2E_COURSE.id])).rows[0].selfStudy)).toBe(true);

  // The course setting is only the default for new homework: an exam never shows the switch.
  await openCourseTab(teacher, "課程設定");
  const settings = teacher.getByRole("region", { name: "課程設定" });
  await settings.getByRole("checkbox", { name: /新作業預設開啟自學模式/ }).check();
  await settings.getByRole("button", { name: "儲存" }).click();
  await expect(settings.getByRole("status")).toHaveText("已儲存。");
  // The assignments tab stays as first loaded in the browser, so open the page again to get the new default.
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}?tab=assignments`);
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  const create = teacher.getByRole("form", { name: "建立作業" });
  await expect(create.getByTestId("assignment-self-study-toggle")).toBeChecked();
  await create.getByRole("combobox", { name: "類型" }).selectOption("EXAM");
  await expect(create.getByTestId("assignment-self-study-toggle")).toHaveCount(0);
  await create.getByRole("button", { name: "取消" }).click();

  await withDb(async (db) => {
    await db.query(`DELETE FROM "Problem" WHERE slug = 't-e2e-ai-review'`);
    await db.query(
      `INSERT INTO "Problem" (id, slug, title, statement, "languageId", "referenceSolution", concepts, difficulty, "authorId", "aiGenerated", "aiReviewPending", "updatedAt")
       VALUES ('e2e-ai-review', 't-e2e-ai-review', '練習：輸出 print', '## 題目敘述\n\n印出 hi。', 'python-3', 'print("hi")', ARRAY['print'], 1, $1, true, true, now())`,
      [E2E_TEACHER.id],
    );
  });
  await teacher.goto("/teacher/problems?language=python-3&concept=print&difficulty=1&sort=newest");
  const row = teacher.getByTestId("bank-problem").filter({ hasText: "練習：輸出 print" });
  await expect(row.getByTestId("ai-problem-badge")).toHaveText("AI 出題・待審");
  await teacher.screenshot({ path: "test-results/self-study/06-bank-ai-badge.png" });
});

test("the assistant lists the key points first and checks each one before guiding", async ({ signedIn: student, browser, baseURL }) => {
  await student.setViewportSize({ width: 1440, height: 900 });
  await student.goto(STUDENT_PROBLEM_URL);
  const chat = student.getByRole("log", { name: "對話紀錄" });
  await expect(chat).toContainText("先幫你整理這題的解題重點");
  const input = student.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  // The greeting is the first assistant bubble.
  const send = async (text: string, bubbles: number) => {
    await input.fill(text);
    await input.press("Enter");
    await expect(student.getByTestId("chat-assistant")).toHaveCount(bubbles, { timeout: 15_000 });
  };

  await send("準備好了", 2);
  const points = student.getByTestId("key-points");
  await expect(points).toContainText("解題重點 0 / 3");
  await expect(points).toContainText("用迴圈重複做固定次數");
  await student.screenshot({ path: "test-results/self-study/09-key-points-listed.png" });

  // Not knowing a point keeps it open; answering ticks it off.
  // Not knowing it is taught: the lesson brings the knowledge point's reference material, recorded on the message.
  await send("我不會", 3);
  await expect(points).toContainText("解題重點 0 / 3");
  await expect(student.getByTestId("chat-assistant").last().getByTestId("chat-reference")).toBeVisible();
  const lesson = await withDb(async (db) => (await db.query(`SELECT m."taughtConceptId", m."referenceId" FROM "ChatMessage" m JOIN "Attempt" a ON a.id = m."attemptId" WHERE a."userId" = $1 AND m.role = 'ASSISTANT' ORDER BY m."createdAt" DESC LIMIT 1`, [E2E_STUDENT.id])).rows[0]);
  expect(lesson.taughtConceptId).toBeTruthy();
  expect(lesson.referenceId).toBe(lesson.taughtConceptId);
  await student.screenshot({ path: "test-results/self-study/13-lesson-reference.png" });
  await send("輸入一個整數 n，輸出 1 加到 n 的總和", 4);
  await expect(points).toContainText("解題重點 1 / 3");
  await expect(points.getByText("看懂題目的輸入和輸出（已確認）")).toHaveCount(1);
  await student.screenshot({ path: "test-results/self-study/10-key-points-checking.png" });

  await send("會印出 3 行", 5);
  await send("用一個變數每次加上去", 6);
  await expect(points).toContainText("解題重點 3 / 3：都確認了，開始解題");
  await expect(student.getByTestId("chat-assistant").last()).toContainText("我們開始解題");
  await student.screenshot({ path: "test-results/self-study/11-key-points-done.png" });
  const stored = await withDb(async (db) => (await db.query(`SELECT "keyPoints" FROM "Attempt" WHERE "userId" = $1 AND "reviewOfId" IS NULL`, [E2E_STUDENT.id])).rows[0].keyPoints);
  expect(stored).toEqual([
    { text: "看懂題目的輸入和輸出", passed: true },
    { text: "用迴圈重複做固定次數", passed: true },
    { text: "把每次的數字累加到一個變數", passed: true },
  ]);

  // The list stays after a reload; dark mode on a phone.
  await withDb((db) => db.query(`UPDATE "Attempt" SET "keyPoints" = '[{"text":"看懂題目的輸入和輸出","passed":true},{"text":"用迴圈重複做固定次數","passed":false},{"text":"把每次的數字累加到一個變數","passed":false}]' WHERE "userId" = $1 AND "reviewOfId" IS NULL`, [E2E_STUDENT.id]));
  const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const phone = await context.newPage();
  const { signIn } = await import("./fixtures");
  await signIn(phone, baseURL ?? "http://localhost:3100");
  await phone.goto(STUDENT_PROBLEM_URL);
  await phone.getByRole("tab", { name: /AI 助理/ }).click();
  await expect(phone.getByTestId("key-points").filter({ visible: true })).toContainText("解題重點 1 / 3");
  await phone.screenshot({ path: "test-results/self-study/12-key-points-mobile-dark.png" });
  await context.close();
});

test("without self-study the assistant opens with the usual greeting and no key points", async ({ signedIn: student }) => {
  await setSelfStudy(false);
  await student.goto(STUDENT_PROBLEM_URL);
  const input = student.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.fill("準備好了");
  await input.press("Enter");
  await expect(student.getByTestId("chat-assistant")).toHaveCount(2, { timeout: 15_000 });
  await expect(student.getByRole("log", { name: "對話紀錄" })).not.toContainText("解題重點");
  await expect(student.getByTestId("key-points")).toHaveCount(0);
});
