import { expect, test } from "@playwright/test";

// Signed-out visitors (teachers and schools looking at the platform) see what it offers.
test("landing page introduces knowledge points, assisted review and course tools", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "首頁導覽" }).getByRole("link", { name: "平台特色" }).click();
  await expect(page).toHaveURL(/#features$/);
  const features = page.getByRole("region", { name: "看見學生卡在哪個觀念，也陪他補回來" });
  await expect(features).toBeInViewport();
  for (const title of ["每個觀念學到哪裡，一目了然", "卡住時先補觀念，再回到題目", "引導因人而異，不重複已經會的"]) {
    await expect(features.getByRole("heading", { name: title })).toBeVisible();
  }
  for (const tool of ["五種程式語言", "共用題庫", "考試模式", "自己打出來的程式", "課程參考資料", "成績匯出"]) {
    await expect(features.getByRole("heading", { name: tool, exact: true })).toBeVisible();
  }
  // The sample screens are decoration, not content for screen readers.
  await expect(features.getByText("示意畫面").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "使用 Google 帳號登入" })).toBeVisible();
});
