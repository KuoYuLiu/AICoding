import { NextResponse, type NextRequest } from "next/server";
import { siteRoute } from "@/lib/site";

const SEB_PAGE = /^\/courses\/[^/]+\/problems\/[^/]+$/;

/**
 * Two jobs:
 * - Every address on the root domain shows the AI 問思學院 portal (lib/site.ts).
 * - Safe Exam Browser hashes the exact URL it asked for (lib/exam/seb.ts); pages cannot read it, so it
 *   is passed on in a header, only for solving pages that come with SEB's header.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const route = siteRoute(request.headers.get("host"), pathname);
  if (route?.kind === "redirect") return NextResponse.redirect(route.url, 308);
  if (route?.kind === "rewrite") {
    const url = request.nextUrl.clone();
    url.pathname = route.pathname;
    return NextResponse.rewrite(url);
  }
  if (SEB_PAGE.test(pathname) && request.headers.has("x-safeexambrowser-configkeyhash")) {
    const headers = new Headers(request.headers);
    // REQUEST_URL_HEADER in lib/exam/seb.ts (not imported: that file needs node:crypto).
    headers.set("x-aicoding-url", request.url);
    return NextResponse.next({ request: { headers } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    { source: "/courses/:courseId/problems/:slug", has: [{ type: "header", key: "x-safeexambrowser-configkeyhash" }] },
    { source: "/:path*", has: [{ type: "host", value: "(www\\.)?ai-learning\\.com\\.tw" }] },
    { source: "/portal" },
  ],
};
