import { getDb } from "@/lib/db";
import { sebCookieName, SEB_HASH_HEADER, verifySebRequest, verifySebToken } from "./seb";

export const SEB_REQUIRED_ERROR = "這份考試只能用 Safe Exam Browser 作答";

/** The exam's SEB requirement for the problem in the course; null when it has none. */
export async function sebRequirement(courseId: string | null, problemId: string): Promise<{ configKey: string | null } | null> {
  if (!courseId) return null;
  const row = await getDb().courseProblem.findUnique({
    where: { courseId_problemId: { courseId, problemId } },
    select: { assignment: { select: { mode: true, sebOnly: true, sebConfigKey: true } } },
  });
  const assignment = row?.assignment;
  if (!assignment || assignment.mode !== "EXAM" || !assignment.sebOnly) return null;
  return { configKey: assignment.sebConfigKey };
}

function readCookie(request: Request, name: string): string | null {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** Signs the SEB cookie (lib/exam/seb.ts). */
export function sebSecret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return value;
}

/**
 * For the attempt's API routes: a 403 response when the exam allows only SEB and this request did not
 * come from it; null when it may go on. SEB's header is checked against this request's URL; SEB on
 * macOS may leave it off fetch requests, so the cookie the checked page set (lib/exam/seb.ts) also counts.
 */
export async function checkSebRequest(request: Request, attemptId: string): Promise<Response | null> {
  const attempt = await getDb().attempt.findUnique({ where: { id: attemptId }, select: { courseId: true, problemId: true, status: true, reviewOfId: true } });
  if (!attempt || attempt.status !== "IN_PROGRESS" || attempt.reviewOfId) return null;
  const requirement = await sebRequirement(attempt.courseId, attempt.problemId);
  if (!requirement) return null;
  const passed =
    verifySebRequest({ url: request.url, hash: request.headers.get(SEB_HASH_HEADER), userAgent: request.headers.get("user-agent"), configKey: requirement.configKey }) ||
    (requirement.configKey !== null && verifySebToken(sebSecret(), attemptId, readCookie(request, sebCookieName(attemptId))));
  return passed ? null : Response.json({ error: SEB_REQUIRED_ERROR, seb: true }, { status: 403 });
}
