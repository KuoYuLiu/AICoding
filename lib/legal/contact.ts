export const LEGAL_EFFECTIVE_DATE = "2026 年 12 月 4 日";

/** Public contact for privacy requests (CONTACT_EMAIL); without it the pages point users to their teacher. */
export function contactEmail(env: Record<string, string | undefined> = process.env): string | null {
  const value = env.CONTACT_EMAIL?.trim();
  return value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}
