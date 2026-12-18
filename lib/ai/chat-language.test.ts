import { describe, expect, it } from "vitest";
import { GREETING, REFLECTION_OPENER, SELF_STUDY_GREETING } from "./chat-constants";
import {
  chatLanguageFromDb,
  chatLanguageToDb,
  greetingFor,
  isChatLanguage,
  REFLECTION_OPENER_EN,
  REFLECTION_OPENERS,
  reflectionOpenerFor,
  reviewOpenerFor,
  SELF_STUDY_GREETING_EN,
  GREETING_EN,
  GREETING_VI,
  SELF_STUDY_GREETING_VI,
  REFLECTION_OPENER_VI,
  FOREIGN_TEXT,
} from "./chat-language";
import { notInEnglish, notInVietnamese } from "./guards";
import { reflectionRemaining } from "@/lib/attempts/finish-check";
import { reflectionReplies } from "./status";

describe("chat language", () => {
  it("accepts zh, en and vi, and maps the database enum both ways", () => {
    expect(isChatLanguage("vi")).toBe(true);
    expect(isChatLanguage("VI")).toBe(false);
    expect(chatLanguageFromDb("VI")).toBe("vi");
    expect(chatLanguageToDb("vi")).toBe("VI");
    expect(chatLanguageFromDb("XX")).toBe("zh");
    expect(isChatLanguage("en")).toBe(true);
    expect(isChatLanguage("zh")).toBe(true);
    expect(isChatLanguage("EN")).toBe(false);
    expect(isChatLanguage(undefined)).toBe(false);
    expect(chatLanguageFromDb("EN")).toBe("en");
    expect(chatLanguageFromDb("ZH")).toBe("zh");
    expect(chatLanguageFromDb(undefined)).toBe("zh");
    expect(chatLanguageToDb("en")).toBe("EN");
    expect(chatLanguageToDb("zh")).toBe("ZH");
  });

  it("picks the greeting and openers of the chosen language", () => {
    expect(greetingFor("zh", false)).toBe(GREETING);
    expect(greetingFor("zh", true)).toBe(SELF_STUDY_GREETING);
    expect(greetingFor("en", false)).toBe(GREETING_EN);
    expect(greetingFor("en", true)).toBe(SELF_STUDY_GREETING_EN);
    expect(reflectionOpenerFor("en")).toBe(REFLECTION_OPENER_EN);
    expect(reflectionOpenerFor("zh")).toBe(REFLECTION_OPENER);
    expect(reviewOpenerFor("en", "for 迴圈")).toContain('"for 迴圈"');
    expect(greetingFor("vi", false)).toBe(GREETING_VI);
    expect(greetingFor("vi", true)).toBe(SELF_STUDY_GREETING_VI);
    expect(reflectionOpenerFor("vi")).toBe(REFLECTION_OPENER_VI);
    expect(reviewOpenerFor("vi", "for 迴圈")).toContain('"for 迴圈"');
  });

  it("writes every English fixed message in English", () => {
    for (const text of [GREETING_EN, SELF_STUDY_GREETING_EN, REFLECTION_OPENER_EN, reviewOpenerFor("en", "迴圈")]) expect(notInEnglish(text)).toBe(false);
  });

  it("writes every Vietnamese fixed message in Vietnamese", () => {
    const vi = FOREIGN_TEXT.vi;
    for (const text of [vi.greeting, vi.selfStudyGreeting, vi.reflectionOpener, vi.reviewOpener("迴圈"), vi.safeFallback, vi.refusal, vi.noReviewNote]) expect(notInVietnamese(text)).toBe(false);
    expect(REFLECTION_OPENERS).toContain(REFLECTION_OPENER_VI);
  });

  it("counts reflection answers after either language's opener (a student may switch mid-attempt)", () => {
    const messages = [
      { role: "assistant" as const, content: REFLECTION_OPENER_EN },
      { role: "student" as const, content: "My loop adds each number." },
    ];
    expect(reflectionRemaining(messages, REFLECTION_OPENERS)).toBe(2);
    expect(reflectionRemaining([{ role: "assistant", content: REFLECTION_OPENER }], REFLECTION_OPENERS)).toBe(3);
    expect(reflectionReplies([{ role: "assistant", content: REFLECTION_OPENER_EN }, { role: "user", content: "a" }], REFLECTION_OPENERS)).toBe(2);
  });
});
