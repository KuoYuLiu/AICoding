import { describe, expect, it, vi } from "vitest";
import { bootstrapListsFromEnv, bootstrapRole, canTeach, isRole, isStaff, parseEmailList } from "./roles";

describe("parseEmailList", () => {
  it("splits, trims and lowercases", () => {
    expect([...parseEmailList(" Teacher@Gmail.com , other@school.edu.tw,,")]).toEqual(["teacher@gmail.com", "other@school.edu.tw"]);
  });

  it("returns an empty set when unset", () => {
    expect(parseEmailList(undefined).size).toBe(0);
  });
});

describe("role helpers", () => {
  it("knows which roles use the teacher pages and which can teach", () => {
    expect(["ADMIN", "TEACHER", "TA", "STUDENT"].map((role) => isRole(role) && isStaff(role))).toEqual([true, true, true, false]);
    expect(isRole("OWNER")).toBe(false);
    expect(canTeach("ADMIN")).toBe(true);
    expect(canTeach("TEACHER")).toBe(true);
    expect(canTeach("TA")).toBe(false);
  });
});

describe("bootstrapRole", () => {
  const lists = bootstrapListsFromEnv({ ADMIN_EMAILS: "boss@gmail.com", TEACHER_EMAILS: "Teacher@Gmail.com" });

  it("always makes ADMIN_EMAILS administrators", async () => {
    expect(await bootstrapRole("Boss@gmail.com", "STUDENT", lists, async () => true)).toBe("ADMIN");
    expect(await bootstrapRole("boss@gmail.com", "TA", lists, async () => true)).toBe("ADMIN");
  });

  it("makes a TEACHER_EMAILS account the first administrator while there is none", async () => {
    expect(await bootstrapRole("teacher@gmail.com", "TEACHER", lists, async () => false)).toBe("ADMIN");
    expect(await bootstrapRole("teacher@gmail.com", "STUDENT", lists, async () => false)).toBe("ADMIN");
  });

  it("otherwise only lifts students listed in TEACHER_EMAILS to teachers", async () => {
    expect(await bootstrapRole("teacher@gmail.com", "STUDENT", lists, async () => true)).toBe("TEACHER");
    // An administrator made this account an assistant: the environment does not undo it.
    expect(await bootstrapRole("teacher@gmail.com", "TA", lists, async () => true)).toBe("TA");
  });

  it("leaves everyone else alone without asking the database", async () => {
    const hasAdmin = vi.fn(async () => false);
    expect(await bootstrapRole("student@gmail.com", "STUDENT", lists, hasAdmin)).toBe("STUDENT");
    expect(await bootstrapRole("ta@gmail.com", "TA", lists, hasAdmin)).toBe("TA");
    expect(hasAdmin).not.toHaveBeenCalled();
  });
});
