import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadProblemPackage } from "./package";
import { isUntouched, starterFor, starterFromStatement } from "./starter-code";

const fence = (tag: string, code: string) => `\`\`\`${tag}\n${code}\n\`\`\``;

describe("starterFromStatement", () => {
  it("takes every code block in the problem's language, in order", () => {
    const statement = `## 題目敘述\n\n請完成類別：\n\n${fence("python", "class Dog:\n    # 名字\n    def __init__(self, name):\n        pass")}\n\n主程式：\n\n${fence("py", "dog = Dog(input())")}\n`;
    expect(starterFromStatement(statement, "python-3")).toBe("class Dog:\n    # 名字\n    def __init__(self, name):\n        pass\n\ndog = Dog(input())\n");
  });

  it("reads Windows line endings and keeps the first line's indentation", () => {
    expect(starterFromStatement("```java\r\n    int a;\r\n    int b;\r\n```\r\n", "java")).toBe("    int a;\n    int b;\n");
  });

  it("ignores blocks in another language, and samples, formats and hints", () => {
    expect(starterFromStatement(fence("java", "class A {}"), "python-3")).toBe("");
    expect(starterFromStatement(fence("text", "print(1)"), "python-3")).toBe("");
    for (const heading of ["輸入說明", "輸出說明", "提示", "範例"]) {
      expect(starterFromStatement(`## 題目敘述\n\n印出 n。\n\n## ${heading}\n\n${fence("python", "print(1)")}`, "python-3")).toBe("");
    }
  });

  it("takes a block without a language only when it looks like code", () => {
    expect(starterFromStatement(fence("", "def add(a, b):\n    return a - b"), "python-3")).toBe("def add(a, b):\n    return a - b\n");
    expect(starterFromStatement(fence("", "#include <stdio.h>\nint main(void) {\n}"), "c-gcc")).toContain("#include <stdio.h>");
    expect(starterFromStatement(fence("", "public class Main {\n}"), "java")).toBe("public class Main {\n}\n");
    expect(starterFromStatement(fence("", "+----+\n| Hi |\n+----+"), "python-3")).toBe("");
    expect(starterFromStatement(fence("", "  1\n 22\n333"), "c-gcc")).toBe("");
  });

  it("turns declarations given inline into code that compiles, types first", () => {
    const statement = "寫函式 `double area(const struct Rect *r)`，使用 `struct Rect { int w, h; }`，不要用 `int *p = a;` 或 `strlen(s)`。";
    expect(starterFromStatement(statement, "c-gcc")).toBe("struct Rect { int w, h; };\n\ndouble area(const struct Rect *r) {\n    \n}\n");
    expect(starterFromStatement("寫 `def add(a, b)` 與 `class Stack(list)`。", "python-3")).toBe("class Stack(list):\n    pass\n\ndef add(a, b):\n    pass\n");
    expect(starterFromStatement("寫方法 `int add(int a, int b)`。", "java")).toBe("");
  });

  it("does not repeat declarations when the statement also has a code block", () => {
    expect(starterFromStatement(`修正 \`int f(int x)\`：\n\n${fence("c", "int f(int x) { return x; }")}`, "c-gcc")).toBe("int f(int x) { return x; }\n");
  });
});

describe("starterFor", () => {
  const problem = { statement: fence("python", "x = 1"), languageId: "python-3" };
  it("prefers the author's code, and an empty one means an empty editor", () => {
    expect(starterFor({ ...problem, starterCode: null })).toBe("x = 1\n");
    expect(starterFor({ ...problem, starterCode: "y = 2\n" })).toBe("y = 2\n");
    expect(starterFor({ ...problem, starterCode: "" })).toBe("");
  });
});

describe("isUntouched", () => {
  it("is true for an empty editor or only the starter code", () => {
    expect(isUntouched(" \n", null)).toBe(true);
    expect(isUntouched("x = 1", "x = 1\n")).toBe(true);
    expect(isUntouched("x = 2", "x = 1\n")).toBe(false);
    expect(isUntouched("x = 2", null)).toBe(false);
  });
});

describe("built-in problems", () => {
  const load = (prefix: string) => readdirSync("problems").filter((name) => name.startsWith(prefix)).map((name) => loadProblemPackage(`problems/${name}`));

  it("gives the program to fix in every debugging problem that shows one", () => {
    const problems = load("py-debugging-").filter((problem) => problem.statement.includes("```python"));
    expect(problems.length).toBeGreaterThan(10);
    for (const problem of problems) expect(problem.statement, problem.slug).toContain(starterFor({ ...problem, starterCode: null }));
  });

  it("only gives C functions the reference solution defines too", () => {
    const given = load("c-").flatMap((problem) =>
      [...starterFor({ ...problem, starterCode: null }).matchAll(/(\w+)\s*\([^()]*\) \{$/gm)].map((match) => ({ problem, name: match[1] })),
    );
    expect(given.length).toBeGreaterThan(30);
    for (const { problem, name } of given) expect(problem.referenceSolution, problem.slug).toMatch(new RegExp(`\\b${name}\\s*\\(`));
  });
});
