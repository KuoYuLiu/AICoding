import type { Browser, Page } from "@playwright/test";
import { assignSumToN, withDb } from "./db";
import { expect, openCourseTab, signIn, test } from "./fixtures";
import { E2E_ADMIN, E2E_TA, E2E_TEACHER } from "./users";

const COURSE = "e2e-ta-course";
const STUDENT = { id: "e2e-ta-student", email: "e2e-ta-student@example.test", name: "助教課同學" };
const IMPORTED = ["e2e-imported-teacher@example.test", "e2e-imported-ta@example.test"];
const BASE = "http://localhost:3100";

const result = {
  dimensions: ["題目理解", "找尋解答語法", "組合解題邏輯", "語法理解", "學習反饋"].map((name) => ({ name, level: 3, evidence: ["第 1 輪"], comment: "說明清楚" })),
  feedback_to_student: "思路清楚",
  confidence: "高",
  flags: [],
  total: 75,
};

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "User" WHERE email = ANY($1)`, [IMPORTED]);
    for (const [user, role] of [
      [E2E_ADMIN, "ADMIN"],
      [E2E_TA, "TA"],
      [STUDENT, "STUDENT"],
    ] as const) {
      await db.query(
        `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = EXCLUDED.role`,
        [user.id, user.email, user.name, role],
      );
    }
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" IN (SELECT id FROM "Course" WHERE "ownerId" = $1)`, [E2E_ADMIN.id]);
    await db.query(`DELETE FROM "Course" WHERE "ownerId" = $1`, [E2E_ADMIN.id]);
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, '助教測試課', '115-1', 'python-3', $2, now())`, [COURSE, E2E_TEACHER.id]);
    await assignSumToN(db, COURSE);
    await db.query(`INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-ta-r1', $1, 'TA0001', $2, $3, now(), now())`, [COURSE, STUDENT.name, STUDENT.id]);
    await db.query(
      `INSERT INTO "Attempt" (id, "userId", "problemId", "courseId", status, code, "finishedAt")
       SELECT 'e2e-ta-attempt', $2, id, $1, 'COMPLETED', 'n = int(input())', now() FROM "Problem" WHERE slug = 'sum-to-n'`,
      [COURSE, STUDENT.id],
    );
    await db.query(`INSERT INTO "Grade" (id, "attemptId", version, status, "resultJson", total, "updatedAt") VALUES ('e2e-ta-grade', 'e2e-ta-attempt', 1, 'AI_GRADED', $1, 75, now())`, [JSON.stringify(result)]);
  });
});

test.afterAll(async () => {
  await withDb(async (db) => {
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" = $1`, [COURSE]);
    await db.query(`DELETE FROM "Course" WHERE id = $1`, [COURSE]);
    await db.query(`DELETE FROM "User" WHERE email = ANY($1)`, [IMPORTED]);
  });
});

async function pageAs(browser: Browser, user: { id: string; email: string; name: string }, role: "ADMIN" | "TA"): Promise<Page> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, BASE, user, role);
  return page;
}

test("an administrator imports staff accounts and changes a role", async ({ browser }) => {
  const admin = await pageAs(browser, E2E_ADMIN, "ADMIN");
  await admin.goto("/teacher/accounts");
  await expect(admin.getByRole("heading", { name: "帳號管理" })).toBeVisible();
  await expect(admin.getByTestId("role-badge")).toHaveText("系統管理者");

  await admin.getByLabel("帳號清單").fill(`Gmail,姓名,角色\n${IMPORTED[0]},匯入老師,教師\n${IMPORTED[1]},匯入助教,校長`);
  await admin.getByRole("button", { name: "匯入", exact: true }).click();
  await expect(admin.getByTestId("accounts-message")).toContainText("第 3 行：角色要填");

  await admin.getByLabel("帳號清單").fill(`Gmail,姓名,角色\n${IMPORTED[0]},匯入老師,教師\n${IMPORTED[1]},匯入助教,助教\n${E2E_ADMIN.email},,助教`);
  await admin.getByRole("button", { name: "匯入", exact: true }).click();
  await expect(admin.getByTestId("accounts-message")).toContainText("新增 2 個");
  await expect(admin.getByTestId("accounts-message")).toContainText("不能變更自己的角色");
  const row = admin.getByTestId("account-row").filter({ hasText: IMPORTED[1] });
  await expect(row).toContainText("尚未登入");
  await expect(row.getByRole("combobox")).toHaveValue("TA");
  // The administrator's own role cannot be changed here.
  await expect(admin.getByTestId("account-row").filter({ hasText: E2E_ADMIN.email }).getByRole("combobox")).toBeDisabled();

  await row.getByRole("combobox").selectOption("TEACHER");
  await expect(admin.getByTestId("accounts-message")).toContainText(`已把 ${IMPORTED[1]} 改為教師`);
  await expect(row.getByRole("combobox")).toHaveValue("TEACHER");
  await admin.context().close();

  // The imported account signs in with Google later: its role comes from the database, not the sign-in cookie.
  const id = await withDb(async (db) => (await db.query<{ id: string }>(`SELECT id FROM "User" WHERE email = $1`, [IMPORTED[1]])).rows[0]?.id);
  if (!id) throw new Error("imported account missing");
  const context = await browser.newContext();
  const imported = await context.newPage();
  await signIn(imported, BASE, { id, email: IMPORTED[1], name: "匯入助教" }, "STUDENT");
  await imported.goto("/teacher/courses");
  await expect(imported.getByRole("heading", { name: "開設新課程" })).toBeVisible();
  await expect(imported.getByTestId("role-badge")).toHaveText("教師");
  await context.close();
});

test("the course's teacher adds an assistant", async ({ teacher }) => {
  await teacher.goto(`/teacher/courses/${COURSE}`);
  await openCourseTab(teacher, "助教");
  const section = teacher.getByRole("region", { name: "助教" });
  await section.getByLabel("助教的 Google 帳號").fill("nobody@example.test");
  await section.getByRole("button", { name: "加入助教" }).click();
  await expect(section.getByRole("alert")).toContainText("找不到這個教師或助教帳號");
  await section.getByLabel("助教的 Google 帳號").fill(E2E_TA.email);
  await section.getByRole("button", { name: "加入助教" }).click();
  await expect(section.getByTestId("course-staff-list")).toContainText(E2E_TA.name);
});

test("an assistant reviews and confirms, but only the teacher publishes", async ({ browser, teacher }) => {
  const ta = await pageAs(browser, E2E_TA, "TA");
  await ta.goto("/teacher/courses");
  await expect(ta.getByRole("heading", { name: "開設新課程" })).toHaveCount(0);
  await expect(ta.getByRole("navigation", { name: "教師功能" }).getByRole("link")).toHaveText(["我的課程"]);
  await ta.getByTestId("course-card").filter({ hasText: "助教測試課" }).click();
  await expect(ta.getByTestId("readonly-note")).toBeVisible();
  await expect(ta.getByRole("tab", { name: /^課程設定/ })).toHaveCount(0);
  await expect(ta.getByRole("tab", { name: /^助教/ })).toHaveCount(0);
  await openCourseTab(ta, "名單");
  await expect(ta.getByRole("cell", { name: "TA0001" })).toBeVisible();

  // The APIs refuse what the page does not offer.
  const roster = await ta.request.post(`/api/teacher/courses/${COURSE}`, { data: { action: "import", text: "B1,王小明" } });
  expect(roster.status()).toBe(403);
  expect((await ta.request.get("/teacher/problems")).url()).toContain("/teacher");
  const created = await ta.request.post("/api/teacher/courses", { data: { name: "助教開的課", languageId: "python-3" } });
  expect(created.status()).toBe(403);

  // The learning map is open to assistants, but publishing reports to students is not.
  await ta.goto(`/teacher/courses/${COURSE}/learning`);
  await expect(ta.getByRole("heading", { level: 1, name: "學習地圖" })).toBeVisible();
  await expect(ta.getByTestId("publish-reports")).toHaveCount(0);
  const reports = await ta.request.put(`/api/teacher/courses/${COURSE}/reports`, { data: { published: true } });
  expect(reports.status()).toBe(403);

  await ta.goto(`/teacher/courses/${COURSE}`);
  // Assistants open a course at its review list.
  await expect(ta.getByRole("tab", { name: /^審核作答/ })).toHaveAttribute("aria-selected", "true");
  await ta.getByTestId("review-problem").first().getByRole("button").click();
  await ta.getByTestId("queue-row").filter({ hasText: STUDENT.name }).getByRole("link", { name: "審核" }).click();
  await ta.getByRole("button", { name: "確認評分" }).click();
  await expect(ta.getByTestId("grade-status").first()).toHaveText("教師已確認");
  await expect(ta.getByTestId("publish-by-teacher")).toBeVisible();
  await expect(ta.getByRole("button", { name: "公佈成績給學生" })).toHaveCount(0);
  const publish = await ta.request.post("/api/teacher/grades/e2e-ta-grade", { data: { action: "publish" } });
  expect(publish.status()).toBe(403);
  await ta.context().close();

  await teacher.goto("/teacher/attempts/e2e-ta-attempt");
  await teacher.getByRole("button", { name: "公佈成績給學生" }).click();
  await expect(teacher.getByTestId("grade-status").first()).toHaveText("已公佈");
});

test("an administrator sees and manages every teacher's courses", async ({ browser }) => {
  const admin = await pageAs(browser, E2E_ADMIN, "ADMIN");
  await admin.goto("/teacher/courses");
  await expect(admin.getByRole("heading", { name: "所有課程" })).toBeVisible();
  const card = admin.getByTestId("course-card").filter({ hasText: "助教測試課" });
  await expect(card).toContainText(`開課 · ${E2E_TEACHER.name}`);
  await card.click();
  await expect(admin.getByText(`開課老師 ${E2E_TEACHER.name}`)).toBeVisible();
  await expect(admin.getByRole("tab", { name: /^課程設定/ })).toBeVisible();
  await expect(admin.getByTestId("readonly-note")).toHaveCount(0);
  await openCourseTab(admin, "審核作答");
  await admin.getByTestId("review-problem").first().getByRole("button").click();
  await expect(admin.getByTestId("queue-row").filter({ hasText: STUDENT.name })).toBeVisible();
  await admin.context().close();
});

test("an administrator looks at the site as an assistant and as a student, then switches back", async ({ browser }) => {
  const admin = await pageAs(browser, E2E_ADMIN, "ADMIN");
  await admin.goto("/teacher/accounts");
  await admin.getByRole("button", { name: "以助教視角檢視" }).click();
  await admin.waitForURL("**/teacher/courses");
  await expect(admin.getByTestId("view-as-banner").filter({ visible: true })).toContainText("「助教」視角");
  await expect(admin.getByTestId("role-badge").filter({ visible: true })).toHaveText("助教");
  await expect(admin.getByRole("navigation", { name: "教師功能" }).filter({ visible: true }).getByRole("link")).toHaveText(["我的課程"]);
  // Pages and APIs act as an assistant too.
  await admin.goto("/teacher/accounts");
  await admin.waitForURL("**/teacher/courses");
  expect((await admin.request.post("/api/teacher/accounts", { data: { action: "import", text: "x@example.test,X,教師" } })).status()).toBe(403);

  await admin.getByLabel("視角").filter({ visible: true }).selectOption("STUDENT");
  await admin.getByRole("button", { name: "切換" }).filter({ visible: true }).click();
  await admin.waitForURL(`${BASE}/`);
  await expect(admin.getByTestId("view-as-banner").filter({ visible: true })).toContainText("「學生」視角");
  await expect(admin.getByLabel("課程代碼")).toBeVisible();

  await admin.getByRole("button", { name: "回到系統管理者" }).filter({ visible: true }).click();
  await admin.waitForURL("**/teacher/accounts");
  await expect(admin.getByTestId("view-as-banner").filter({ visible: true })).toHaveCount(0);
  await expect(admin.getByTestId("role-badge").filter({ visible: true })).toHaveText("系統管理者");
  await admin.context().close();
});
