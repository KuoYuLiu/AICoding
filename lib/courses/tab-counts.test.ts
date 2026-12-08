import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  assignment: { count: vi.fn() },
  courseMaterial: { count: vi.fn() },
  courseStaff: { count: vi.fn() },
  attempt: { count: vi.fn(), findMany: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { countCourseTabs } from "./tab-counts";

beforeEach(() => vi.resetAllMocks());

describe("countCourseTabs", () => {
  it("counts each tab's items and the attempts waiting for the teacher without reading the lists", async () => {
    db.assignment.count.mockResolvedValue(3);
    db.courseMaterial.count.mockResolvedValue(2);
    db.courseStaff.count.mockResolvedValue(1);
    db.attempt.count.mockResolvedValue(4);
    db.attempt.findMany.mockResolvedValue([
      { courseId: "c1", grades: [{ status: "AI_GRADED" }] },
      { courseId: "c1", grades: [{ status: "PENDING" }] },
      { courseId: "c1", grades: [{ status: "PUBLISHED" }] },
      { courseId: "c1", grades: [] },
    ]);
    expect(await countCourseTabs("c1")).toEqual({ assignments: 3, materials: 2, staff: 1, finished: 4, waiting: 2 });
    expect(db.attempt.count).toHaveBeenCalledWith({ where: { courseId: "c1", status: { not: "IN_PROGRESS" }, reviewOfId: null } });
  });
});
