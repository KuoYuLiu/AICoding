import { withDb } from "./db";
import { expect, signIn, test } from "./fixtures";
import { E2E_ADMIN, E2E_TA, E2E_TEACHER } from "./users";

const BASE = "http://localhost:3100";

test.beforeAll(async () => {
  await withDb(async (db) => {
    for (const [user, role] of [
      [E2E_ADMIN, "ADMIN"],
      [E2E_TA, "TA"],
    ] as const) {
      await db.query(
        `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = EXCLUDED.role`,
        [user.id, user.email, user.name, role],
      );
    }
  });
});

// Signing in lands on "/": staff go straight to their courses instead of a list of the whole problem bank.
for (const [label, user, role, heading] of [
  ["teacher", E2E_TEACHER, "TEACHER", "我的課程"],
  ["assistant", E2E_TA, "TA", "我的課程"],
  ["administrator", E2E_ADMIN, "ADMIN", "所有課程"],
] as const) {
  test(`a ${label} lands on the course list after signing in`, async ({ page }) => {
    await signIn(page, BASE, user, role);
    await page.goto("/");
    await expect(page).toHaveURL(/\/teacher\/courses$/);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText("題目總覽")).toHaveCount(0);
  });
}

test("a problem preview leads back to the problem bank", async ({ teacher }) => {
  await teacher.goto("/problems/sum-to-n");
  const back = teacher.getByRole("navigation", { name: "導覽路徑" }).getByRole("link", { name: "題庫" });
  await expect(back).toHaveAttribute("href", "/teacher/problems");
});
