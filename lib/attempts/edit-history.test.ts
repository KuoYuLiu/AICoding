import { describe, expect, it } from "vitest";
import { LARGE_INSERT_CHARS, MAX_CODE_CHARS, clampEditTime, isFlaggedEdit, parseAutosavePayload } from "./edit-history";

describe("isFlaggedEdit", () => {
  it("flags only large insertions made by typing or input, not undo/redo", () => {
    expect(isFlaggedEdit({ inserted: LARGE_INSERT_CHARS, kind: "edit" })).toBe(false);
    expect(isFlaggedEdit({ inserted: LARGE_INSERT_CHARS + 1, kind: "edit" })).toBe(true);
    expect(isFlaggedEdit({ inserted: 500, kind: "undo" })).toBe(false);
    expect(isFlaggedEdit({ inserted: 500, kind: "redo" })).toBe(false);
    // The page putting the code back after an anomaly is not the student pasting.
    expect(isFlaggedEdit({ inserted: 500, kind: "revert" })).toBe(false);
    expect(parseAutosavePayload({ code: "x", edits: [{ at: 1, inserted: 1, deleted: 40, kind: "revert", offset: 0, insert: "x" }] })?.edits[0].kind).toBe("revert");
  });

  it("does not count the indentation the editor adds after Enter", () => {
    const enter = `\n${" ".repeat(20)}\n${" ".repeat(16)}`;
    expect(isFlaggedEdit({ inserted: enter.length, kind: "edit", insert: enter })).toBe(false);
    const code = `\n    ${"x".repeat(LARGE_INSERT_CHARS + 1)}`;
    expect(isFlaggedEdit({ inserted: code.length, kind: "edit", insert: code })).toBe(true);
    // Text that does not match the reported size (cut or forged) falls back to the size.
    expect(isFlaggedEdit({ inserted: 500, kind: "edit", insert: " " })).toBe(true);
  });

  it("flags what the browser's paste detector marked, whatever its size", () => {
    expect(isFlaggedEdit({ inserted: 1, kind: "edit", suspect: "burst" })).toBe(true);
    expect(isFlaggedEdit({ inserted: 0, kind: "edit", suspect: "paste" })).toBe(true);
    expect(isFlaggedEdit({ inserted: 1, kind: "undo", suspect: "burst" })).toBe(false);
  });
});

describe("parseAutosavePayload", () => {
  const edit = { at: 1_700_000_000_000, inserted: 1, deleted: 0, kind: "edit" };

  it("keeps where a change happened and what it put there, for the replay", () => {
    const typed = { ...edit, offset: 4, insert: "x" };
    expect(parseAutosavePayload({ code: "n = x", edits: [typed] })?.edits[0]).toEqual(typed);
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, offset: 0, insert: "y".repeat(20_000) }] })?.edits[0].insert).toHaveLength(10_000);
    // One without the other is dropped; a bad one refuses the body.
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, offset: 3 }] })?.edits[0]).toEqual(edit);
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, offset: -1, insert: "x" }] })).toBeNull();
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, offset: 1, insert: 5 }] })).toBeNull();
  });

  it("accepts a well-formed body", () => {
    expect(parseAutosavePayload({ code: "n = 1", edits: [edit] })).toEqual({ code: "n = 1", edits: [edit] });
    expect(parseAutosavePayload({ code: "", edits: [] })).toEqual({ code: "", edits: [] });
  });

  it("keeps the detector's mark and at most 200 characters of the flagged text", () => {
    const flagged = { ...edit, suspect: "large", text: "x".repeat(500) };
    expect(parseAutosavePayload({ code: "", edits: [flagged] })?.edits[0]).toEqual({ ...edit, suspect: "large", text: "x".repeat(200) });
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, suspect: "typed" }] })).toBeNull();
    expect(parseAutosavePayload({ code: "", edits: [{ ...edit, suspect: "paste", text: 3 }] })).toBeNull();
  });

  it("rejects malformed bodies", () => {
    expect(parseAutosavePayload(null)).toBeNull();
    expect(parseAutosavePayload({ code: 1, edits: [] })).toBeNull();
    expect(parseAutosavePayload({ code: "x" })).toBeNull();
    expect(parseAutosavePayload({ code: "x", edits: [{ ...edit, inserted: -1 }] })).toBeNull();
    expect(parseAutosavePayload({ code: "x", edits: [{ ...edit, inserted: 1.5 }] })).toBeNull();
    expect(parseAutosavePayload({ code: "x", edits: [{ ...edit, kind: "paste" }] })).toBeNull();
    expect(parseAutosavePayload({ code: "x", edits: [{ ...edit, at: "now" }] })).toBeNull();
  });

  it("rejects oversized code or edit batches", () => {
    expect(parseAutosavePayload({ code: "x".repeat(MAX_CODE_CHARS + 1), edits: [] })).toBeNull();
    expect(parseAutosavePayload({ code: "x", edits: Array.from({ length: 1001 }, () => edit) })).toBeNull();
  });
});

describe("clampEditTime", () => {
  const now = Date.UTC(2026, 10, 27, 12);
  it("keeps plausible times and clamps the rest", () => {
    expect(clampEditTime(now - 1000, now).getTime()).toBe(now - 1000);
    expect(clampEditTime(now + 60_000, now).getTime()).toBe(now);
    expect(clampEditTime(0, now).getTime()).toBe(now - 24 * 60 * 60 * 1000);
  });
});
