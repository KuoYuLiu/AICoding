import { describe, expect, it } from "vitest";
import { effectiveRole, homeFor } from "./view-as";

describe("effectiveRole", () => {
  it("lets an administrator look at the site as another role", () => {
    expect(effectiveRole("ADMIN", "TA")).toEqual({ role: "TA", viewingAs: "TA" });
    expect(effectiveRole("ADMIN", "STUDENT")).toEqual({ role: "STUDENT", viewingAs: "STUDENT" });
    expect(effectiveRole("ADMIN", undefined)).toEqual({ role: "ADMIN", viewingAs: null });
  });

  it("ignores the cookie for everyone else and for unknown values", () => {
    expect(effectiveRole("TEACHER", "TA")).toEqual({ role: "TEACHER", viewingAs: null });
    expect(effectiveRole("STUDENT", "TEACHER")).toEqual({ role: "STUDENT", viewingAs: null });
    expect(effectiveRole("TA", "ADMIN")).toEqual({ role: "TA", viewingAs: null });
    expect(effectiveRole("ADMIN", "ADMIN")).toEqual({ role: "ADMIN", viewingAs: null });
    expect(effectiveRole("ADMIN", "root")).toEqual({ role: "ADMIN", viewingAs: null });
  });
});

describe("homeFor", () => {
  it("sends each role to its first page", () => {
    expect(homeFor("STUDENT")).toBe("/");
    expect(homeFor("TA")).toBe("/teacher/courses");
    expect(homeFor("TEACHER")).toBe("/teacher/courses");
    expect(homeFor("ADMIN")).toBe("/teacher/courses");
  });
});
