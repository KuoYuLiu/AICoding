import { describe, expect, it } from "vitest";
import { WARNING_TITLES, warningText } from "./violation-text";

describe("warningText", () => {
  it("says what was counted, what was put back and how many are left", () => {
    expect(warningText({ kind: "paste", leaveCount: 1, leaveLimit: 3, reverted: true, noun: "考試" })).toBe(
      "已記錄第 1 次違規（上限 3 次）。疑似貼上的內容已移除，回到出現前的狀態。還可違規 2 次；達到 3 次時本題會鎖定，不能再作答與提交，並以 0 分計。",
    );
    expect(warningText({ kind: "blur", leaveCount: 2, leaveLimit: 3, reverted: false, noun: "作答" })).toBe(
      "已記錄第 2 次違規（上限 3 次）。作答畫面要一直保持在最前面。還可違規 1 次；達到 3 次時本題會鎖定，不能再作答與提交，並以 0 分計。",
    );
    expect(warningText({ kind: "automation", leaveCount: 3, leaveLimit: 3, reverted: true, noun: "考試" })).toBe("已記錄第 3 次違規（上限 3 次）。程式已回到異常發生前的狀態。");
    expect(WARNING_TITLES.hidden("考試")).toBe("你離開了考試畫面");
  });
});
