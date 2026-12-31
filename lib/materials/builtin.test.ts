import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getConceptCatalog } from "@/lib/concepts/catalog";
import { defaultReferenceIds, formatReferencesForPrompt, getBuiltinMaterial, getBuiltinMaterials, hasBuiltinMaterials, materialIds, materialsFor, NO_REFERENCES, PROMPT_REFERENCES } from "./builtin";
import { localizeMaterial, MATERIAL_TEXT } from "./localized";
import { parseMaterialFile } from "./source";
import { getTranslatedMaterial, withTranslations } from "./translated";

const root = path.join(process.cwd(), "config", "materials");
const languages = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe("built-in material files", () => {
  it.each(languages)("%s: the JSON is built from the current notes (run npx tsx scripts/build-materials.ts)", (languageId) => {
    const dir = path.join(root, languageId);
    const materials = readdirSync(dir)
      .filter((name) => name.endsWith(".md"))
      .sort()
      .map((name) => parseMaterialFile(name.replace(/\.md$/, ""), readFileSync(path.join(dir, name), "utf8")));
    const built = JSON.parse(readFileSync(path.join(root, `${languageId}.json`), "utf8")) as unknown;
    expect(built).toEqual({ languageId, materials });
  });

  it.each(languages)("%s: one material per knowledge point, each with the four parts and official links", (languageId) => {
    const catalog = getConceptCatalog(languageId).map((concept) => concept.id);
    const materials = getBuiltinMaterials(languageId);
    expect(materials.map((material) => material.conceptId)).toEqual(catalog);
    for (const material of materials) {
      for (const heading of ["## 重點", "## 範例", "## 常見錯誤", "## 自我檢查"]) expect(material.content, `${material.conceptId} ${heading}`).toContain(heading);
      expect(material.summary.length, material.conceptId).toBeLessThanOrEqual(90);
      expect(material.links.length, material.conceptId).toBeGreaterThan(0);
      expect(material.links.some((link) => link.url.startsWith("https://docs.python.org/zh-tw/3/")), material.conceptId).toBe(true);
      // Example code stays short, as the assistant's own examples do.
      for (const block of material.content.matchAll(/```\w*\n([\s\S]*?)```/g)) expect(block[1].trimEnd().split("\n").length, material.conceptId).toBeLessThanOrEqual(12);
    }
  });
});

const HEADINGS = {
  en: ["## Key points", "## Example", "## Common mistakes", "## Check yourself"],
  vi: ["## Điểm chính", "## Ví dụ", "## Lỗi thường gặp", "## Tự kiểm tra"],
};
const translated = languages.flatMap((languageId) => (["en", "vi"] as const).map((language) => ({ languageId, language })));

/** What a version must share with the Chinese note: headings, list items, table rows and code blocks. */
const shape = (content: string) => [/^## /gm, /^\s*- /gm, /^\s*\d\. /gm, /^\|/gm, /```/g].map((pattern) => content.match(pattern)?.length ?? 0);
/** Inline code without Chinese (names, calls, values) is the same in every language. */
const inlineCode = (content: string) => [...content.replace(/```[\s\S]*?```/g, "").matchAll(/`([^`\n]+)`/g)].map((match) => match[1]).filter((code) => !/\p{Script=Han}/u.test(code));

describe("translated material files", () => {
  it.each(translated)("$languageId $language: the JSON is built from the current notes", ({ languageId, language }) => {
    const dir = path.join(root, languageId, language);
    const materials = readdirSync(dir)
      .sort()
      .map((name) => parseMaterialFile(name.replace(/\.md$/, ""), readFileSync(path.join(dir, name), "utf8")));
    expect(JSON.parse(readFileSync(path.join(root, `${languageId}.${language}.json`), "utf8"))).toEqual({ languageId, materials });
  });

  it.each(translated)("$languageId $language: every material has a complete version of the current Chinese note", ({ languageId, language }) => {
    for (const material of getBuiltinMaterials(languageId)) {
      const version = getTranslatedMaterial(languageId, language, material.conceptId);
      if (!version) throw new Error(`${material.conceptId} has no ${language} version`);
      for (const heading of HEADINGS[language]) expect(version.content, material.conceptId).toContain(heading);
      expect(shape(version.content), material.conceptId).toEqual(shape(material.content));
      expect(inlineCode(version.content), material.conceptId).toEqual(expect.arrayContaining(inlineCode(material.content)));
      expect(JSON.stringify(version), material.conceptId).not.toMatch(/\p{Script=Han}/u);
      expect(version.summary.length, material.conceptId).toBeLessThanOrEqual(170);
      // The same pages, in the English documentation.
      expect(version.links.map((link) => link.url), material.conceptId).toEqual(material.links.map((link) => link.url.replace("/zh-tw/3/", "/3/")));
    }
  });
});

describe("localizeMaterial", () => {
  const [lists] = withTranslations("python-3", materialsFor("python-3", ["lists"]));
  it("gives the version in the reading language, without the other versions", () => {
    expect(localizeMaterial(lists, "zh")).toEqual({ ...getBuiltinMaterial("python-3", "lists"), language: "zh" });
    expect(localizeMaterial(lists, "en")).toEqual({ ...getTranslatedMaterial("python-3", "en", "lists"), language: "en" });
    expect(localizeMaterial(lists, "vi").title).toBe("Danh sách list");
  });
  it("stays in Chinese when there is no such version", () => {
    expect(localizeMaterial({ ...lists, translations: {} }, "en")).toMatchObject({ conceptId: "lists", language: "zh", title: lists.title });
  });
  it("has every label in the three languages", () => {
    expect(Object.keys(MATERIAL_TEXT.en)).toEqual(Object.keys(MATERIAL_TEXT.zh));
    expect(MATERIAL_TEXT.vi.close).toBe("Đóng");
  });
});

describe("parseMaterialFile", () => {
  const file = "---\ntitle: 標題\nsummary: 一句話\nlinks:\n  - title: 官方文件\n    url: https://docs.python.org/zh-tw/3/\n---\n## 重點\n內容\n";
  it("reads the header and the note", () => {
    expect(parseMaterialFile("x", file)).toEqual({ conceptId: "x", title: "標題", summary: "一句話", content: "## 重點\n內容", links: [{ title: "官方文件", url: "https://docs.python.org/zh-tw/3/" }] });
    expect(parseMaterialFile("x", file.replace(/\n/g, "\r\n")).title).toBe("標題");
  });
  it("refuses a missing header, a missing title or a non-https link", () => {
    expect(() => parseMaterialFile("x", "## 重點")).toThrow();
    expect(() => parseMaterialFile("x", file.replace("title: 標題\n", ""))).toThrow();
    expect(() => parseMaterialFile("x", file.replace("https://docs", "http://docs"))).toThrow();
  });
});

describe("lookups", () => {
  it("keeps known ids in catalog order", () => {
    expect(hasBuiltinMaterials("python-3")).toBe(true);
    expect(hasBuiltinMaterials("java")).toBe(false);
    expect(materialIds("python-3", ["dicts", "nope", "print", "dicts"])).toEqual(["print", "dicts"]);
    expect(materialsFor("python-3", ["lists"]).map((material) => material.title)).toEqual([getBuiltinMaterial("python-3", "lists")?.title]);
    expect(getBuiltinMaterial("java", "lists")).toBeNull();
  });

  it("starts homework with the problems' knowledge points and an exam with none", () => {
    expect(defaultReferenceIds("python-3", "HOMEWORK", [["for-range", "accumulator"], ["input", "for-range"]])).toEqual(["input", "for-range", "accumulator"]);
    expect(defaultReferenceIds("python-3", "EXAM", [["for-range"]])).toEqual([]);
  });

  it("lists id, title and summary for the assistant, at most a dozen", () => {
    expect(formatReferencesForPrompt([])).toBe(NO_REFERENCES);
    const text = formatReferencesForPrompt(getBuiltinMaterials("python-3"));
    expect(text.split("\n")).toHaveLength(PROMPT_REFERENCES);
    expect(text.split("\n")[0]).toMatch(/^- print：輸出 print——/);
    expect(text).not.toContain("## 重點");
  });
});
