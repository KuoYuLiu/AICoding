import { describe, expect, it } from "vitest";
import { automationCheckEnabled, automationTraces, isNativeFunction, parseIntegrityReport } from "./integrity";

const clean = { webdriver: false, userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36", globals: ["document", "next", "__NEXT_DATA__"], rootAttributes: ["lang", "class"] };

describe("automationTraces", () => {
  it("finds nothing in a normal browser", () => {
    expect(automationTraces(clean)).toEqual([]);
  });

  it("finds WebDriver, headless browsers, driver globals and attributes", () => {
    expect(automationTraces({ ...clean, webdriver: true })[0]).toContain("navigator.webdriver");
    expect(automationTraces({ ...clean, userAgent: "Mozilla/5.0 HeadlessChrome/131.0" })[0]).toContain("HeadlessChrome");
    expect(automationTraces({ ...clean, globals: [...clean.globals, "cdc_adoQpoasnfa76pfcZLmcfl_Array", "__playwright__binding__", "callPhantom"] })[0]).toBe(
      "頁面上有自動化工具留下的變數：cdc_adoQpoasnfa76pfcZLmcfl_Array、__playwright__binding__、callPhantom",
    );
    expect(automationTraces({ ...clean, rootAttributes: ["lang", "webdriver"] })[0]).toContain("webdriver");
  });

  it("does not take ordinary names for driver traces", () => {
    expect(automationTraces({ ...clean, globals: ["phantom", "seleniumFan", "driverName", "playwright"] })).toEqual([]);
  });
});

describe("isNativeFunction", () => {
  it("tells the browser's own functions from replaced ones", () => {
    expect(isNativeFunction(Math.max)).toBe(true);
    expect(isNativeFunction(() => undefined)).toBe(false);
    expect(isNativeFunction(function preventDefault() {})).toBe(false);
    expect(isNativeFunction(undefined)).toBe(false);
  });

  it("uses the toString it was given, not one replaced later", () => {
    const fake = () => "function addEventListener() { [native code] }";
    expect(isNativeFunction(() => undefined, fake)).toBe(true);
    expect(isNativeFunction(() => undefined, Function.prototype.toString)).toBe(false);
  });
});

describe("parseIntegrityReport", () => {
  it("accepts the two kinds with a detail, cut to 300 characters", () => {
    expect(parseIntegrityReport({ kind: "tamper", detail: " 作答畫面的禁止複製失效 " })).toEqual({ kind: "tamper", detail: "作答畫面的禁止複製失效" });
    expect(parseIntegrityReport({ kind: "automation", detail: "x".repeat(400) })?.detail).toHaveLength(300);
  });

  it("refuses anything else", () => {
    expect(parseIntegrityReport({ kind: "hidden", detail: "x" })).toBeNull();
    expect(parseIntegrityReport({ kind: "tamper", detail: "  " })).toBeNull();
    expect(parseIntegrityReport({ kind: "tamper" })).toBeNull();
    expect(parseIntegrityReport(null)).toBeNull();
  });
});

describe("automationCheckEnabled", () => {
  it("is on unless the end-to-end tests turn it off", () => {
    expect(automationCheckEnabled({})).toBe(true);
    expect(automationCheckEnabled({ NODE_ENV: "production" })).toBe(true);
    expect(automationCheckEnabled({ INTEGRITY_AUTOMATION_CHECK: "off" })).toBe(false);
  });
});
