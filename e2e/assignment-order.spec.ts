import { withDb } from "./db";
import { expect, openCourseTab, test } from "./fixtures";
import { E2E_TEACHER } from "./users";

const COURSE = "e2e-order-course";
const WEEKS = 12;

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, "languageId", "ownerId", "updatedAt") VALUES ($1, '作業排序課', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    // Week 1 started longest ago; the exam has not started yet; the last one has no start time and was just created.
    for (let week = 1; week <= WEEKS; week++) {
      await db.query(
        `INSERT INTO "Assignment" (id, "courseId", title, "startsAt", "createdAt", "updatedAt") VALUES ($1, $2, $3, now() - make_interval(days => $4), now() - interval '200 days', now())`,
        [`e2e-order-${week}`, COURSE, `第 ${week} 週練習`, (WEEKS - week + 1) * 7],
      );
    }
    await db.query(
      `INSERT INTO "Assignment" (id, "courseId", title, mode, "startsAt", "createdAt", "updatedAt") VALUES ('e2e-order-exam', $1, '期末考', 'EXAM', now() + interval '7 days', now() - interval '200 days', now())`,
      [COURSE],
    );
    await db.query(`INSERT INTO "Assignment" (id, "courseId", title, "createdAt", "updatedAt") VALUES ('e2e-order-new', $1, '剛建立的作業', now(), now())`, [COURSE]);
  });
});

test.afterAll(async () => {
  await withDb((db) => db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]));
});

test("the newest assignment is first, and editing one far down scrolls up to its form", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "作業");
  const cards = teacher.getByTestId("assignment-card");
  await expect(cards).toHaveCount(WEEKS + 2);
  const titles = await cards.getByRole("heading", { level: 3 }).allInnerTexts();
  expect(titles).toEqual(["期末考", "剛建立的作業", ...Array.from({ length: WEEKS }, (_, i) => `第 ${WEEKS - i} 週練習`)]);

  // Both when the bank still has to load and when the form opens again.
  for (const title of ["第 1 週練習", "第 2 週練習"]) {
    const edit = teacher.getByRole("button", { name: `編輯「${title}」` });
    await edit.scrollIntoViewIfNeeded();
    expect(await teacher.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    await edit.click();
    const form = teacher.getByRole("form", { name: "編輯作業" });
    await expect(form.getByRole("textbox", { name: "作業名稱" })).toHaveValue(title);
    await expect(form.getByRole("heading", { name: "編輯作業" })).toBeInViewport();
    await expect(form.getByRole("heading", { name: "編輯作業" })).toBeFocused();
    // The form's top settles near the top of the window, below the sticky header.
    await expect
      .poll(async () => {
        const top = (await form.boundingBox())?.y ?? -1;
        const header = await teacher.locator("header").first().evaluate((element) => element.getBoundingClientRect().bottom);
        return top >= header && top < 200;
      })
      .toBe(true);
    await form.getByRole("button", { name: "取消" }).click();
    await expect(form).toBeHidden();
  }
});
