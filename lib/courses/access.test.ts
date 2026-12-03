import { describe, expect, it } from "vitest";
import { accessFor, COURSE_PERMISSIONS, courseScope } from "./access";

describe("course access", () => {
  it("gives the owner full access and assistants grading only", () => {
    expect(accessFor({ id: "t1", role: "TEACHER" }, "t1")).toBe("OWNER");
    expect(accessFor({ id: "a1", role: "ADMIN" }, "a1")).toBe("OWNER");
    // Administrators manage every teacher's courses.
    expect(accessFor({ id: "a1", role: "ADMIN" }, "t1")).toBe("OWNER");
    expect(accessFor({ id: "ta", role: "TA" }, "t1")).toBe("TA");
    // A teacher added as an assistant to someone else's course.
    expect(accessFor({ id: "t2", role: "TEACHER" }, "t1")).toBe("TA");
    // An administrator viewing as an assistant gets assistant access on their own course.
    expect(accessFor({ id: "a1", role: "TA" }, "a1")).toBe("TA");
    expect(COURSE_PERMISSIONS.TA).toEqual({ manage: false, review: true, publish: false, unlock: false, export: true });
    expect(Object.values(COURSE_PERMISSIONS.OWNER).every(Boolean)).toBe(true);
  });

  it("scopes queries to owned and assisted courses, and every course for an administrator", () => {
    expect(courseScope({ id: "u1", role: "TEACHER" })).toEqual({ OR: [{ ownerId: "u1" }, { staff: { some: { userId: "u1" } } }] });
    expect(courseScope({ id: "u1", role: "TA" })).toEqual({ OR: [{ ownerId: "u1" }, { staff: { some: { userId: "u1" } } }] });
    expect(courseScope({ id: "a1", role: "ADMIN" })).toEqual({});
  });
});
