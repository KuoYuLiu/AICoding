import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Safe Exam Browser (SEB) checks for exams the teacher limited to it (`Assignment.sebOnly`).
 *
 * With the exam's Config Key (`Assignment.sebConfigKey`, shown in SEB's configuration tool), SEB sends
 * X-SafeExamBrowser-ConfigKeyHash on every request: the hex SHA-256 of the page's absolute URL
 * (without #fragment) followed by the Config Key. Only SEB running that configuration can make it.
 * See https://www.safeexambrowser.org/developer/seb-config-key.html
 *
 * Without a Config Key only SEB's browser name (User-Agent) is checked, which anyone can fake.
 */

export const SEB_HASH_HEADER = "x-safeexambrowser-configkeyhash";
/** Set by proxy.ts: the URL the browser asked for, which SEB hashes. */
export const REQUEST_URL_HEADER = "x-aicoding-url";
/** How long a page check lets the attempt's API calls through (cookie, lib/exam/seb-request.ts). */
export const SEB_TOKEN_MS = 12 * 60 * 60_000;

export function sebCookieName(attemptId: string): string {
  return `seb_${attemptId}`;
}

/** A Config Key as SEB shows it: 64 hex characters. Empty: none (browser name only). */
export function parseSebConfigKey(value: unknown): { ok: true; value: string | null } | { ok: false } {
  if (value === undefined || value === null) return { ok: true, value: null };
  if (typeof value !== "string") return { ok: false };
  const key = value.trim().toLowerCase();
  if (!key) return { ok: true, value: null };
  return /^[0-9a-f]{64}$/.test(key) ? { ok: true, value: key } : { ok: false };
}

export function isSebUserAgent(userAgent: string | null | undefined): boolean {
  return /\bSEB\/\d/.test(userAgent ?? "");
}

export function configKeyHash(url: string, configKey: string): string {
  const withoutFragment = url.split("#")[0];
  return createHash("sha256").update(withoutFragment + configKey).digest("hex");
}

function sameHex(a: string, b: string): boolean {
  const left = Buffer.from(a.toLowerCase());
  const right = Buffer.from(b.toLowerCase());
  return left.length === right.length && timingSafeEqual(left, right);
}

/** True when the request comes from SEB (with the exam's configuration, when a Config Key is set). */
export function verifySebRequest(input: { url: string | null; hash: string | null; userAgent: string | null; configKey: string | null }): boolean {
  if (!input.configKey) return isSebUserAgent(input.userAgent);
  if (!input.url || !input.hash) return false;
  return sameHex(input.hash.trim(), configKeyHash(input.url, input.configKey));
}

function sign(secret: string, attemptId: string, expires: number): string {
  return createHmac("sha256", secret).update(`seb:${attemptId}:${expires}`).digest("hex");
}

/** Proof that the solving page passed the check, for the attempt's API calls. */
export function createSebToken(secret: string, attemptId: string, now: number = Date.now()): string {
  const expires = now + SEB_TOKEN_MS;
  return `${expires}.${sign(secret, attemptId, expires)}`;
}

export function verifySebToken(secret: string, attemptId: string, token: string | null | undefined, now: number = Date.now()): boolean {
  if (!token) return false;
  const [expiresText, signature] = token.split(".");
  const expires = Number(expiresText);
  if (!Number.isSafeInteger(expires) || expires < now || !signature) return false;
  return sameHex(signature, sign(secret, attemptId, expires));
}
