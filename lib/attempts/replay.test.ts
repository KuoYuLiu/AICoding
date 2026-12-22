import { describe, expect, it } from "vitest";
import { applyStep, buildReplay, checkpoints, codeAt, playbackTimes, typingStats, type StoredEdit } from "./replay";

const T0 = new Date("2026-12-10T02:00:00Z").getTime();
function edit(seconds: number, offset: number | null, deleted: number, text: string | null, extra: Partial<StoredEdit> = {}): StoredEdit {
  return { createdAt: new Date(T0 + seconds * 1000), insertedChars: text?.length ?? 0, deletedChars: deleted, kind: "edit", flagged: false, source: "editor", offset, text, ...extra };
}

const typing = [edit(0, 0, 0, "p"), edit(1, 1, 0, "r"), edit(2, 2, 0, "x"), edit(3, 2, 1, ""), edit(4, 2, 0, "int()"), edit(300, 7, 0, "\n")];

describe("applyStep", () => {
  it("deletes then inserts at the offset", () => {
    expect(applyStep("print(1)", { o: 6, d: 1, x: "n" })).toBe("print(n)");
    expect(applyStep("ab", { o: 99, d: 0, x: "c" })).toBe("abc");
  });
});

describe("buildReplay", () => {
  it("rebuilds the code step by step and checks it against the final code", () => {
    const replay = buildReplay(typing, "print()\n");
    expect(replay).toMatchObject({ status: "ok", matches: true });
    if (replay.status !== "ok") return;
    expect(replay.steps.map((step) => step.t)).toEqual([0, 1000, 2000, 3000, 4000, 300_000]);
    expect(buildReplay(typing, "print(n)\n")).toMatchObject({ status: "ok", matches: false });
  });

  it("starts from the problem's starter code", () => {
    const replay = buildReplay([edit(0, 4, 1, "2")], "x = 2\n", "x = 1\n");
    expect(replay).toMatchObject({ status: "ok", matches: true });
    if (replay.status !== "ok") return;
    const marks = checkpoints(replay.steps, 200, "x = 1\n");
    expect(codeAt(replay.steps, marks, 0)).toBe("x = 1\n");
    expect(codeAt(replay.steps, marks, 1)).toBe("x = 2\n");
  });

  it("applies several changes of one moment in the saved order (end of the code first)", () => {
    const multi = [edit(0, 0, 0, "a\nb"), edit(1, 3, 0, "!"), edit(1, 1, 0, "!")];
    expect(buildReplay(multi, "a!\nb!")).toMatchObject({ status: "ok", matches: true });
  });

  it("leaves out the chat and empty records, and cannot replay records from before offsets existed", () => {
    expect(buildReplay([edit(0, null, 0, null, { source: "chat", insertedChars: 40 })], "")).toEqual({ status: "none" });
    expect(buildReplay([edit(0, null, 0, null, { insertedChars: 1 }), ...typing], "")).toEqual({ status: "partial" });
    // The paste guard's own record (nothing inserted, no offset) does not count.
    expect(buildReplay([...typing, edit(5, null, 0, null)], "print()\n")).toMatchObject({ status: "ok", matches: true });
  });
});

describe("checkpoints and codeAt", () => {
  it("gives the code after any number of steps", () => {
    const replay = buildReplay(typing, "print()\n");
    if (replay.status !== "ok") throw new Error("no replay");
    const marks = checkpoints(replay.steps, 2);
    expect(marks).toEqual(["", "pr", "pr", "print()\n"]);
    expect([0, 1, 3, 4, 5, 6].map((count) => codeAt(replay.steps, marks, count, 2))).toEqual(["", "p", "prx", "pr", "print()", "print()\n"]);
  });
});

describe("playbackTimes", () => {
  it("shortens long pauses", () => {
    const replay = buildReplay(typing, "print()\n");
    if (replay.status !== "ok") throw new Error("no replay");
    expect(playbackTimes(replay.steps)).toEqual([0, 1000, 2000, 3000, 4000, 6000]);
  });
});

describe("typingStats", () => {
  it("counts typing, deleting, undoing, pauses and speed", () => {
    const stats = typingStats([...typing, edit(301, 7, 1, "", { kind: "undo" }), edit(302, 0, 0, "x".repeat(80), { flagged: true })]);
    expect(stats).toMatchObject({ typingEdits: 6, typedChars: 9, deletions: 1, deletedChars: 1, undos: 1, flagged: 1, longestPauseMs: 296_000 });
    expect(stats.longPauses).toEqual([{ at: 4000, ms: 296_000 }]);
    // 6 seconds of typing: too short for a speed.
    expect(stats.charsPerMinute).toBeNull();
  });

  it("works from the counts of old records", () => {
    const old = Array.from({ length: 61 }, (_, index) => edit(index, null, 0, null, { insertedChars: 2 }));
    expect(typingStats(old)).toMatchObject({ typingEdits: 61, typedChars: 122, charsPerMinute: 122, activeMinutes: 1 });
  });
});
