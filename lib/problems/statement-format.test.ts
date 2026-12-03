import { describe, expect, it } from "vitest";
import { formatStatement, htmlToText, latexToText } from "./statement-format";

describe("formatStatement", () => {
  it("splits PDF text into sections, keeps limits together and drops the samples", () => {
    const pdf = [
      "從 1 加到 n",
      "Time limit: 1 second",
      "Memory limit: 256 MB",
      "給你一個正整數 n，",
      "請算出 1 + 2 + … + n。",
      "Input",
      "輸入只有一行，一個整數 n。",
      "Output",
      "輸出總和。",
      "Sample Input 1",
      "3",
      "Sample Output 1",
      "6",
      "Constraints",
      "1 ≤ n ≤ 100000",
    ].join("\n");
    expect(formatStatement(pdf, "從 1 加到 n")).toBe(
      [
        "## 題目敘述\n\n給你一個正整數 n，請算出 1 + 2 + … + n。",
        "## 解題限制\n\nTime limit: 1 second\n\nMemory limit: 256 MB\n\n1 ≤ n ≤ 100000",
        "## 輸入說明\n\n輸入只有一行，一個整數 n。",
        "## 輸出說明\n\n輸出總和。",
      ].join("\n\n"),
    );
  });

  it("recognises Chinese, Markdown and inline headings", () => {
    const markdown = "# 最大值\n\n### 題目描述\n找出最大的數。\n\n**輸入格式：**\n兩個整數。\n\n輸出說明：印出較大的數。\n\n## 範例輸入 1\n```\n1 2\n```\n## 範例輸出 1\n```\n2\n```\n\n## 提示\n可以用 max。";
    expect(formatStatement(markdown, "最大值")).toBe(
      "## 題目敘述\n\n找出最大的數。\n\n## 輸入說明\n\n兩個整數。\n\n## 輸出說明\n\n印出較大的數。\n\n## 提示\n\n可以用 max。",
    );
  });

  it("does not treat lines inside a code block as headings", () => {
    expect(formatStatement("## Input\n```\nInput\n```\n## Output\n一行")).toBe("## 輸入說明\n\n```\nInput\n```\n\n## 輸出說明\n\n一行");
  });

  it("leaves a statement without headings as it was", () => {
    expect(formatStatement("輸入 n，輸出總和。\n多寫一行。")).toBe("輸入 n，輸出總和。\n多寫一行。");
  });
});

describe("htmlToText", () => {
  it("puts headings on their own lines and drops problemtools sample tables", () => {
    const html = '<h1>A</h1><p>Text <b>bold</b></p><h2>Input</h2><p>n</p><table class="sample"><tr><td>1</td></tr></table><h2>Output</h2><p>n&lt;2</p>';
    expect(formatStatement(htmlToText(html), "A")).toBe("## 題目敘述\n\nText bold\n\n## 輸入說明\n\nn\n\n## 輸出說明\n\nn<2");
  });
});

describe("latexToText", () => {
  it("turns section commands into heading lines and removes sample tables", () => {
    expect(latexToText("\\problemname{X}\nHi\n\\section*{Input}\nn\n\\sampletable{1.in}{1.ans}\n\\begin{itemize}\n\\item a\n\\end{itemize}")).toBe("Hi\n\nInput\n\nn\n\n\\item a");
  });
});

describe("formatStatement on a PDF with banner lines", () => {
  it("drops the banner and both titles, finds compound headings and rejoins wrapped Chinese lines", () => {
    const pdf = [
      "Python 生活應用練習題 | 數值・字串・串列 1",
      "PYTHON / EVERYDAY PROBLEMS",
      "好友聚餐分帳",
      "Split the Bill",
      "幾位朋友聚餐，請算出每人應付",
      "多少錢。",
      "計算規則與解題限制",
      "每人付款",
      "差不超過 1 元。",
      "輸入說明",
      "第一行是人數。",
    ].join("\n");
    expect(formatStatement(pdf, "好友聚餐分帳")).toBe(
      "## 題目敘述\n\n幾位朋友聚餐，請算出每人應付多少錢。\n\n## 解題限制\n\n每人付款差不超過 1 元。\n\n## 輸入說明\n\n第一行是人數。",
    );
    expect(formatStatement(pdf, "Split the Bill")).toContain("## 題目敘述\n\n幾位朋友聚餐");
  });

  it("shows lines after sentence punctuation on their own, and leaves code blocks alone", () => {
    expect(formatStatement("## 輸入說明\n第一行。\n第二行\n```\n中\n文\n```")).toBe("## 輸入說明\n\n第一行。\n\n第二行\n```\n中\n文\n```");
  });
});

describe("formatStatement on limits and mixed wraps", () => {
  it("keeps the label of a Chinese time limit line", () => {
    expect(formatStatement("題目。\n時間限制：2 秒\n記憶體限制：256 MiB\n輸入說明\n一行。")).toBe(
      "## 題目敘述\n\n題目。\n\n## 解題限制\n\n時間限制：2 秒\n\n記憶體限制：256 MiB\n\n## 輸入說明\n\n一行。",
    );
  });

  it("rejoins Chinese lines wrapped before a number or after a comma, but not list items", () => {
    expect(formatStatement("## 題目敘述\n代表 b 人各付\nq+1 元；\n若小於 0\n則補足。\n- 第一點\n- 第二點")).toBe(
      "## 題目敘述\n\n代表 b 人各付 q+1 元；若小於 0 則補足。\n\n- 第一點\n- 第二點",
    );
  });
});
