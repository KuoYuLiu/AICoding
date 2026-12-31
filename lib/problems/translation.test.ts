import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  problem: { findUnique: vi.fn() },
  problemTranslation: { upsert: vi.fn() },
  assignment: { findMany: vi.fn() },
  user: { findMany: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ getDb: () => db }));

import { literalText, translationProblem } from "./translation-check";
import { getTranslation, prepareAssignmentTranslations, savedTranslations, sourceHash } from "./translations";
import { buildTranslatorPrompt, FakeProblemTranslator, translateChecked, type ProblemTranslator } from "./translator";

const source = { title: "成績判定", statement: "## 題目敘述\n\n讀入分數 `score`（0 到 1,000），60 分以上印出「及格」。\n\n```python\nPASS = 60\n```" };
const good = { title: "Pass or fail", statement: "## Problem\n\nRead the score `score` (0 to 1000). If it is 60 or more, print 「及格」 (meaning: pass).\n\n```python\nPASS = 60\n```" };
const stored = (text = source, translations: unknown[] = []) => ({ ...text, translations, testCases: [{ input: "60\n", expectedOutput: "及格\n" }] });

beforeEach(() => vi.resetAllMocks());

describe("translationProblem", () => {
  const check = (statement: string, title = good.title) => translationProblem(source, { title, statement }, "en", ["及格"]);

  it("accepts a translation that keeps code, numbers and the text to print", () => {
    expect(check(good.statement)).toBeNull();
    expect(translationProblem(source, { title: "Xét kết quả", statement: good.statement.replace(/Read.*more, print/, "Nhập điểm `score` (từ 0 đến 1000). Nếu điểm từ 60 trở lên thì in ra") }, "vi", ["及格"])).toBeNull();
  });

  it.each([
    [good.statement.replace("`score`", "`points`"), "行內程式碼"],
    [good.statement.replace("PASS = 60", "PASS = 50"), "程式碼區塊"],
    [good.statement.replace("「及格」 (meaning: pass)", "pass"), "及格"],
    [good.statement.replace("1000", "100"), "1000"],
    [source.statement, "沒有完整翻譯"],
    ["", "空的"],
  ])("refuses a changed or missing part (%#)", (statement, reason) => {
    const text = statement === source.statement ? `${statement}\n\n${"這一段還是中文沒有翻譯。".repeat(3)}` : statement;
    expect(check(text)).toContain(reason);
  });

  it("refuses a title left in Chinese", () => {
    expect(check(good.statement, "成績判定")).toContain("題目名稱");
  });

  it("tells text to print from names of fields", () => {
    const statement = "提款失敗時印 `餘額不足`，最後印出 `戶名 餘額`，再印 `答案是`。";
    expect(literalText(statement, ["王小明\n", "餘額不足\nAmy 50\n答案是偶數\n"]).sort()).toEqual(["答案是", "餘額不足"].sort());
  });

  it("wants field names translated, not left in Chinese", () => {
    const bank = { title: "帳戶", statement: "失敗時印 `餘額不足`，最後印出 `戶名 餘額`。" };
    const english = (last: string) => ({ title: "Account", statement: `If it fails, print \`餘額不足\` (meaning: not enough balance). At the end, print ${last}.` });
    expect(translationProblem(bank, english("`owner balance`"), "en", ["餘額不足"])).toBeNull();
    expect(translationProblem(bank, english("`戶名 餘額`"), "en", ["餘額不足"])).toContain("戶名");
  });
});

describe("translateChecked", () => {
  it("tries once more with what was wrong, then gives up", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const translate = vi.fn().mockResolvedValueOnce({ ...good, statement: good.statement.replace("1000", "") }).mockResolvedValueOnce(good);
    const translator: ProblemTranslator = { modelId: "m", translate };
    expect(await translateChecked(translator, source, "en", ["及格"])).toEqual(good);
    expect(translate.mock.calls[1][3]).toContain("1000");
    translate.mockResolvedValue(null);
    expect(await translateChecked(translator, source, "en", [])).toBeNull();
    expect(translate).toHaveBeenCalledTimes(4);
  });

  it("the fake translator passes the check in both languages", async () => {
    const fake = new FakeProblemTranslator();
    for (const language of ["en", "vi"] as const) expect(translationProblem(source, await fake.translate(source, language, ["及格"]), language, ["及格"])).toBeNull();
  });

  it("names the target language and the headings in the prompt", () => {
    expect(buildTranslatorPrompt("en")).toContain("翻譯成英文");
    expect(buildTranslatorPrompt("vi")).toContain("題目敘述與題目說明 → Đề bài");
  });
});

describe("saved translations", () => {
  const row = { language: "EN", ...good, sourceHash: sourceHash(source) };

  it("uses the saved version without asking the model, until the problem is edited", async () => {
    const translate = vi.fn().mockResolvedValue(good);
    db.problem.findUnique.mockResolvedValue(stored(source, [row]));
    expect(await getTranslation("p1", "en", { modelId: "m", translate })).toEqual(good);
    expect(translate).not.toHaveBeenCalled();

    const edited = { ...source, statement: source.statement.replace("以上", "或更高") };
    db.problem.findUnique.mockResolvedValue(stored(edited, [row]));
    expect(await savedTranslations("p1")).toEqual({});
    expect(await getTranslation("p1", "en", { modelId: "m", translate })).toEqual(good);
    expect(db.problemTranslation.upsert.mock.calls[0][0]).toMatchObject({ where: { problemId_language: { problemId: "p1", language: "EN" } }, update: { sourceHash: sourceHash(edited), model: "m" } });
  });

  it("shares one request between readers, and reports a failure as null", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    db.problem.findUnique.mockResolvedValue(stored());
    const translate = vi.fn().mockResolvedValue(good);
    const translator = { modelId: "m", translate };
    expect(await Promise.all([getTranslation("p1", "en", translator), getTranslation("p1", "en", translator)])).toEqual([good, good]);
    expect(translate).toHaveBeenCalledTimes(1);
    translate.mockRejectedValue(new Error("overloaded"));
    expect(await getTranslation("p1", "en", translator)).toBeNull();
  });

  it("prepares an assignment only in the languages its students use", async () => {
    db.assignment.findMany.mockResolvedValue([{ courseId: "c1", problems: [{ problemId: "p1" }] }, { courseId: "c2", problems: [{ problemId: "p1" }] }]);
    db.problem.findUnique.mockResolvedValue(stored());
    const translate = vi.fn().mockResolvedValue(good);
    // One chose English for the assistant; another reads problems in Chinese whatever the assistant speaks.
    db.user.findMany.mockResolvedValue([{ chatLanguage: "EN", problemLanguage: null }, { chatLanguage: "VI", problemLanguage: "ZH" }]);
    await prepareAssignmentTranslations("a1", { modelId: "m", translate });
    expect(translate.mock.calls.map((call) => call[1])).toEqual(["en"]);
    translate.mockClear();
    db.user.findMany.mockResolvedValue([]);
    await prepareAssignmentTranslations("a1", { modelId: "m", translate });
    expect(translate).not.toHaveBeenCalled();
  });
});
