import type { Page } from "@playwright/test";
import { expect, openCourseTab, test } from "./fixtures";
import { E2E_COURSE } from "./users";

/** Holds the page's server requests (page changes and tab data) for a while, as on a slow connection or a large course. */
async function slowServer(page: Page, ms: number) {
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (request.headers()["rsc"] || request.url().includes("/api/teacher/courses/")) await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue();
  });
}

test("a slow course tab shows the progress bar at the top with a percent until the tab arrives", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await expect(teacher.getByRole("region", { name: "作業" })).toBeVisible();
  await slowServer(teacher, 2_500);

  await teacher.getByRole("tab", { name: /^名單/ }).click();
  const bar = teacher.getByRole("progressbar", { name: "頁面載入進度" });
  await expect(bar).toBeVisible();
  // The panel not loaded yet shows its own bar, with how much data it reads.
  await expect(teacher.getByRole("tabpanel").getByRole("progressbar", { name: "名單載入中" })).toBeVisible();
  // A slow load says how far along it is, so it does not look frozen.
  await expect(teacher.getByTestId("top-progress-label")).toHaveText(/載入中 \d+%/);
  const first = Number(await bar.getAttribute("aria-valuenow"));
  await expect.poll(async () => Number(await bar.getAttribute("aria-valuenow"))).toBeGreaterThan(first);

  await expect(teacher.getByRole("textbox", { name: "名單內容" })).toBeVisible({ timeout: 15_000 });
  await expect(teacher.getByTestId("top-progress")).toHaveCount(0);
});

test("a link to another page starts the bar at once and it ends when the page is shown", async ({ teacher }) => {
  await teacher.goto("/teacher/courses");
  await slowServer(teacher, 2_000);
  await teacher.getByRole("link", { name: "題庫" }).first().click();
  await expect(teacher.getByRole("progressbar", { name: "頁面載入進度" })).toBeVisible();
  await expect(teacher).toHaveURL(/\/teacher\/problems/, { timeout: 15_000 });
  await expect(teacher.getByTestId("top-progress")).toHaveCount(0, { timeout: 15_000 });
});

test("the problem picker follows the bytes of the bank as they arrive", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  await openCourseTab(teacher, "作業");
  // The API says the uncompressed size, so the browser can measure progress even when the body is compressed.
  const answer = await teacher.request.get(`/api/teacher/courses/${E2E_COURSE.id}/assignments`);
  expect(Number(answer.headers()["x-body-bytes"])).toBe((await answer.body()).byteLength);

  await slowServer(teacher, 2_000);
  await teacher.getByRole("button", { name: "＋ 建立作業" }).click();
  await expect(teacher.getByRole("progressbar", { name: "載入題庫中" })).toBeVisible();
  await expect(teacher.getByRole("form", { name: "建立作業" })).toBeVisible({ timeout: 15_000 });
  await expect(teacher.getByRole("progressbar", { name: "載入題庫中" })).toHaveCount(0);
});
