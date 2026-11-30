import { expect, signIn, test } from "./fixtures";
import { E2E_NEW_STUDENT, E2E_NEW_STUDENT_NUMBER } from "./users";

test.describe.configure({ mode: "serial" });

test("teacher imports the roster and a new student binds with the join code", async ({ teacher, browser, baseURL }) => {
  // The teacher imports a list (header row, Excel-style tab) and opens binding.
  await teacher.goto("/teacher/roster");
  await expect(teacher.getByRole("heading", { name: "修課名單" })).toBeVisible();
  await teacher.getByRole("textbox", { name: "名單內容" }).fill(`學號\t姓名\n${E2E_NEW_STUDENT_NUMBER}\t${E2E_NEW_STUDENT.name}`);
  await teacher.getByRole("button", { name: "匯入", exact: true }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "新增 1 位" })).toBeVisible();
  const row = teacher.getByTestId("roster-row").filter({ hasText: E2E_NEW_STUDENT_NUMBER });
  await expect(row).toContainText("尚未綁定");
  // Global setup clears any earlier code, so binding starts closed.
  await expect(teacher.getByTestId("join-code")).toHaveCount(0);
  await teacher.getByRole("button", { name: "產生代碼，開放綁定" }).click();
  await expect(teacher.getByTestId("join-code")).toHaveText(/^[A-Z0-9]{6}$/);
  const joinCode = (await teacher.getByTestId("join-code").textContent()) ?? "";

  // The new student signs in, is asked to bind, and cannot open a problem yet.
  const context = await browser.newContext();
  const student = await context.newPage();
  await signIn(student, baseURL ?? "http://localhost:3100", E2E_NEW_STUDENT);
  await student.goto("/problems/sum-to-n");
  await expect(student).toHaveURL(/\/$/);
  await expect(student.getByRole("heading", { name: "綁定學號" })).toBeVisible();
  await expect(student.getByText(E2E_NEW_STUDENT.email)).toBeVisible();

  // A wrong name gets the generic message.
  await student.getByRole("textbox", { name: "課程代碼" }).fill(joinCode.toLowerCase());
  await student.getByRole("textbox", { name: "學號", exact: true }).fill(E2E_NEW_STUDENT_NUMBER);
  await student.getByRole("textbox", { name: "姓名" }).fill("別人");
  await student.getByRole("button", { name: "綁定", exact: true }).click();
  await expect(student.getByRole("alert").filter({ hasText: "不符" })).toBeVisible();

  // The right name binds, and the problem list appears.
  await student.getByRole("textbox", { name: "姓名" }).fill(` ${E2E_NEW_STUDENT.name} `);
  await student.getByRole("button", { name: "綁定", exact: true }).click();
  await expect(student.getByRole("heading", { name: "我的作業" })).toBeVisible();
  await expect(student.getByText(`${E2E_NEW_STUDENT_NUMBER} ${E2E_NEW_STUDENT.name}`)).toBeVisible();
  await student.goto("/problems/sum-to-n");
  await expect(student).toHaveURL(/\/problems\/sum-to-n$/);

  // The teacher sees the binding and can undo it.
  await teacher.reload();
  await expect(row).toContainText(E2E_NEW_STUDENT.email);
  await row.getByRole("button", { name: /解除/ }).click();
  await expect(teacher.getByRole("status").filter({ hasText: "已解除" })).toBeVisible();
  await expect(row).toContainText("尚未綁定");

  await student.goto("/");
  await expect(student.getByRole("heading", { name: "綁定學號" })).toBeVisible();
  await context.close();
});
