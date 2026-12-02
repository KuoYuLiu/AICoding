import { describe, expect, it } from "vitest";
import { getLanguage } from "@/lib/languages";
import { explainRunError } from "./index";

const python = getLanguage("python-3");
const traceback = (body: string) => `Traceback (most recent call last):\n  File "/tmp/main.py", line 3, in <module>\n    x = 1 / 0\n${body}`;

describe("explainRunError", () => {
  it("explains common Python exceptions with the line number", () => {
    expect(explainRunError(python, "runtime_error", traceback("ZeroDivisionError: division by zero"))).toEqual({
      title: "除以零",
      detail: expect.stringContaining("除以 0"),
      line: 3,
    });
    expect(explainRunError(python, "runtime_error", traceback("EOFError: EOF when reading a line"))?.title).toBe("讀不到更多輸入");
  });

  it("handles syntax errors, which have no traceback header", () => {
    const stderr = '  File "/tmp/main.py", line 2\n    for i in range(n)\n                     ^\nSyntaxError: expected \':\'';
    expect(explainRunError(python, "runtime_error", stderr)).toMatchObject({ title: "語法錯誤", line: 2 });
  });

  it("uses the last line in the student's file, not library files", () => {
    const stderr =
      'Traceback (most recent call last):\n  File "/tmp/main.py", line 5, in <module>\n  File "/usr/lib/python3.12/json/__init__.py", line 346, in loads\nValueError: bad';
    expect(explainRunError(python, "runtime_error", stderr)?.line).toBe(5);
  });

  it("falls back for unknown errors and explains limits", () => {
    expect(explainRunError(python, "runtime_error", "Killed")?.title).toBe("執行時發生錯誤");
    expect(explainRunError(python, "time_limit", "")?.title).toBe("執行超過時間限制");
    expect(explainRunError(python, "ok", "")).toBeNull();
  });
});

describe("explainRunError for compiled languages", () => {
  const c = getLanguage("c-gcc");
  const cpp = getLanguage("cpp-gpp");
  const java = getLanguage("java");

  it("points C and C++ compile errors at the first error line", () => {
    const stderr = "main.c: In function 'main':\nmain.c:3:1: error: expected ';' before 'scanf'\nmain.c:7:2: error: other";
    expect(explainRunError(c, "compile_error", stderr)).toMatchObject({ title: "編譯錯誤", line: 3 });
    expect(explainRunError(cpp, "compile_error", "main.cpp:2:13: error: 'cout' was not declared")).toMatchObject({ title: "編譯錯誤", line: 2 });
  });

  it("explains C crashes", () => {
    expect(explainRunError(c, "runtime_error", "Segmentation fault (SIGSEGV)")?.title).toBe("記憶體存取錯誤");
    expect(explainRunError(c, "runtime_error", "Runtime Error (SIGFPE)")?.title).toBe("除以零");
    expect(explainRunError(cpp, "runtime_error", "terminate called after throwing an instance of 'std::out_of_range'")?.title).toBe("索引超出範圍");
    expect(explainRunError(c, "runtime_error", "")?.title).toBe("執行時發生錯誤");
  });

  it("explains Java compile errors and exceptions with the line", () => {
    expect(explainRunError(java, "compile_error", "Main.java:4: error: ';' expected")).toMatchObject({ title: "編譯錯誤", line: 4 });
    expect(explainRunError(java, "compile_error", "Main.java:1: error: class Hello is public, should be declared in a file named Hello.java")?.title).toBe("類別名稱不對");
    const stderr = 'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 3\n\tat Main.main(Main.java:6)';
    expect(explainRunError(java, "runtime_error", stderr)).toMatchObject({ title: "索引超出範圍", line: 6 });
    expect(explainRunError(java, "runtime_error", 'Exception in thread "main" java.util.InputMismatchException\n\tat java.base/java.util.Scanner.throwFor(Scanner.java:947)\n\tat Main.main(Main.java:3)')).toMatchObject({ title: "輸入格式不符", line: 3 });
  });
});
