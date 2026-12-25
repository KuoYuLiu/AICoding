/**
 * One deployment serves two sites: 程式問思 (this app) at coding.ai-learning.com.tw, and the
 * AI 問思學院 portal at the root domain. The portal page lives at /portal; on the root domain every
 * address shows the portal (the user chose this over forwarding old app links to the app's domain).
 */

export const APP_ORIGIN = "https://coding.ai-learning.com.tw";
export const PORTAL_ORIGIN = "https://ai-learning.com.tw";
export const PORTAL_HOSTS = ["ai-learning.com.tw", "www.ai-learning.com.tw"];
export const PORTAL_PATH = "/portal";

/**
 * Paths the portal domain serves itself: its page, its icon and pictures (public/portal/), the trial
 * request API, and the daily cron (Vercel calls it there).
 */
const PORTAL_OWN_PATHS = [PORTAL_PATH, "/askwise-icon.svg", "/api/trial-requests"];
const PORTAL_OWN_PREFIXES = ["/_next/", "/api/cron/", `${PORTAL_PATH}/`];

/** The other AI 問思學院 sites, linked from the portal. */
export const LOGIC_ORIGIN = "https://logic.ai-learning.com.tw";
export const THINK_ORIGIN = "https://think.ai-learning.com.tw";
export const NIHONGO_ORIGIN = "https://nihongo.ai-learning.com.tw";

export type SiteRoute = { kind: "rewrite"; pathname: string } | { kind: "redirect"; url: string } | null;

function hostName(host: string | null): string {
  return (host ?? "").toLowerCase().replace(/:\d+$/, "");
}

export function isPortalHost(host: string | null): boolean {
  return PORTAL_HOSTS.includes(hostName(host));
}

/** What the proxy does with a request: show the portal, send /portal to the root domain, or nothing. */
export function siteRoute(host: string | null, pathname: string): SiteRoute {
  if (isPortalHost(host)) {
    if (PORTAL_OWN_PATHS.includes(pathname) || PORTAL_OWN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      return null;
    }
    return { kind: "rewrite", pathname: PORTAL_PATH };
  }
  // The app's own domain: the portal has one address, the root domain.
  if (hostName(host) === new URL(APP_ORIGIN).host && pathname === PORTAL_PATH) {
    return { kind: "redirect", url: `${PORTAL_ORIGIN}/` };
  }
  return null;
}
