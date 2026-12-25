/** The portal's school trial request form: options, limits and validation (pure, shared by page and API). */

export const PLATFORM_OPTIONS = [
  { value: "coding", label: "程式問思" },
  { value: "logic", label: "邏輯問思" },
  { value: "think", label: "思辨問思" },
  { value: "nihongo", label: "日語問思" },
  { value: "several", label: "多個平台都想了解" },
] as const;

/** Labels of values the form no longer offers but older requests still hold. */
const RETIRED_PLATFORM_LABELS: Record<string, string> = { both: "程式問思與邏輯問思" };

export const STUDENT_COUNT_OPTIONS = [
  { value: "under50", label: "50 人以下" },
  { value: "50to200", label: "50–200 人" },
  { value: "over200", label: "200 人以上" },
] as const;

export type TrialPlatform = (typeof PLATFORM_OPTIONS)[number]["value"];
export type TrialStudentCount = (typeof STUDENT_COUNT_OPTIONS)[number]["value"];

export type TrialRequestInput = {
  school: string;
  department: string | null;
  contactName: string;
  jobTitle: string | null;
  email: string;
  platform: TrialPlatform;
  studentCount: TrialStudentCount;
  message: string | null;
};

const SHORT = 100;
export const MESSAGE_LIMIT = 1000;
/** The same email can send this many requests a day. */
export const DAILY_LIMIT_PER_EMAIL = 3;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, limit: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, limit);
}

export type ParseResult = { ok: true; value: TrialRequestInput } | { ok: false; error: string } | { ok: "spam" };

/** Checks a submitted form. `website` is a hidden field people never fill in; bots do. */
export function parseTrialRequest(body: unknown): ParseResult {
  if (!body || typeof body !== "object") return { ok: false, error: "資料格式錯誤" };
  const raw = body as Record<string, unknown>;
  if (typeof raw.website === "string" && raw.website.trim() !== "") return { ok: "spam" };

  const tooLong = (["school", "department", "contactName", "jobTitle", "email"] as const).some(
    (key) => typeof raw[key] === "string" && (raw[key] as string).trim().length > SHORT,
  );
  if (tooLong) return { ok: false, error: `每個欄位最多 ${SHORT} 字` };
  if (typeof raw.message === "string" && raw.message.trim().length > MESSAGE_LIMIT) {
    return { ok: false, error: `課程與需求最多 ${MESSAGE_LIMIT} 字` };
  }

  const school = text(raw.school, SHORT);
  const contactName = text(raw.contactName, SHORT);
  const email = text(raw.email, SHORT);
  if (!school) return { ok: false, error: "請填寫學校名稱" };
  if (!contactName) return { ok: false, error: "請填寫聯絡人姓名" };
  if (!email || !EMAIL.test(email)) return { ok: false, error: "請填寫正確的 Email" };

  const platform = PLATFORM_OPTIONS.find((option) => option.value === raw.platform)?.value;
  const studentCount = STUDENT_COUNT_OPTIONS.find((option) => option.value === raw.studentCount)?.value;
  if (!platform) return { ok: false, error: "請選擇想使用的平台" };
  if (!studentCount) return { ok: false, error: "請選擇預計學生人數" };

  return {
    ok: true,
    value: {
      school,
      department: text(raw.department, SHORT),
      contactName,
      jobTitle: text(raw.jobTitle, SHORT),
      email: email.toLowerCase(),
      platform,
      studentCount,
      message: text(raw.message, MESSAGE_LIMIT),
    },
  };
}

export function platformLabel(value: string): string {
  return PLATFORM_OPTIONS.find((option) => option.value === value)?.label ?? RETIRED_PLATFORM_LABELS[value] ?? value;
}

export function studentCountLabel(value: string): string {
  return STUDENT_COUNT_OPTIONS.find((option) => option.value === value)?.label ?? value;
}
