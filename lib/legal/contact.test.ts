import { describe, expect, it } from "vitest";
import { contactEmail } from "./contact";

describe("contactEmail", () => {
  it("returns a trimmed address", () => {
    expect(contactEmail({ CONTACT_EMAIL: " admin@example.com " })).toBe("admin@example.com");
  });

  it("ignores a missing or malformed value", () => {
    expect(contactEmail({})).toBeNull();
    expect(contactEmail({ CONTACT_EMAIL: "" })).toBeNull();
    expect(contactEmail({ CONTACT_EMAIL: "not an email" })).toBeNull();
  });
});
