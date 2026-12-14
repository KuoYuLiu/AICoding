import { describe, expect, it } from "vitest";
import { BURST_CHARS, LARGE_INSERT_CHARS, SNIPPET_CHARS, TypingMonitor, insertedText } from "./paste-detect";

const typeOut = (monitor: TypingMonitor, text: string, start: number, msPerChar: number) =>
  [...text].map((char, index) => monitor.push({ at: start + index * msPerChar, text: char })).filter(Boolean);

describe("TypingMonitor", () => {
  it("flags text the browser says came from the clipboard or a drop", () => {
    expect(new TypingMonitor().push({ at: 0, text: "print(1)", fromClipboard: true })).toEqual({ kind: "paste", text: "print(1)", chars: 8 });
    expect(new TypingMonitor().push({ at: 0, text: "  ", fromClipboard: true })).toBeNull();
  });

  it("flags a large insertion and keeps only the start of it", () => {
    const monitor = new TypingMonitor();
    expect(monitor.push({ at: 0, text: "x".repeat(LARGE_INSERT_CHARS) })).toBeNull();
    const suspect = monitor.push({ at: 0, text: "y".repeat(500) });
    expect(suspect).toMatchObject({ kind: "large", chars: 500 });
    expect(suspect?.text).toHaveLength(SNIPPET_CHARS);
  });

  it("does not count the indentation the editor adds on Enter after a brace", () => {
    const monitor = new TypingMonitor();
    // Measured in Monaco: Enter between {} four blocks deep (Java/C) inserts 38 characters at once.
    for (const depth of [1, 2, 3, 4, 8]) {
      const indent = (level: number) => " ".repeat(4 * level);
      expect(monitor.push({ at: depth, text: `\n${indent(depth)}\n${indent(depth - 1)}` })).toBeNull();
    }
    expect(monitor.push({ at: 10, text: "\t".repeat(40) })).toBeNull();
    // Visible text is still counted, whatever whitespace is around it.
    expect(monitor.push({ at: 20, text: `\n${" ".repeat(16)}${"x".repeat(LARGE_INSERT_CHARS + 1)}` })).toMatchObject({ kind: "large" });
  });

  it("lets a fast typist through but flags text 'typed' faster than any hand", () => {
    const code = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total = total + i\nprint(total)";
    // About 12 characters a second: very fast, still human.
    expect(typeOut(new TypingMonitor(), code, 0, 80)).toEqual([]);
    // An extension typing the clipboard: a character every 5 ms.
    const flagged = typeOut(new TypingMonitor(), code, 0, 5);
    expect(flagged).toHaveLength(1);
    expect(flagged[0]).toMatchObject({ kind: "burst", chars: BURST_CHARS + 1 });
    expect(code.startsWith(flagged[0]?.text ?? "-")).toBe(true);
  });

  it("does not flag a held-down key or word completions", () => {
    expect(typeOut(new TypingMonitor(), " ".repeat(100), 0, 30)).toEqual([]);
    expect(typeOut(new TypingMonitor(), "=".repeat(100), 0, 30)).toEqual([]);
    const monitor = new TypingMonitor();
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => monitor.push({ at: i * 50, text: "range(" }))).toEqual(Array(10).fill(null));
  });
});

describe("insertedText", () => {
  it("finds what was inserted between two values", () => {
    expect(insertedText("我想", "我想用迴圈")).toBe("用迴圈");
    expect(insertedText("ab", "aXYb")).toBe("XY");
    expect(insertedText("long draft", "")).toBe("");
    expect(insertedText("", "a")).toBe("a");
  });
});
