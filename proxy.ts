import { NextResponse, type NextRequest } from "next/server";

/**
 * Safe Exam Browser hashes the exact URL it asked for (lib/exam/seb.ts); pages cannot read it, so it is
 * passed on in a header. Runs only for solving pages that come with SEB's header.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  // REQUEST_URL_HEADER in lib/exam/seb.ts (not imported: that file needs node:crypto).
  headers.set("x-aicoding-url", request.url);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [{ source: "/courses/:courseId/problems/:slug", has: [{ type: "header", key: "x-safeexambrowser-configkeyhash" }] }],
};
