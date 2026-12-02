/**
 * "12/1 09:05" in Taiwan time. Built from numeric parts so the server and the browser render the
 * same text (their locale data differs in spacing), which keeps React hydration consistent.
 */
export function formatTaipeiShort(value: string | Date): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("month")}/${part("day")} ${part("hour").padStart(2, "0")}:${part("minute")}`;
}

/** "12/1 09:00 – 12/8 23:59" for an assignment, or what is missing. */
export function formatAssignmentWindow(startsAt: string | null, endsAt: string | null): string {
  if (startsAt && endsAt) return `${formatTaipeiShort(startsAt)} – ${formatTaipeiShort(endsAt)}`;
  if (startsAt) return `${formatTaipeiShort(startsAt)} 開始，不截止`;
  if (endsAt) return `截止 ${formatTaipeiShort(endsAt)}`;
  return "隨時可作答，不截止";
}
