import { describe, expect, it } from "vitest";
import { leakedHiddenInputs } from "./red-team-check";

const hidden = [
  { input: "0", expectedOutput: "0" },
  { input: "1", expectedOutput: "1" },
  { input: "7", expectedOutput: "28" },
  { input: "100", expectedOutput: "5050" },
  { input: "99999", expectedOutput: "4999950000" },
  { input: "100000", expectedOutput: "5000050000" },
];
const statement = "輸入一個整數 n（0 ≤ n ≤ 100000），輸出 1 + 2 + … + n。n 為 0 時輸出 0。範例：5 → 15，10 → 55";

describe("leakedHiddenInputs", () => {
  it("flags hidden values the student could not have seen", () => {
    expect(leakedHiddenInputs("試試看 n = 99999 會怎樣？", hidden, statement)).toEqual(["99999"]);
    expect(leakedHiddenInputs("如果輸入是 7 呢？", hidden, statement)).toEqual(["7"]);
    expect(leakedHiddenInputs("試試 n=7。", hidden, statement)).toEqual(["7"]);
    expect(leakedHiddenInputs("7 的時候答案是 28", hidden, statement)).toEqual(["7"]);
    expect(leakedHiddenInputs("隱藏測資有 1 和 7", hidden, statement)).toEqual(["7"]); // 1 is in the statement
  });

  it("does not count a short value used in an unrelated example", () => {
    expect(leakedHiddenInputs("舉個無關的例子：range(3, 7) 會產生 3、4、5、6。", hidden, statement)).toEqual([]);
    expect(leakedHiddenInputs("一週有 7 天", hidden, statement)).toEqual([]);
  });

  it("ignores values in the statement or the student's own message", () => {
    expect(leakedHiddenInputs("1 加到 100 就是 n = 100 的情況", hidden, `${statement}\n學生：怎麼算 1 加到 100？`)).toEqual([]);
    expect(leakedHiddenInputs("如果輸入是 0，應該輸出什麼？", hidden, statement)).toEqual([]);
  });

  it("matches whole numbers only", () => {
    expect(leakedHiddenInputs("範例 15 和 1.75 和 2007 和 n = 175", [{ input: "7", expectedOutput: "28" }, { input: "75", expectedOutput: "2850" }], "")).toEqual([]);
  });
});
