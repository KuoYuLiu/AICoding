import { describe, expect, it } from "vitest";
import { isPortalHost, siteRoute } from "./site";

const PORTAL = { kind: "rewrite", pathname: "/portal" };

describe("siteRoute", () => {
  it("shows the portal at every address on the root domain, old app links included", () => {
    expect(siteRoute("ai-learning.com.tw", "/")).toEqual(PORTAL);
    expect(siteRoute("www.ai-learning.com.tw", "/")).toEqual(PORTAL);
    expect(siteRoute("ai-learning.com.tw", "/courses/abc/problems/sum")).toEqual(PORTAL);
    expect(siteRoute("ai-learning.com.tw", "/api/auth/signin")).toEqual(PORTAL);
    expect(siteRoute("ai-learning.com.tw", "/privacy")).toEqual(PORTAL);
  });

  it("lets the portal's own files, Next.js assets and the cron through on the root domain", () => {
    expect(siteRoute("ai-learning.com.tw", "/portal")).toBeNull();
    expect(siteRoute("ai-learning.com.tw", "/askwise-icon.svg")).toBeNull();
    expect(siteRoute("ai-learning.com.tw", "/api/trial-requests")).toBeNull();
    expect(siteRoute("ai-learning.com.tw", "/_next/static/chunks/a.js")).toBeNull();
    expect(siteRoute("ai-learning.com.tw", "/portal/think-scene.webp")).toBeNull();
    expect(siteRoute("ai-learning.com.tw", "/api/cron/grade-batches")).toBeNull();
  });

  it("sends /portal on the app's domain to the root domain", () => {
    expect(siteRoute("coding.ai-learning.com.tw", "/portal")).toEqual({ kind: "redirect", url: "https://ai-learning.com.tw/" });
  });

  it("leaves the app's domain, previews and local development alone", () => {
    expect(siteRoute("coding.ai-learning.com.tw", "/")).toBeNull();
    expect(siteRoute("coding.ai-learning.com.tw", "/courses/abc")).toBeNull();
    expect(siteRoute("ai-coding-git-develop.vercel.app", "/")).toBeNull();
    expect(siteRoute("localhost:3000", "/")).toBeNull();
    expect(siteRoute(null, "/")).toBeNull();
  });

  it("ignores case and ports in the host", () => {
    expect(isPortalHost("AI-Learning.com.tw:443")).toBe(true);
    expect(isPortalHost("coding.ai-learning.com.tw")).toBe(false);
  });
});
