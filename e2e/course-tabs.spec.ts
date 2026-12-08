import { expect, openCourseTab, test } from "./fixtures";
import { E2E_COURSE } from "./users";

test("the course page groups its sections in tabs that keep their place on reload", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${E2E_COURSE.id}`);
  const tabs = teacher.getByRole("tablist", { name: "課程內容" });
  await expect(tabs.getByRole("tab")).toHaveText([/^作業/, /^審核作答/, /^名單/, /^參考資料/, /^匯出成績/, /^助教/, /^課程設定/]);

  // The first tab is open; the others are hidden until chosen.
  await expect(teacher.getByRole("tabpanel")).toHaveCount(1);
  await expect(teacher.getByRole("region", { name: "作業" })).toBeVisible();
  await expect(teacher.getByRole("textbox", { name: "名單內容" })).toBeHidden();

  await openCourseTab(teacher, "名單");
  await expect(teacher).toHaveURL(/\?tab=roster$/);
  await expect(teacher.getByRole("textbox", { name: "名單內容" })).toBeVisible();
  await expect(teacher.getByRole("region", { name: "作業" })).toBeHidden();

  // A panel already shown keeps what was typed in it while another tab loads and back.
  await teacher.getByRole("textbox", { name: "名單內容" }).fill("B0001,未送出");
  await openCourseTab(teacher, "作業");
  await expect(teacher.getByRole("region", { name: "作業" })).toBeVisible();
  await openCourseTab(teacher, "名單");
  await expect(teacher.getByRole("textbox", { name: "名單內容" })).toHaveValue("B0001,未送出");

  // Arrow keys move between tabs.
  await teacher.getByRole("tab", { name: /^名單/ }).press("ArrowRight");
  await expect(teacher.getByRole("tab", { name: /^參考資料/ })).toHaveAttribute("aria-selected", "true");
  await expect(teacher.getByRole("tab", { name: /^參考資料/ })).toBeFocused();

  await teacher.reload();
  await expect(teacher.getByRole("tab", { name: /^參考資料/ })).toHaveAttribute("aria-selected", "true");
  await expect(teacher.getByRole("region", { name: "參考資料" })).toBeVisible();
});
