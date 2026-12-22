import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { starterFromStatement } from "./starter-code";
import { dataDefinitions } from "./starter-data";

const statement = (slug: string) => readFileSync(`problems/${slug}/statement.md`, "utf8");

describe("data the statement spells out", () => {
  it("gives the whole Morse code table as a dictionary", () => {
    const code = starterFromStatement(statement("py-dicts-15"), "python-3");
    expect(code.startsWith("table = {\n")).toBe(true);
    const entries = [...code.matchAll(/"([A-Z])": "([.-]+)"/g)].map((match) => [match[1], match[2]]);
    expect(entries.map(([letter]) => letter).join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    // The same table as the reference solution's.
    const solution = readFileSync("problems/py-dicts-15/submissions/accepted/main.py", "utf8");
    for (const [letter, morse] of entries) expect(solution).toContain(`"${letter}": "${morse}"`);
  });

  it.each([
    ["py-dicts-01", "python-3", 'data = {"小明": "0912-111-222", "小華": "0933-444-555", "小美": "0988-777-666"}\n'],
    ["py-dicts-03", "python-3", 'table = {"蘋果": 30, "香蕉": 15, "芭樂": 25}\n'],
    ["py-exceptions-04", "python-3", 'price = {"tea": 30, "coffee": 55, "cake": 80}\n'],
    ["py-tuples-sets-10", "python-3", 'days = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")\n'],
    ["cpp-exceptions-09", "cpp-gpp", "int data[] = {10, 20, 30, 40, 50};\n"],
    // Illustrations, things to print and steps to do are not data.
    ["py-classes-20", "python-3", ""],
    ["py-recursion-13", "python-3", ""],
    ["py-conditionals-10", "python-3", ""],
    ["cpp-maps-18", "cpp-gpp", ""],
    ["py-input-07", "python-3", ""],
  ])("%s", (slug, languageId, expected) => {
    expect(starterFromStatement(statement(slug), languageId)).toBe(expected);
  });

  it("puts data in a class that compiles for Java and C#", () => {
    expect(starterFromStatement(statement("java-exceptions-09"), "java")).toBe(
      "public class Main {\n    static int[] data = {10, 20, 30, 40, 50};\n\n    public static void main(String[] args) {\n        \n    }\n}\n",
    );
    expect(starterFromStatement(statement("cs-exceptions-09"), "csharp")).toContain("class Program\n{\n    static int[] data = {10, 20, 30, 40, 50};");
  });

  it("gives two arrays in the same order in C", () => {
    const code = starterFromStatement(statement("c-comparison-logic-20"), "c-gcc");
    expect(code).toContain("char keys[] = {\n    'A', 'B', 'C'");
    expect(code).toContain("int values[] = {\n    10, 11, 12");
  });

  it("reads tables written one pair a line or as Markdown", () => {
    expect(dataDefinitions("代碼對照表：\n\n- A: .-\n- B: -...\n- C: -.-.\n", "python-3")).toEqual(['table = {"A": ".-", "B": "-...", "C": "-.-."}']);
    expect(dataDefinitions("商品的價目表：\n\n| 品名 | 價格 |\n| --- | ---: |\n| 茶 | 30 |\n| 咖啡 | 55 |\n| 蛋糕 | 80 |\n", "python-3")).toEqual(['table = {"茶": 30, "咖啡": 55, "蛋糕": 80}']);
  });

  it("keeps codes with leading zeros as text", () => {
    expect(dataDefinitions("區碼對照：台北 02、台中 04、高雄 07。", "python-3")).toEqual(['table = {"台北": "02", "台中": "04", "高雄": "07"}']);
  });

  it("does not take an expression for data", () => {
    expect(dataDefinitions("程式裡有 `pair = (a, b)`。", "python-3")).toEqual([]);
    expect(dataDefinitions("程式裡有字典 `d = {x: f(x), y: 2}`。", "python-3")).toEqual([]);
  });
});
