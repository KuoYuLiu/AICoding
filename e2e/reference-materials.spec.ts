import { expect, openCourseTab, test } from "./fixtures";
import { withDb } from "./db";
import { E2E_COURSE, E2E_STUDENT, STUDENT_PROBLEM_URL } from "./users";

test.describe.configure({ mode: "serial" });

// The shared course's assignment starts without references; other specs expect that, so it goes back after.
const resetReferences = () =>
  withDb(async (db) => {
    await db.query(`UPDATE "Assignment" SET "referenceConcepts" = '{}' WHERE "courseId" = $1`, [E2E_COURSE.id]);
    await db.query(`UPDATE "User" SET "problemLanguage" = NULL, "chatLanguage" = 'ZH' WHERE id = $1`, [E2E_STUDENT.id]);
  });
test.beforeAll(async () => {
  await resetReferences();
  await withDb((db) => db.query(`DELETE FROM "Attempt" WHERE "userId" = $1`, [E2E_STUDENT.id]));
});
test.afterAll(resetReferences);

test("teacher reads the built-in materials and lists some as the assignment's references", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}?tab=materials`);
  const library = teacher.getByTestId("builtin-library");
  await expect(library).toContainText("平台預設教材（依知識點）");
  await expect(library.getByTestId("builtin-material")).toHaveCount(26);
  await library.getByText("for 迴圈與 range", { exact: true }).click();
  await expect(library.getByRole("link", { name: /Python 官方教學：range\(\) 函式/ })).toHaveAttribute("href", "https://docs.python.org/zh-tw/3/tutorial/controlflow.html#the-range-function");

  await openCourseTab(teacher, "作業");
  const card = teacher.getByTestId("assignment-card").filter({ hasText: "第一次作業" });
  await expect(card.getByTestId("assignment-references")).toHaveText("參考教材：無");
  await card.getByRole("button", { name: "編輯「第一次作業」" }).click();
  const form = teacher.getByRole("form", { name: "編輯作業" });
  const picker = form.getByRole("group", { name: /參考教材/ });
  await expect(picker).toContainText("已列 0 份");
  const add = picker.getByRole("combobox", { name: "加入其他知識點的教材" });
  await add.selectOption({ label: "for 迴圈與 range" });
  await add.selectOption({ label: "累加與計數" });
  await add.selectOption({ label: "字典 dict" });
  await expect(picker.getByTestId("reference-chip")).toHaveText(["for 迴圈與 range×", "累加與計數×", "字典 dict×"]);
  await picker.getByRole("button", { name: "移除參考教材「字典 dict」" }).click();
  await expect(picker).toContainText("已列 2 份");
  await form.getByRole("button", { name: "儲存作業" }).click();
  await expect(card.getByTestId("assignment-references")).toHaveText("參考教材：for 迴圈與 range、累加與計數");
});

test("the student reads the references while solving and opens the one the assistant points to", async ({ signedIn: student }) => {
  await student.goto(STUDENT_PROBLEM_URL);
  const references = student.getByRole("region", { name: "作業參考教材" });
  await expect(references.getByTestId("builtin-material")).toHaveCount(2);
  await references.getByText("for 迴圈與 range", { exact: true }).click();
  await expect(references).toContainText("range(5) 產生 0, 1, 2, 3, 4");
  const link = references.getByRole("link", { name: /Python 官方教學：for 陳述式/ });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);

  // The fake assistant points to the first reference when the student says they do not understand.
  await student.getByRole("button", { name: "我不太懂這題要做什麼" }).click();
  const pointer = student.getByTestId("chat-reference");
  await expect(pointer).toContainText("for 迴圈與 range", { timeout: 15_000 });
  await pointer.click();
  const dialog = student.getByRole("dialog", { name: "for 迴圈與 range" });
  await expect(dialog).toContainText("常見錯誤");
  await dialog.getByRole("button", { name: "關閉" }).click();
  await expect(dialog).toBeHidden();

  // The pointer stays with the reply after reloading, and the same material is not given twice.
  await student.reload();
  await expect(student.getByTestId("chat-reference")).toHaveCount(1);
  await student.getByRole("textbox", { name: "輸入訊息給 AI 助理" }).fill("我還是不懂");
  await student.getByRole("button", { name: "送出" }).click();
  await expect(student.getByTestId("chat-assistant")).toHaveCount(3, { timeout: 15_000 });
  await expect(student.getByTestId("chat-reference")).toHaveCount(1);

  // The course page lists them under the assignment.
  await student.goto(`/courses/${E2E_COURSE.id}?tab=materials`);
  const section = student.getByTestId("course-references");
  await expect(section).toContainText("第一次作業");
  await expect(section.getByTestId("builtin-material")).toHaveCount(2);
});

test("the references follow the language the student reads the problem in", async ({ signedIn: student }) => {
  await student.goto(STUDENT_PROBLEM_URL);
  const references = student.getByTestId("assignment-references");
  await expect(references.getByRole("heading", { name: "作業參考教材" })).toBeVisible();
  await student.getByTestId("problem-language").selectOption("en");
  await expect(references.getByRole("heading", { name: "Reference materials" })).toBeVisible();
  await references.getByText("for loops and range", { exact: true }).click();
  await expect(references).toContainText("Common mistakes");
  await expect(references.getByText("for 迴圈與 range")).toHaveCount(0);

  // The assistant's pointer from the earlier conversation opens the same version.
  await student.getByTestId("chat-reference").click();
  const dialog = student.getByRole("dialog", { name: "for loops and range" });
  await expect(dialog).toContainText("Check yourself");
  await dialog.getByRole("button", { name: "Close" }).click();

  const saved = student.waitForResponse((response) => response.url().endsWith("/api/me/problem-language") && response.ok());
  await student.getByTestId("problem-language").selectOption("vi");
  await saved;
  await expect(references.getByText("Vòng lặp for và range", { exact: true })).toBeVisible();

  // The course page uses the saved choice.
  await student.goto(`/courses/${E2E_COURSE.id}?tab=materials`);
  const section = student.getByTestId("course-references");
  await expect(section.getByRole("heading", { name: "Tài liệu tham khảo" })).toBeVisible();
  await section.getByText("Vòng lặp for và range", { exact: true }).click();
  await expect(section).toContainText("Lỗi thường gặp");
});
