import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  course: { findUnique: vi.fn() },
  courseStaff: { findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  accountLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { addCourseStaff, removeCourseStaff } from "./course-staff";

const ACTOR = { email: "t@gmail.com" };

beforeEach(() => {
  vi.clearAllMocks();
  db.$transaction.mockImplementation(async (fn: (client: typeof db) => unknown) => fn(db));
  db.course.findUnique.mockResolvedValue({ ownerId: "t1" });
  db.courseStaff.findUnique.mockResolvedValue(null);
});

describe("addCourseStaff", () => {
  it("adds staff accounts only, once, and not the course's own teacher", async () => {
    db.user.findUnique.mockResolvedValueOnce(null);
    expect(await addCourseStaff("c1", "nobody@gmail.com", ACTOR)).toBe("no_account");
    db.user.findUnique.mockResolvedValueOnce({ id: "s1", email: "s@gmail.com", role: "STUDENT" });
    expect(await addCourseStaff("c1", "s@gmail.com", ACTOR)).toBe("no_account");
    db.user.findUnique.mockResolvedValueOnce({ id: "t1", email: "t@gmail.com", role: "TEACHER" });
    expect(await addCourseStaff("c1", "t@gmail.com", ACTOR)).toBe("owner");
    db.user.findUnique.mockResolvedValueOnce({ id: "ta", email: "ta@gmail.com", role: "TA" });
    db.courseStaff.findUnique.mockResolvedValueOnce({ userId: "ta" });
    expect(await addCourseStaff("c1", "ta@gmail.com", ACTOR)).toBe("already");
    expect(db.courseStaff.create).not.toHaveBeenCalled();

    db.user.findUnique.mockResolvedValueOnce({ id: "ta", email: "ta@gmail.com", role: "TA" });
    expect(await addCourseStaff("c1", " TA@gmail.com ", ACTOR)).toBe("ok");
    expect(db.user.findUnique.mock.lastCall?.[0].where).toEqual({ email: "ta@gmail.com" });
    expect(db.courseStaff.create).toHaveBeenCalledWith({ data: { courseId: "c1", userId: "ta" } });
    expect(db.accountLog.create.mock.calls[0][0].data).toMatchObject({ action: "ta_added", targetEmail: "ta@gmail.com", detailJson: { courseId: "c1" } });
  });
});

describe("removeCourseStaff", () => {
  it("removes an assistant and logs it", async () => {
    expect(await removeCourseStaff("c1", "x", ACTOR)).toBe(false);
    db.courseStaff.findUnique.mockResolvedValueOnce({ user: { email: "ta@gmail.com" } });
    expect(await removeCourseStaff("c1", "ta", ACTOR)).toBe(true);
    expect(db.courseStaff.delete).toHaveBeenCalledWith({ where: { courseId_userId: { courseId: "c1", userId: "ta" } } });
    expect(db.accountLog.create.mock.calls[0][0].data).toMatchObject({ action: "ta_removed" });
  });
});
