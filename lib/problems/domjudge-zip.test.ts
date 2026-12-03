import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { readDomjudgeZip, ZIP_LIMITS } from "./domjudge-zip";

const zip = (files: Record<string, string>) => zipSync(Object.fromEntries(Object.entries(files).map(([name, content]) => [name, strToU8(content)])));

describe("readDomjudgeZip", () => {
  it("reads a zipped problem folder into a draft", async () => {
    const result = await readDomjudgeZip(
      zip({
        "hello/problem.yaml": "name:\n  en: Sum\n  zh: 加總\nlimits:\n  time_multiplier: 2\n",
        "hello/statement/problem.en.md": "English",
        "hello/statement/problem.zh.md": "﻿輸入 n，輸出總和。\r\n",
        "hello/data/sample/1.in": "3\r\n",
        "hello/data/sample/1.ans": "6\n",
        "hello/data/secret/10.in": "10\n",
        "hello/data/secret/10.ans": "55\n",
        "hello/data/secret/2.in": "2\n",
        "hello/data/secret/2.ans": "3\n",
        "hello/submissions/accepted/sol.py": "n = int(input())\nprint(n * (n + 1) // 2)\n",
        "__MACOSX/hello/._problem.yaml": "junk",
      }),
      "hello.zip",
    );
    expect(result).toEqual({
      ok: true,
      notes: [],
      draft: {
        title: "Sum",
        languageId: "python-3",
        statement: "輸入 n，輸出總和。",
        variationHint: null,
        referenceSolution: "n = int(input())\nprint(n * (n + 1) // 2)\n",
        samples: [{ input: "3\n", output: "6\n" }],
        hidden: [
          { input: "2\n", output: "3\n" },
          { input: "10\n", output: "55\n" },
        ],
      },
    });
  });

  it("uses domjudge-problem.ini and HTML, and says what the teacher must fix", async () => {
    const result = await readDomjudgeZip(
      zip({
        "domjudge-problem.ini": "probid='A'\nname='最大值'\ntimelimit='1'\n",
        "problem.html": "<h1>找最大</h1><p>輸入 a &amp; b</p><script>x()</script>",
        "data/sample/01.in": "1 2\n",
        "data/sample/01.ans": "2\n",
        "data/secret/01.in": "5 3\n",
        "data/secret/02.in": "no answer\n",
        "data/secret/01.ans": "5\n",
        "submissions/accepted/sol.rb": "puts 1",
        "output_validators/check/check.cpp": "",
        "../evil.in": "x",
      }),
      "a.zip",
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.draft).toMatchObject({ title: "最大值", statement: "找最大\n\n輸入 a & b", referenceSolution: "", hidden: [{ input: "5 3\n", output: "5\n" }] });
    expect(result.notes.join("\n")).toContain("02.in 沒有對應的 .ans");
    expect(result.notes.join("\n")).toContain("由 HTML 轉成一般文字");
    expect(result.notes.join("\n")).toContain("沒有本平台支援的語言");
    expect(result.notes.join("\n")).toContain("output_validators");
  });

  it("formats a problemtools LaTeX statement into sections without the samples", async () => {
    const result = await readDomjudgeZip(
      zip({
        "problem.yaml": "name: Add Two\n",
        "problem_statement/problem.en.tex":
          "\\problemname{Add Two}\n% comment\nGiven two integers, print their sum.\n\n\\section*{Input}\nOne line with two integers $a$ and $b$.\n\n\\section*{Output}\nPrint \\texttt{a+b}.\n\n\\section*{Constraints}\n$0 \\le a, b \\le 100$\n",
        "data/sample/1.in": "1 2\n",
        "data/sample/1.ans": "3\n",
        "data/secret/1.in": "5 3\n",
        "data/secret/1.ans": "8\n",
      }),
      "add.zip",
    );
    expect(result.ok && result.draft.statement).toBe(
      "## 題目敘述\n\nGiven two integers, print their sum.\n\n## 解題限制\n\n$0 \\le a, b \\le 100$\n\n## 輸入說明\n\nOne line with two integers $a$ and $b$.\n\n## 輸出說明\n\nPrint a+b.",
    );
    expect(result.ok && result.notes.join("\n")).toContain("LaTeX");
  });

  it("takes the language from the accepted solution's extension", async () => {
    const base = { "data/sample/1.in": "1", "data/sample/1.ans": "1", "data/secret/1.in": "2", "data/secret/1.ans": "2" };
    for (const [file, id] of [["a.c", "c-gcc"], ["a.cpp", "cpp-gpp"], ["Main.java", "java"]]) {
      const result = await readDomjudgeZip(zip({ ...base, [`submissions/accepted/${file}`]: "code" }), "x.zip");
      expect(result.ok && result.draft.languageId).toBe(id);
    }
  });

  it("keeps the form's limits and falls back to the file name", async () => {
    const files: Record<string, string> = { "data/sample/1.in": "1", "data/sample/1.ans": "1" };
    for (let i = 1; i <= 32; i++) Object.assign(files, { [`data/secret/${i}.in`]: `${i}`, [`data/secret/${i}.ans`]: `${i}` });
    const result = await readDomjudgeZip(zip(files), "第三題.zip");
    expect(result.ok && result.draft.title).toBe("第三題");
    expect(result.ok && result.draft.hidden.length).toBe(30);
    expect(result.ok && result.notes).toEqual(expect.arrayContaining(["隱藏測資有 32 筆，只保留前 30 筆。", "壓縮檔裡沒有題目說明（.md、.html、.pdf 或 .tex），請自己輸入。"]));
  });

  it("refuses what is not a usable package", async () => {
    expect(await readDomjudgeZip(strToU8("hello"), "x.zip")).toEqual({ ok: false, error: "這不是 zip 檔" });
    expect(await readDomjudgeZip(new Uint8Array([0x50, 0x4b, 1, 2, 3]), "x.zip")).toMatchObject({ ok: false, error: expect.stringContaining("無法解開") });
    expect(await readDomjudgeZip(zip({ "readme.txt": "hi" }), "x.zip")).toMatchObject({ ok: false, error: expect.stringContaining("找不到 data/sample") });
    const many: Record<string, string> = {};
    for (let i = 0; i <= ZIP_LIMITS.entries; i++) many[`f${i}.txt`] = "";
    expect(await readDomjudgeZip(zip(many), "x.zip")).toMatchObject({ ok: false, error: expect.stringContaining("太大") });
    expect(await readDomjudgeZip(new Uint8Array(ZIP_LIMITS.zipBytes + 1), "x.zip")).toMatchObject({ ok: false, error: "壓縮檔最大 10 MB" });
  });
});
