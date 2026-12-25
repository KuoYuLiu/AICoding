import { expect, test } from "@playwright/test";
import { withDb } from "./db";
import { signIn } from "./fixtures";
import { E2E_ADMIN } from "./users";

const SCREENSHOTS = process.env.E2E_SCREENSHOTS;

test.describe("AI 問思學院 portal", () => {
  test.beforeAll(async () => {
    await withDb((db) => db.query(`DELETE FROM "TrialRequest" WHERE email LIKE '%@e2e-portal.test'`));
  });

  test("every address on the root domain shows the portal; the app lives on coding.ai-learning.com.tw", async ({ request }) => {
    for (const path of ["/", "/courses/abc?tab=1", "/teacher"]) {
      const response = await request.get(path, { headers: { host: "ai-learning.com.tw" }, maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
      expect(await response.text(), path).toContain("讓 AI 陪學生思考");
    }

    const onApp = await request.get("/portal", { headers: { host: "coding.ai-learning.com.tw" }, maxRedirects: 0 });
    expect(onApp.status()).toBe(308);
    expect(onApp.headers().location).toBe("https://ai-learning.com.tw/");

    // Any other host (previews, local development) keeps the app's own home page.
    const local = await request.get("/", { maxRedirects: 0 });
    expect(await local.text()).not.toContain("讓 AI 陪學生思考");
  });

  test("a school sends a trial request and an administrator sees it", async ({ page, baseURL }) => {
    await page.goto("/portal");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("讓 AI 陪學生思考");
    const platforms = page.getByRole("region", { name: "問思學院的學習平台" });
    await expect(platforms.getByRole("link", { name: /思辨問思.*AI 素養與倫理・think\.ai-learning\.com\.tw/ })).toHaveAttribute(
      "href",
      "https://think.ai-learning.com.tw",
    );
    await expect(platforms.getByRole("link", { name: /程式問思.*程式設計・coding\.ai-learning\.com\.tw/ })).toHaveAttribute(
      "href",
      "https://coding.ai-learning.com.tw",
    );
    await expect(platforms.getByRole("link", { name: /日語問思.*日語學習・nihongo\.ai-learning\.com\.tw/ })).toHaveAttribute(
      "href",
      "https://nihongo.ai-learning.com.tw",
    );
    await expect(platforms.getByRole("link", { name: /邏輯問思.*邏輯思維・logic\.ai-learning\.com\.tw/ })).toHaveAttribute(
      "href",
      "https://logic.ai-learning.com.tw",
    );
    if (SCREENSHOTS) await page.screenshot({ path: `${SCREENSHOTS}/portal-desktop-light.png`, fullPage: true });

    await page.getByRole("navigation", { name: "主要導覽" }).getByRole("link", { name: "導入方式" }).click();
    await page.getByRole("main").getByRole("link", { name: "申請學校試用" }).click();
    await page.getByLabel("學校名稱").fill("測試大學");
    await page.getByLabel("聯絡人姓名").fill("王老師");
    await page.getByLabel("學校 Email").fill("Wang@e2e-portal.test");
    await page.getByLabel("想使用的平台").selectOption({ label: "多個平台都想了解" });
    await page.getByLabel("預計學生人數").selectOption({ label: "50–200 人" });
    await page.getByLabel(/課程與需求/).fill("大一程式設計，兩個班");
    await page.getByRole("button", { name: "送出申請" }).click();
    await expect(page.getByRole("status")).toContainText("已收到您的申請");

    await signIn(page, baseURL ?? "http://localhost:3100", E2E_ADMIN, "ADMIN");
    await page.goto("/teacher/courses");
    await page.getByRole("navigation", { name: "教師功能" }).getByRole("link", { name: "試用申請" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "試用申請" })).toBeVisible();
    const row = page.getByRole("row", { name: /測試大學/ });
    await expect(row).toContainText("王老師");
    await expect(row).toContainText("wang@e2e-portal.test");
    await expect(row).toContainText("多個平台都想了解");
    await expect(row).toContainText("50–200 人");
    await expect(row).toContainText("大一程式設計，兩個班");
  });

  test("the form asks again for a wrong email, and only administrators open the requests page", async ({ page, baseURL }) => {
    await page.goto("/portal");
    await page.getByLabel("學校名稱").fill("測試大學");
    await page.getByLabel("聯絡人姓名").fill("李老師");
    // The browser's own check would stop "a@b"; this one passes it and the server refuses it.
    await page.getByLabel("學校 Email").fill("li@e2e-portal");
    await page.getByRole("button", { name: "送出申請" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Email" })).toHaveText("請填寫正確的 Email");

    await signIn(page, baseURL ?? "http://localhost:3100");
    await page.goto("/teacher/trial-requests");
    await expect(page).not.toHaveURL(/trial-requests/);
  });
});
