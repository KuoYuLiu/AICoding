import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  course: { updateMany: vi.fn() },
  rosterLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { setReportsPublished } from "./publish";

const teacher = { id: "t1", email: "t@example.test" };
const now = new Date("2027-01-15T08:00:00Z");

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (run: (tx: typeof db) => Promise<unknown>) => run(db));
});

describe("setReportsPublished", () => {
  it("publishes only the teacher's own course and logs it", async () => {
    db.course.updateMany.mockResolvedValue({ count: 1 });
    expect(await setReportsPublished("c1", teacher, true, now)).toBe(true);
    expect(db.course.updateMany).toHaveBeenCalledWith({ where: { id: "c1", ownerId: "t1" }, data: { reportsPublishedAt: now } });
    expect(db.rosterLog.create.mock.calls[0][0].data).toMatchObject({ action: "reports_published", courseId: "c1", actorEmail: "t@example.test" });
  });

  it("withdraws, and refuses another teacher's course without logging", async () => {
    db.course.updateMany.mockResolvedValueOnce({ count: 1 });
    expect(await setReportsPublished("c1", teacher, false, now)).toBe(true);
    expect(db.course.updateMany.mock.calls[0][0].data).toEqual({ reportsPublishedAt: null });
    expect(db.rosterLog.create.mock.calls[0][0].data.action).toBe("reports_withdrawn");
    db.course.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await setReportsPublished("other", teacher, true, now)).toBe(false);
    expect(db.rosterLog.create).toHaveBeenCalledTimes(1);
  });
});
