import { expect, openCourseTab, test } from "./fixtures";
import { E2E_COURSE, STUDENT_PROBLEM_URL } from "./users";

test.describe.configure({ mode: "serial" });

/** A one-page PDF with a line of text. */
function pdfWith(text: string): Buffer {
  const stream = `BT /F1 18 Tf 20 100 Td (${text}) Tj ET`;
  return Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length ${stream.length}>>stream
${stream}
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`);
}

test("teacher adds a PDF note and a video link, and the student sees both while solving", async ({ teacher, signedIn: student }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "參考資料");
  const section = teacher.getByRole("region", { name: "參考資料" });
  await expect(section).toContainText("還沒有參考資料");

  // A PDF is read into the text box for review; the file name becomes the title.
  // The file is chosen again until the form has hydrated and reacts (a cold server can be slow to hydrate).
  const pdf = { name: "week4-loops.pdf", mimeType: "application/pdf", buffer: pdfWith("Accumulate inside the for loop") };
  await expect(async () => {
    await section.getByLabel("從檔案讀入（選填）").setInputFiles(pdf);
    await expect(section.getByRole("textbox", { name: "標題" })).toHaveValue("week4-loops", { timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  // Matching the alert too shows the server's error message if reading fails.
  await expect(section.getByRole("status").or(section.getByRole("alert")).first()).toContainText("已讀入 1 頁");
  await expect(section.getByRole("textbox", { name: "講義內容" })).toHaveValue(/Accumulate inside the for loop/);
  await section.getByRole("textbox", { name: "標題" }).fill("第 4 週講義：迴圈");
  await section.getByRole("button", { name: "新增", exact: true }).click();
  await expect(section.getByRole("status").filter({ hasText: "已新增「第 4 週講義：迴圈」" })).toBeVisible();

  // A link must be http(s).
  await section.getByText("影片或網頁連結").click();
  await section.getByRole("textbox", { name: "標題" }).fill("影片：累加");
  await section.getByRole("textbox", { name: "網址" }).fill("javascript:alert(1)");
  await section.getByRole("textbox", { name: "說明（給學生與 AI 看）" }).fill("8 分鐘，講累加變數。");
  await section.getByRole("button", { name: "新增", exact: true }).click();
  await expect(section.getByRole("alert").filter({ hasText: "https://" })).toBeVisible();
  await section.getByRole("textbox", { name: "網址" }).fill("https://example.com/loops-video");
  await section.getByRole("button", { name: "新增", exact: true }).click();
  await expect(section.getByRole("status").filter({ hasText: "已新增「影片：累加」" })).toBeVisible();
  const list = section.getByRole("list", { name: "已上傳的參考資料" });
  await expect(list.getByRole("listitem")).toHaveCount(2);

  // The student finds both under the problem.
  await student.goto(STUDENT_PROBLEM_URL);
  const materials = student.getByRole("region", { name: "課程參考資料" });
  const link = materials.getByRole("link", { name: /影片：累加/ });
  await expect(link).toHaveAttribute("href", "https://example.com/loops-video");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(materials).toContainText("8 分鐘，講累加變數。");
  await materials.getByText("第 4 週講義：迴圈").click();
  await expect(materials.getByText("Accumulate inside the for loop")).toBeVisible();

  // Deleting asks once more, then the student no longer sees it.
  await list.getByRole("button", { name: "刪除「影片：累加」" }).click();
  await list.getByRole("button", { name: "確定刪除" }).click();
  await expect(section.getByRole("status").filter({ hasText: "已刪除「影片：累加」" })).toBeVisible();
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await student.reload();
  await expect(student.getByRole("region", { name: "課程參考資料" }).getByRole("link")).toHaveCount(0);
});

test("students and other teachers cannot change a course's materials", async ({ signedIn: student }) => {
  const response = await student.request.post(`/api/teacher/courses/${E2E_COURSE.id}/materials`, { data: { kind: "TEXT", title: "x", content: "y" } });
  expect(response.status()).toBe(403);
});
