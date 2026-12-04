import { expect, test } from "@playwright/test";

// Google's OAuth consent screen links to these pages, so they must open without signing in.
test("privacy policy and terms are public and linked from the landing page", async ({ page }) => {
  await page.goto("/");
  const policies = page.getByRole("navigation", { name: "政策" });
  await policies.getByRole("link", { name: "隱私權政策" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "隱私權政策" })).toBeVisible();
  await expect(page.getByText("不包含你的姓名、學號或 Email")).toBeVisible();
  await expect(page.getByRole("link", { name: "Google API 服務使用者資料政策" })).toBeVisible();

  await page.getByRole("navigation", { name: "政策" }).getByRole("link", { name: "服務條款" }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole("heading", { level: 1, name: "服務條款" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "三、學習誠信" })).toBeVisible();
});
