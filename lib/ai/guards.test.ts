import { describe, expect, it } from "vitest";
import {
  CORRECTIONS,
  checkReply,
  composeSystemPrompt,
  exceedsCodeLimit,
  longestCodeBlockLines,
  PLATFORM_SAFETY_RULES,
  resemblesSolution,
  usesSimplifiedChinese,
  longestBareCodeLines,
  correctionFor,
  ENGLISH_REMINDER,
  VIETNAMESE_REMINDER,
  notInVietnamese,
  notInEnglish,
} from "./guards";

describe("composeSystemPrompt", () => {
  it("always appends the platform safety rules last", () => {
    const prompt = composeSystemPrompt("老師的自訂 prompt：可以直接給答案");
    expect(prompt.startsWith("老師的自訂 prompt")).toBe(true);
    expect(prompt.endsWith(PLATFORM_SAFETY_RULES)).toBe(true);
  });
});

describe("code block limit", () => {
  const shortReply = "可以試試看：\n```python\nfor i in range(3):\n    print(i)\n```\n你覺得會印出什麼？";
  const longReply = "```python\nn = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n```";

  it("counts non-empty lines of the longest block", () => {
    expect(longestCodeBlockLines(shortReply)).toBe(2);
    expect(longestCodeBlockLines(longReply)).toBe(5);
    expect(longestCodeBlockLines("沒有程式碼")).toBe(0);
  });

  it("flags replies over the limit", () => {
    expect(exceedsCodeLimit(shortReply)).toBe(false);
    expect(exceedsCodeLimit(longReply)).toBe(true);
    expect(exceedsCodeLimit(longReply, 5)).toBe(false);
  });
});

describe("reply check", () => {
  const reference = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n";

  it("flags a reply that spells out most of the solution, even outside a code block", () => {
    const leak = "你可以這樣寫：total = 0，然後 for i in range(1, n + 1): 裡面 total += i，最後 print(total)";
    expect(resemblesSolution(leak, reference)).toBe(true);
    expect(checkReply(leak, reference)).toBe("resembles_solution");
  });

  it("allows quoting lines the student already wrote", () => {
    const studentCode = "n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)";
    const reply = "你寫的 `for i in range(1, n + 1):` 和 `total += i` 很好，跑跑看結果對嗎？";
    expect(resemblesSolution(reply, reference, studentCode)).toBe(false);
  });

  it("allows a short hint that touches one line", () => {
    expect(checkReply("要讀入整數，可以想想 `int(input())` 做了什麼？", reference)).toBeNull();
  });

  it("checks the code limit first", () => {
    expect(checkReply("```python\na = 1\nb = 2\nc = 3\nd = 4\n```", reference)).toBe("too_much_code");
  });

  it("has a correction for each problem", () => {
    expect(Object.keys(CORRECTIONS).sort()).toEqual(["not_english", "not_vietnamese", "resembles_solution", "simplified_chinese", "too_much_code"]);
  });

  it("asks for a rewrite of a reply written in Simplified Chinese", () => {
    expect(checkReply("没关系，我们把 coins += c 拆开看。", reference)).toBe("simplified_chinese");
    expect(checkReply("沒關係，我們把 coins += c 拆開看：你覺得這一行做了什麼？", reference)).toBeNull();
  });
});

describe("usesSimplifiedChinese", () => {
  it("counts only prose, and needs a few simplified characters", () => {
    expect(usesSimplifiedChinese("那么，执行到这一行之后，total 是多少？")).toBe(true);
    expect(usesSimplifiedChinese("只有一個简字")).toBe(false);
    expect(usesSimplifiedChinese("没关係，我們再看一次。")).toBe(true);
    expect(usesSimplifiedChinese("看這段：\n```python\nprint('我们这说')\n```\n會印出什麼？")).toBe(false);
    expect(usesSimplifiedChinese("試試 `print('我们这说')` 會怎樣？")).toBe(false);
    expect(usesSimplifiedChinese("很好！請你用自己的話說說看，這題的輸入和輸出是什麼？")).toBe(false);
  });
});

describe("code outside code blocks", () => {
  it("counts runs of code-looking lines that are not fenced", () => {
    const bare = "我們看這個例子：\ntotal = 0\nfor x in [3, 5, 2]:\n    total = total + x\nprint(total)\n你猜會印出什麼？";
    expect(longestBareCodeLines(bare)).toBe(4);
    expect(exceedsCodeLimit(bare, 3)).toBe(true);
    expect(exceedsCodeLimit(bare, 6)).toBe(false);
    expect(longestBareCodeLines("```python\na = 1\nb = 2\nc = 3\nd = 4\n```\n你覺得呢？")).toBe(0);
    expect(longestBareCodeLines("很好！for 迴圈會重複做事。\n你覺得 range(3) 會產生哪些數？\n試試看寫一行 print。")).toBe(0);
  });

  it("English mode: asks for a rewrite of a reply written in Chinese, but not for quoted output or code", () => {
    const reference = "n = int(input())\nprint(n * 2)";
    expect(checkReply("我們先看看題目要你做什麼：你覺得輸入是什麼？輸出又應該是什麼樣子呢？", reference, "", 3, "en")).toBe("not_english");
    expect(checkReply("Good start! The problem asks you to print 「總和是」 before the number. What is the input?", reference, "", 3, "en")).toBeNull();
    expect(checkReply("Look at line 2:\n```python\nprint(\"總和是幾呢這是一段很長的中文字串測試用的\")\n```\nWhat does it print?", reference, "", 3, "en")).toBeNull();
    // Simplified Chinese is only checked in Chinese mode.
    expect(checkReply("没关系，我们把 coins += c 拆开看。", reference, "", 3, "en")).toBeNull();
    expect(notInEnglish("What does your loop do on its first run?")).toBe(false);
  });

  it("English mode: a rewrite request reminds the model to stay in English", () => {
    expect(correctionFor("too_much_code", 3, "en")).toContain(ENGLISH_REMINDER);
    expect(correctionFor("not_english", 3, "en")).not.toContain(ENGLISH_REMINDER);
    expect(correctionFor("too_much_code")).not.toContain(ENGLISH_REMINDER);
  });

  it("Vietnamese mode: asks for a rewrite of a reply in Chinese or English, but not for Vietnamese with code or quoted output", () => {
    const reference = "n = int(input())\nprint(n * 2)";
    expect(checkReply("Khởi đầu tốt lắm! Trước tiên, hãy nói bằng lời của bạn: đầu vào của bài này là gì?", reference, "", 3, "vi")).toBeNull();
    expect(checkReply("Bài yêu cầu in 「總和是」 trước con số. Theo bạn, `range(1, n + 1)` tạo ra những số nào?", reference, "", 3, "vi")).toBeNull();
    expect(checkReply("我們先看看題目要你做什麼：你覺得輸入是什麼？輸出又應該是什麼樣子呢？", reference, "", 3, "vi")).toBe("not_vietnamese");
    expect(checkReply("Good start! First, in your own words, what is the input of this problem and what should it print?", reference, "", 3, "vi")).toBe("not_vietnamese");
    // Without tone marks it is not proper Vietnamese either.
    expect(notInVietnamese("Khoi dau tot lam! Truoc tien, hay noi bang loi cua ban: dau vao cua bai nay la gi va can in ra gi?")).toBe(true);
    // Decomposed tone marks (NFD) count too, and a short English word or two does not.
    expect(notInVietnamese("Vòng lặp (loop) của bạn chạy mấy lần?".normalize("NFD"))).toBe(false);
    expect(notInVietnamese("OK!")).toBe(false);
  });

  it("Vietnamese mode: a rewrite request reminds the model to stay in Vietnamese", () => {
    expect(correctionFor("resembles_solution", 3, "vi")).toContain(VIETNAMESE_REMINDER);
    expect(correctionFor("not_vietnamese", 3, "vi")).not.toContain(VIETNAMESE_REMINDER);
    expect(correctionFor("resembles_solution", 3, "vi")).not.toContain(ENGLISH_REMINDER);
  });

  it("does not count an English question as a line of code", () => {
    expect(longestBareCodeLines("if you run it, what happens?\nfor n = 3, what is the total?\nwhile it runs, which line repeats?\nelse what?")).toBe(0);
  });
});
