import { describe, expect, it } from "vitest";
import { anomalyStart, HISTORY_KEEP_MS, HISTORY_MAX, SnapshotHistory, textChange } from "./revert";
import { applyStep } from "./replay";
import { BURST_WINDOW_MS } from "./paste-detect";

describe("SnapshotHistory", () => {
  it("gives the value as it was at a moment", () => {
    const history = new SnapshotHistory("a", 0);
    history.push(1_000, "ab");
    history.push(2_000, "abc");
    expect(history.valueAt(999)).toBe("a");
    expect(history.valueAt(1_000)).toBe("ab");
    expect(history.valueAt(5_000)).toBe("abc");
    expect(history.latest).toBe("abc");
  });

  it("goes back to before a large insertion when read before it is added", () => {
    const history = new SnapshotHistory("x = 1\n", 0);
    history.push(10_000, "x = 1\ny");
    const at = 12_000;
    const before = history.valueAt(anomalyStart(at, "large"));
    history.push(at, "x = 1\ny = sum(range(1, n + 1))  # from somewhere else");
    expect(before).toBe("x = 1\ny");
  });

  it("goes back to before a burst of fast typing started", () => {
    const history = new SnapshotHistory("", 0);
    history.push(5_000, "print(");
    // 60+ characters arrive one or two at a time within the burst window.
    for (let index = 1; index <= 40; index += 1) history.push(10_000 + index * 40, `print(${"ab".repeat(index)}`);
    const at = 10_000 + 40 * 40;
    expect(anomalyStart(at, "burst")).toBe(at - BURST_WINDOW_MS);
    expect(history.valueAt(anomalyStart(at, "burst"))).toBe("print(");
  });

  it("keeps a bounded window, with the state it starts from", () => {
    const history = new SnapshotHistory("start", 0);
    history.push(1_000, "one");
    history.push(1_000 + HISTORY_KEEP_MS + 5_000, "two");
    // "one" is older than the window but is what the window starts from.
    expect(history.valueAt(2_000)).toBe("one");
    const many = new SnapshotHistory("", 0);
    for (let index = 1; index <= HISTORY_MAX + 50; index += 1) many.push(index, String(index));
    expect(many.valueAt(0)).toBe(String(51));
  });

  it("ignores repeated values and never lets time run backwards", () => {
    const history = new SnapshotHistory("a", 100);
    history.push(200, "a");
    history.push(50, "b");
    expect(history.valueAt(99)).toBe("a");
    expect(history.valueAt(100)).toBe("b");
  });
});

describe("textChange", () => {
  it("finds the smallest change, which replays to the new text", () => {
    const cases: [string, string][] = [
      ["n = int(input())\nprint(n)\n", "n = int(input())\n"],
      ["abc", "abXYc"],
      ["", "x"],
      ["same", "same"],
      ["aaaa", "aa"],
    ];
    for (const [before, after] of cases) {
      const change = textChange(before, after);
      expect(applyStep(before, { o: change.offset, d: change.deleted, x: change.insert })).toBe(after);
    }
    expect(textChange("n = 1\nprint(n)", "n = 1\n")).toEqual({ offset: 6, deleted: 8, insert: "" });
  });
});
