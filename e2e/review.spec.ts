import type { Page } from "@playwright/test";
import { resetStudentAttempts, withDb } from "./db";
import { expect, focusEditor, openCourseTab, test } from "./fixtures";
import { E2E_COURSE, E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake: the grader gives level 3 everywhere (75 points).
test.describe.configure({ mode: "serial" });
test.beforeEach(() => resetStudentAttempts(E2E_STUDENT.id));

async function gradeStatuses(): Promise<string[]> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ status: string }>(
      `SELECT g.status FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1 ORDER BY g.version`,
      [E2E_STUDENT.id],
    );
    return rows.map((row) => row.status);
  });
}

/** The student solves the problem, finishes, and waits for the AI grade. */
async function solveAndFinish(page: Page) {
  await page.goto(STUDENT_PROBLEM_URL);
  await focusEditor(page);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("n = int(input())\nprint(n * (n + 1) // 2)");
  await page.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).fill("我用公式 n(n+1)/2");
  await page.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).press("Enter");
  await expect(page.getByTestId("chat-assistant")).toHaveCount(2, { timeout: 15_000 });
  // A second turn: with at most one student message the platform caps every dimension but 學習反饋 at 2.
  await page.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).fill("n 很大也不用迴圈，直接算");
  await page.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).press("Enter");
  await expect(page.getByTestId("chat-assistant")).toHaveCount(3, { timeout: 15_000 });
  await page.getByRole("button", { name: "提交測試" }).click();
  await page.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click({ timeout: 30_000 });
  await page.getByRole("button", { name: "結束並送交" }).click();
  await expect(page.getByTestId("closed-notice")).toBeVisible();
  await expect.poll(gradeStatuses, { timeout: 15_000 }).toEqual(["AI_GRADED"]);
}

/** The teacher reaches the review list from the course: the course card shows the waiting count, the course's tab lists the attempt. */
async function openReview(teacher: Page) {
  await teacher.goto("/teacher/courses");
  const card = teacher.getByTestId("course-card").filter({ hasText: E2E_COURSE.name });
  await expect(card.getByTestId("course-waiting")).toHaveText("待審核 1 份");
  await card.click();
  await openCourseTab(teacher, "審核作答");
  const group = teacher.getByTestId("review-group");
  await expect(group).toHaveCount(1);
  await group.getByTestId("review-problem").filter({ hasText: "從 1 加到 n" }).getByRole("button").click();
  const row = teacher.getByTestId("queue-row").filter({ hasText: "測試學生" });
  await expect(row.getByTestId("grade-status")).toHaveText("AI 已評");
  await row.getByRole("link", { name: "審核" }).click();
  await expect(teacher.getByRole("heading", { level: 1 })).toContainText("測試學生 · 從 1 加到 n");
}

test("a teacher edits, confirms and publishes, and only then the student sees the grade", async ({ signedIn: student, teacher }) => {
  await solveAndFinish(student);
  await openReview(teacher);

  await expect(teacher.getByText("我用公式 n(n+1)/2", { exact: true })).toBeVisible();
  await expect(teacher.getByRole("cell", { name: "4999950000" }).first()).toBeVisible(); // Hidden test content is shown to the teacher only.
  await expect(teacher.getByTestId("grade-total")).toContainText("75");

  await teacher.getByRole("radiogroup", { name: "題目理解等級" }).getByText("4 優秀").click();
  await expect(teacher.getByTestId("grade-total")).toContainText("80");
  await teacher.getByRole("button", { name: "儲存修改" }).click();
  await expect(teacher.getByText("修改評分 · e2e-teacher@example.test")).toBeVisible();

  await teacher.getByRole("button", { name: "確認評分" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("教師已確認");

  // Confirmed is still not visible to the student.
  await student.reload();
  await expect(student.getByTestId("grade-card")).toHaveCount(0);

  await teacher.getByRole("button", { name: "公佈成績給學生" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("已公佈");
  await expect(teacher.getByRole("button", { name: "請 AI 重改" })).toHaveCount(0);

  // Back on the course through the breadcrumb, the published attempt is under its new status without a reload.
  await teacher.getByRole("navigation", { name: "導覽路徑" }).getByRole("link", { name: /審核作答$/ }).click();
  const group = teacher.getByTestId("review-group");
  await expect(group.getByTestId("review-status-published")).toHaveText("已公佈1");
  await group.getByTestId("review-status-published").click();
  // The problem may still be open from before; open it if not.
  const problem = group.getByTestId("review-problem").getByRole("button");
  if ((await problem.getAttribute("aria-expanded")) !== "true") await problem.click();
  await expect(group.getByTestId("queue-row").filter({ hasText: "測試學生" }).getByTestId("grade-status")).toHaveText("已公佈");

  await student.reload();
  await expect(student.getByTestId("grade-card")).toContainText("80");
  await expect(student.getByTestId("grade-card")).toContainText("題目理解");
  await student.goto(`/courses/${E2E_COURSE.id}`);
  await expect(student.getByTestId("published-total")).toHaveText("成績 80 分");
});

test("each assignment on the review tab splits its attempts by grade status", async ({ signedIn: student, teacher }) => {
  await solveAndFinish(student);
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}?tab=review`);
  const group = teacher.getByTestId("review-group");
  await expect(group).toHaveCount(1);
  const tabs = group.getByRole("tablist", { name: /的成績狀態$/ });
  await expect(tabs.getByRole("tab")).toHaveText([/^全部/, /^待評分/, /^AI 已評/, /^教師已確認/, /^已公佈/]);
  // Opens on「AI 已評」, the grades waiting for the teacher.
  await expect(group.getByTestId("review-status-ai-graded")).toHaveAttribute("aria-selected", "true");
  await expect(group.getByTestId("review-status-ai-graded")).toHaveText("AI 已評1");
  // Attempts sit under their problem, folded until the teacher opens it.
  const problem = group.getByTestId("review-problem");
  await expect(problem).toHaveCount(1);
  await expect(problem).toContainText("從 1 加到 n");
  await expect(problem.getByTestId("review-problem-waiting")).toHaveText("待處理 1");
  await expect(problem.getByTestId("review-problem-count")).toHaveText("1 份");
  await expect(problem.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  await expect(group.getByTestId("queue-row")).toHaveCount(0);
  await problem.getByRole("button").click();
  await expect(problem.getByRole("button")).toHaveAttribute("aria-expanded", "true");
  await expect(teacher).toHaveURL(/[?&]open-[^=&]+=[^&]+/);
  await expect(group.getByTestId("queue-row")).toHaveCount(1);
  await expect(group.getByTestId("review-status-published")).toHaveText("已公佈0");

  await expect(async () => {
    await group.getByTestId("review-status-published").click();
    await expect(group.getByTestId("review-status-published")).toHaveAttribute("aria-selected", "true", { timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await expect(teacher).toHaveURL(/[?&]status-[^=&]+=published(&|$)/);
  await expect(group.getByTestId("review-status-empty")).toContainText("沒有「已公佈」的作答");
  await expect(group.getByTestId("queue-row")).toHaveCount(0);

  // The arrow keys move between status tabs.
  await group.getByTestId("review-status-published").press("ArrowLeft");
  await expect(group.getByTestId("review-status-confirmed")).toBeFocused();
  await group.getByTestId("review-status-confirmed").press("ArrowLeft");
  await expect(group.getByTestId("review-status-ai-graded")).toHaveAttribute("aria-selected", "true");
  const row = group.getByTestId("queue-row").filter({ hasText: "測試學生" });
  await expect(row.getByTestId("grade-status")).toHaveText("AI 已評");
  await row.getByRole("link", { name: "審核" }).click();
  await teacher.getByRole("button", { name: "確認評分" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("教師已確認");

  // Going back keeps the chosen status and the opened problem; the confirmed attempt moved to its own tab.
  // The list reads the changed grade again without a reload.
  await teacher.goBack();
  await expect(group.getByTestId("review-status-ai-graded")).toHaveAttribute("aria-selected", "true");
  await expect(group.getByTestId("review-status-ai-graded")).toHaveText("AI 已評0");
  await expect(group.getByTestId("review-status-confirmed")).toHaveText("教師已確認1");
  await expect(group.getByTestId("queue-row")).toHaveCount(0);
  await expect(group.getByTestId("review-status-empty")).toBeVisible();
  await group.getByTestId("review-status-confirmed").click();
  await expect(group.getByTestId("queue-row").filter({ hasText: "測試學生" }).getByTestId("grade-status")).toHaveText("教師已確認");
  await group.getByTestId("review-status-all").click();
  await expect(teacher).toHaveURL(/[?&]status-[^=&]+=all(&|$)/);
  await expect(group.getByTestId("queue-row")).toHaveCount(1);

  // With nothing AI graded left, a fresh visit opens on「全部」.
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}?tab=review`);
  await expect(group.getByTestId("review-status-all")).toHaveAttribute("aria-selected", "true");
});

test("asking the AI to regrade creates a new version and keeps the old one", async ({ signedIn: student, teacher }) => {
  await solveAndFinish(student);
  await openReview(teacher);

  await teacher.getByRole("button", { name: "請 AI 重改" }).click();
  await teacher.getByRole("textbox", { name: /重改意見/ }).fill("學生主動用公式，組合解題邏輯請再評估。");
  await teacher.getByRole("button", { name: "送出重改" }).click();

  await expect(teacher.getByTestId("grade-version")).toHaveCount(2);
  await expect(teacher.getByText("第 2 版").first()).toBeVisible();
  await expect(teacher.getByText("請 AI 重改 · e2e-teacher@example.test")).toBeVisible();
  expect(await gradeStatuses()).toEqual(["AI_GRADED", "AI_GRADED"]);
});

test("the old review page sends teachers to their courses", async ({ teacher }) => {
  await teacher.goto("/teacher");
  await expect(teacher).toHaveURL(/\/teacher\/courses$/);
  await expect(teacher.getByRole("navigation", { name: "教師功能" }).getByRole("link", { name: "審核作答" })).toHaveCount(0);
  await teacher.goto(`/teacher?course=${E2E_COURSE.id}`);
  await expect(teacher).toHaveURL(new RegExp(`/teacher/courses/${E2E_COURSE.id}\\?tab=review$`));
  await expect(teacher.getByRole("tab", { name: /^審核作答/ })).toHaveAttribute("aria-selected", "true");
});

test("students cannot reach the review pages or actions", async ({ signedIn: student }) => {
  await student.goto("/teacher");
  await expect(student).toHaveURL(/\/$/);
  const response = await student.request.post("/api/teacher/grades/anything", { data: { action: "publish" } });
  expect(response.status()).toBe(403);
});

test("the usage page shows cost and agreement after a published grade", async ({ signedIn: student, teacher }) => {
  await solveAndFinish(student);
  await openReview(teacher);
  await teacher.getByRole("button", { name: "確認評分" }).click();
  await teacher.getByRole("button", { name: "公佈成績給學生" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("已公佈");

  await teacher.getByRole("link", { name: "用量與一致率" }).click();
  await expect(teacher.getByRole("heading", { level: 1, name: "用量與一致率" })).toBeVisible();
  // Grouped by course; the only course opens by default, assignments open on click.
  const course = teacher.getByTestId("usage-course").filter({ hasText: E2E_COURSE.name });
  await expect(course).toHaveAttribute("open", "");
  await expect(course.getByTestId("course-figures")).toContainText("100%");
  const assignment = course.getByTestId("usage-assignment").first();
  await expect(assignment.getByTestId("usage-row")).toBeHidden();
  await assignment.locator("summary").click();
  await expect(assignment.getByTestId("usage-row").filter({ hasText: "從 1 加到 n" })).toBeVisible();
  await expect(teacher.getByTestId("total-cost")).toContainText("US$");
  // Published without edits: the teacher agreed with every level.
  await expect(teacher.getByTestId("exact-rate")).toHaveText("100%");
});

test("a grade waiting in an AI batch says so, and the teacher can grade it right away", async ({ signedIn: student, teacher }) => {
  await solveAndFinish(student);
  // As if the grade had been queued in a Message Batches request that has not ended yet.
  await withDb((db) =>
    db.query(
      `UPDATE "Grade" SET status = 'PENDING', "resultJson" = NULL, total = NULL, "aiBatchId" = 'msgbatch_e2e'
       WHERE "attemptId" IN (SELECT id FROM "Attempt" WHERE "userId" = $1)`,
      [E2E_STUDENT.id],
    ),
  );
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}?tab=review`);
  await teacher.getByTestId("review-problem").first().getByRole("button").click();
  const row = teacher.getByTestId("queue-row").filter({ hasText: "測試學生" });
  await expect(row.getByTestId("grade-status")).toHaveText("待評分");
  await row.getByRole("link", { name: "審核" }).click();
  await expect(teacher.getByTestId("grade-pending-note")).toContainText("已排入 AI 批次評分");

  await teacher.getByRole("button", { name: "立即評分" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("AI 已評");
  expect(await gradeStatuses()).toEqual(["AI_GRADED"]);
  const batchId = await withDb(async (db) => (await db.query(`SELECT "aiBatchId" FROM "Grade" g JOIN "Attempt" a ON a.id = g."attemptId" WHERE a."userId" = $1`, [E2E_STUDENT.id])).rows[0].aiBatchId);
  expect(batchId).toBeNull();
});
