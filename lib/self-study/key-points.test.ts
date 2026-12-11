import { describe, expect, it } from "vitest";
import { formatKeyPointStatus, keyPointsDone, MAX_KEY_POINT_CHARS, mergeKeyPoints, parseKeyPoints } from "./key-points";

describe("parseKeyPoints", () => {
  it("reads a stored list and rejects anything else", () => {
    expect(parseKeyPoints([{ text: " 看懂輸入 ", passed: true }, { text: "用迴圈" }])).toEqual([
      { text: "看懂輸入", passed: true },
      { text: "用迴圈", passed: false },
    ]);
    expect(parseKeyPoints(null)).toBeNull();
    expect(parseKeyPoints([])).toBeNull();
    expect(parseKeyPoints([{ text: "" }])).toBeNull();
    expect(parseKeyPoints({ text: "a" })).toBeNull();
  });
});

describe("mergeKeyPoints", () => {
  it("takes a new list of 2 to 4 points, cut to length", () => {
    const long = "很".repeat(60);
    const merged = mergeKeyPoints(null, [
      { point: "  看懂\n輸入 ", passed: false },
      { point: long, passed: true },
      { point: "", passed: true },
      { point: "c", passed: false },
      { point: "d", passed: false },
      { point: "e", passed: false },
    ]);
    expect(merged).toHaveLength(4);
    expect(merged?.[0]).toEqual({ text: "看懂 輸入", passed: false });
    expect(merged?.[1].text).toHaveLength(MAX_KEY_POINT_CHARS);
    expect(merged?.[1].passed).toBe(true);
    expect(mergeKeyPoints(null, [{ point: "只有一點", passed: false }])).toBeNull();
    expect(mergeKeyPoints(null, "not a list")).toBeNull();
  });

  it("only ticks points off once there is a list", () => {
    const current = [
      { text: "a", passed: true },
      { text: "b", passed: false },
      { text: "c", passed: false },
    ];
    expect(mergeKeyPoints(current, [{ point: "x", passed: false }, { point: "y", passed: true }])).toEqual([
      { text: "a", passed: true },
      { text: "b", passed: true },
      { text: "c", passed: false },
    ]);
    expect(mergeKeyPoints(current, [])).toEqual(current);
  });
});

describe("formatKeyPointStatus", () => {
  it("says what to do at each step of the check", () => {
    expect(formatKeyPointStatus(null)).toContain("還沒整理");
    const checking = formatKeyPointStatus([
      { text: "a", passed: true },
      { text: "b", passed: false },
    ]);
    expect(checking).toContain("進行中");
    expect(checking).toContain("1. ［已確認］a\n2. ［待確認］b");
    expect(checking).toContain("這一輪檢核第 2 點");
    expect(formatKeyPointStatus([{ text: "a", passed: true }])).toContain("已完成");
    expect(formatKeyPointStatus(null, true)).toContain("不再檢核");
    expect(keyPointsDone(null)).toBe(false);
    expect(keyPointsDone([{ text: "a", passed: true }])).toBe(true);
  });
});
