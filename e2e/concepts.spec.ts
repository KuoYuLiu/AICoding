import { resetStudentAttempts, withDb } from "./db";
import { expect, focusEditor, test } from "./fixtures";
import { E2E_COURSE, E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

// AI_PROVIDER=fake: in homework, 「不懂」 and 「懂了」 note the problem's first concept as struggling or understood.
test.describe.configure({ mode: "serial" });
test.beforeEach(() => resetStudentAttempts(E2E_STUDENT.id));

async function observations(): Promise<{ conceptId: string; signal: string }[]> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ conceptId: string; signal: string }>(
      `SELECT o."conceptId", o.signal FROM "ConceptObservation" o JOIN "Attempt" a ON a.id = o."attemptId" WHERE a."userId" = $1 ORDER BY o."createdAt"`,
      [E2E_STUDENT.id],
    );
    return rows;
  });
}

test("in homework the assistant notes where the student struggled and the teacher sees it", async ({ signedIn: student, teacher }) => {
  await student.goto(STUDENT_PROBLEM_URL);
  const input = student.getByRole("textbox", { name: "輸入訊息給 AI 助理" });
  await input.fill("print 我不懂要怎麼用");
  await input.press("Enter");
  await expect(student.getByTestId("chat-assistant")).toHaveCount(2, { timeout: 15_000 });
  await input.fill("我懂了，print 會把值印出來");
  await input.press("Enter");
  await expect(student.getByTestId("chat-assistant")).toHaveCount(3, { timeout: 15_000 });
  // The diagnosis is for teachers only: the student's chat shows no labels.
  await expect(student.getByRole("log", { name: "對話紀錄" })).not.toContainText("診斷");
  await expect.poll(observations).toEqual([
    { conceptId: "print", signal: "STRUGGLING" },
    { conceptId: "print", signal: "UNDERSTOOD" },
  ]);

  await focusEditor(student);
  await student.keyboard.press("ControlOrMeta+A");
  await student.keyboard.press("Backspace");
  await student.keyboard.type("n = int(input())\nprint(n * (n + 1) // 2)");
  await student.getByRole("button", { name: "提交測試" }).click();
  await student.getByTestId("reflection-banner").getByRole("button", { name: "結束作答" }).click({ timeout: 30_000 });
  await student.getByRole("button", { name: "結束並送交" }).click();
  await expect(student.getByTestId("closed-notice")).toBeVisible();

  const attemptId = await withDb(async (db) => (await db.query(`SELECT id FROM "Attempt" WHERE "userId" = $1`, [E2E_STUDENT.id])).rows[0].id as string);
  await teacher.goto(`/teacher/attempts/${attemptId}`);
  const list = teacher.getByTestId("concept-observations");
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await expect(list.getByRole("listitem").first()).toContainText("第 1 輪");
  await expect(list.getByRole("listitem").first()).toContainText("卡住");
  await expect(list.getByRole("listitem").first()).toContainText("輸出 print");
  await expect(list.getByRole("listitem").last()).toContainText("理解");
  await list.scrollIntoViewIfNeeded();
  await teacher.screenshot({ path: "test-results/concepts-teacher-review.png" });
});

test("in an exam the assistant only guides and notes nothing", async ({ signedIn: student }) => {
  await withDb((db) => db.query(`UPDATE "CourseProblem" SET mode = 'EXAM' WHERE "courseId" = $1`, [E2E_COURSE.id]));
  try {
    const attemptId = "e2e-concepts-exam-attempt";
    await withDb((db) =>
      db.query(
        `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", "updatedAt") SELECT $1, $2, id, $3, now() FROM "Problem" WHERE slug = 'sum-to-n'`,
        [attemptId, E2E_STUDENT.id, E2E_COURSE.id],
      ),
    );
    const response = await student.request.post(`/api/attempts/${attemptId}/chat`, { data: { message: "print 我不懂要怎麼用" } });
    expect(response.status()).toBe(200);
    expect(await observations()).toEqual([]);
  } finally {
    await withDb((db) => db.query(`UPDATE "CourseProblem" SET mode = 'HOMEWORK' WHERE "courseId" = $1`, [E2E_COURSE.id]));
  }
});
