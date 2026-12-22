import { describe, expect, it } from "vitest";
import { COMPARE_ROWS, PLATFORMS } from "./platforms";
import { existsSync } from "node:fs";
import { join } from "node:path";

describe("portal platforms", () => {
  it("has unique ids and links to each platform's own subdomain", () => {
    expect(new Set(PLATFORMS.map((platform) => platform.id)).size).toBe(PLATFORMS.length);
    for (const platform of PLATFORMS) expect(platform.href).toMatch(/^https:\/\/[a-z]+\.ai-learning\.com\.tw$/);
  });

  it("fills every comparison row for every platform", () => {
    for (const platform of PLATFORMS) {
      for (const row of COMPARE_ROWS) expect(platform.compare[row.key].trim(), `${platform.id} ${row.key}`).not.toBe("");
    }
  });

  it("serves each picture from public/portal/, which the root domain lets through", () => {
    for (const platform of PLATFORMS) {
      if (platform.art.kind !== "image") continue;
      expect(platform.art.src).toMatch(/^\/portal\//);
      expect(existsSync(join(process.cwd(), "public", platform.art.src)), platform.art.src).toBe(true);
    }
  });
});
