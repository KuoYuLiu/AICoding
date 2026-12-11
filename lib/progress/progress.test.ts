import { describe, expect, it } from "vitest";
import { BODY_BYTES_HEADER, byteFraction, DEFAULT_EXPECTED_MS, ESTIMATE_CEILING, estimatedFraction, expectedMsForItems, isPageLoadClick, jsonWithSize, overallFraction, percentLabel, START_FRACTION } from "./progress";

const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
const here = "https://ai-learning.com.tw/teacher/courses/c1?tab=review";

describe("expectedMsForItems", () => {
  it("grows with the amount of data and is capped", () => {
    expect(expectedMsForItems(undefined)).toBe(DEFAULT_EXPECTED_MS);
    expect(expectedMsForItems(0)).toBe(DEFAULT_EXPECTED_MS);
    expect(expectedMsForItems(1000)).toBeGreaterThan(expectedMsForItems(10));
    expect(expectedMsForItems(1_000_000)).toBe(20_000);
  });
});

describe("estimatedFraction", () => {
  it("starts a little in, keeps moving and never reaches the end", () => {
    expect(estimatedFraction(0, 1000)).toBeCloseTo(START_FRACTION);
    const atExpected = estimatedFraction(1000, 1000);
    expect(atExpected).toBeGreaterThan(0.7);
    expect(atExpected).toBeLessThan(0.85);
    expect(estimatedFraction(5000, 1000)).toBeGreaterThan(atExpected);
    expect(estimatedFraction(1e9, 1000)).toBeLessThanOrEqual(ESTIMATE_CEILING);
  });

  it("moves slower for a load expected to take longer", () => {
    expect(estimatedFraction(1000, 8000)).toBeLessThan(estimatedFraction(1000, 1000));
  });
});

describe("byteFraction", () => {
  it("follows the bytes received", () => {
    expect(byteFraction(0, 100)).toBeCloseTo(START_FRACTION);
    expect(byteFraction(50, 100)).toBeGreaterThan(0.5);
    expect(byteFraction(200, 100)).toBeCloseTo(0.98);
    expect(byteFraction(10, 0)).toBeNull();
    expect(byteFraction(10, Number.NaN)).toBeNull();
  });
});

describe("overallFraction", () => {
  it("follows the slowest load", () => {
    const now = 10_000;
    expect(overallFraction([], now)).toBeNull();
    const fast = { startedAt: 0, expectedMs: 1000 };
    const measured = { startedAt: now, expectedMs: 1000, measured: 0.3 };
    expect(overallFraction([fast, measured], now)).toBe(0.3);
  });
});

describe("percentLabel", () => {
  it("never says 100 while loading", () => {
    expect(percentLabel(1)).toBe(99);
    expect(percentLabel(0)).toBe(1);
    expect(percentLabel(0.456)).toBe(46);
  });
});

describe("jsonWithSize", () => {
  it("states the uncompressed size of the body in bytes", async () => {
    const response = jsonWithSize({ title: "中文" }, { status: 201 });
    const text = await response.text();
    expect(response.status).toBe(201);
    expect(response.headers.get("Content-Type")).toBe("application/json");
    expect(Number(response.headers.get(BODY_BYTES_HEADER))).toBe(new TextEncoder().encode(text).byteLength);
    expect(Number(response.headers.get(BODY_BYTES_HEADER))).toBeGreaterThan(text.length);
  });
});

describe("isPageLoadClick", () => {
  it("counts a plain click on a link to another page of the site", () => {
    expect(isPageLoadClick({ href: "/teacher/courses" }, click, here)).toBe(true);
    expect(isPageLoadClick({ href: "/teacher/courses/c1?tab=roster" }, click, here)).toBe(true);
  });

  it("ignores the same page, a hash, a new tab, a download and other sites", () => {
    expect(isPageLoadClick({ href: here }, click, here)).toBe(false);
    expect(isPageLoadClick({ href: "#review" }, click, here)).toBe(false);
    expect(isPageLoadClick({ href: "/teacher/courses", target: "_blank" }, click, here)).toBe(false);
    expect(isPageLoadClick({ href: "/api/export.csv", download: true }, click, here)).toBe(false);
    expect(isPageLoadClick({ href: "https://example.com/" }, click, here)).toBe(false);
    expect(isPageLoadClick({ href: "/teacher/courses" }, { ...click, ctrlKey: true }, here)).toBe(false);
    expect(isPageLoadClick({ href: "/teacher/courses" }, { ...click, button: 1 }, here)).toBe(false);
    expect(isPageLoadClick({ href: "/teacher/courses" }, { ...click, defaultPrevented: true }, here)).toBe(false);
  });
});
