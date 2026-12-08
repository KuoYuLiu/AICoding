import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { configKeyHash, createSebToken, isSebUserAgent, parseSebConfigKey, SEB_TOKEN_MS, verifySebRequest, verifySebToken } from "./seb";

const KEY = "a".repeat(64);
const URL = "https://ai-learning.com.tw/courses/c1/problems/sum-to-n";

describe("configKeyHash", () => {
  it("hashes the URL without its fragment followed by the Config Key, as SEB does", () => {
    const expected = createHash("sha256").update(URL + KEY).digest("hex");
    expect(configKeyHash(URL, KEY)).toBe(expected);
    expect(configKeyHash(`${URL}#top`, KEY)).toBe(expected);
  });
});

describe("verifySebRequest", () => {
  it("with a Config Key, needs SEB's header for this very URL", () => {
    const hash = configKeyHash(URL, KEY);
    expect(verifySebRequest({ url: URL, hash, userAgent: null, configKey: KEY })).toBe(true);
    expect(verifySebRequest({ url: URL, hash: hash.toUpperCase(), userAgent: null, configKey: KEY })).toBe(true);
    expect(verifySebRequest({ url: `${URL}?x=1`, hash, userAgent: null, configKey: KEY })).toBe(false);
    expect(verifySebRequest({ url: URL, hash: configKeyHash(URL, "b".repeat(64)), userAgent: "SEB/3.8", configKey: KEY })).toBe(false);
    expect(verifySebRequest({ url: URL, hash: null, userAgent: "Mozilla/5.0 SEB/3.8.0", configKey: KEY })).toBe(false);
  });

  it("without one, only checks the browser name", () => {
    expect(verifySebRequest({ url: URL, hash: null, userAgent: "Mozilla/5.0 (Windows NT 10.0) Chrome/120 SEB/3.8.0 (x64)", configKey: null })).toBe(true);
    expect(verifySebRequest({ url: URL, hash: null, userAgent: "Mozilla/5.0 Chrome/131", configKey: null })).toBe(false);
  });
});

describe("isSebUserAgent", () => {
  it("looks for SEB/<version>", () => {
    expect(isSebUserAgent("Mozilla/5.0 (Macintosh) AppleWebKit/605 Version/17 Safari/605 SEB/3.4")).toBe(true);
    expect(isSebUserAgent("Mozilla/5.0 WebSEB")).toBe(false);
    expect(isSebUserAgent(null)).toBe(false);
  });
});

describe("parseSebConfigKey", () => {
  it("accepts 64 hex characters (any case, trimmed) or nothing", () => {
    expect(parseSebConfigKey(` ${"AB".repeat(32)} `)).toEqual({ ok: true, value: "ab".repeat(32) });
    expect(parseSebConfigKey("")).toEqual({ ok: true, value: null });
    expect(parseSebConfigKey(undefined)).toEqual({ ok: true, value: null });
    expect(parseSebConfigKey("abc")).toEqual({ ok: false });
    expect(parseSebConfigKey("g".repeat(64))).toEqual({ ok: false });
    expect(parseSebConfigKey(12)).toEqual({ ok: false });
  });
});

describe("SEB tokens", () => {
  it("prove the page passed, for this attempt and until they expire", () => {
    const now = 1_800_000_000_000;
    const token = createSebToken("secret", "a1", now);
    expect(verifySebToken("secret", "a1", token, now + 1000)).toBe(true);
    expect(verifySebToken("secret", "a2", token, now + 1000)).toBe(false);
    expect(verifySebToken("other", "a1", token, now + 1000)).toBe(false);
    expect(verifySebToken("secret", "a1", token, now + SEB_TOKEN_MS + 1)).toBe(false);
    expect(verifySebToken("secret", "a1", `${now + SEB_TOKEN_MS * 10}.${token.split(".")[1]}`, now)).toBe(false);
    expect(verifySebToken("secret", "a1", null, now)).toBe(false);
  });
});
