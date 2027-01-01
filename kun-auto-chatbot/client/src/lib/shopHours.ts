/** Store hours in Asia/Taipei. Open from 09:30 inclusive until 20:00 exclusive. */
const OPEN_MINUTES = 9 * 60 + 30;
const CLOSE_MINUTES = 20 * 60;

export type HoursPillState = "fallback" | "open" | "before" | "closed";

export const HOURS_PILL_FALLBACK = "每天 09:30–20:00";
export const HOURS_PILL_OPEN = "今天有開 · 開到 20:00";
export const HOURS_PILL_BEFORE = "現在休息 · 今天 09:30 開";
export const HOURS_PILL_CLOSED = "現在休息 · 明天 09:30 開";

export function taipeiMinutes(now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Taipei",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  return hour * 60 + minute;
}

export function shopHoursState(now: Date): "open" | "before" | "closed" {
  const minutes = taipeiMinutes(now);
  if (minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES) return "open";
  if (minutes < OPEN_MINUTES) return "before";
  return "closed";
}

export function hoursPillLabel(state: HoursPillState): string {
  if (state === "open") return HOURS_PILL_OPEN;
  if (state === "before") return HOURS_PILL_BEFORE;
  if (state === "closed") return HOURS_PILL_CLOSED;
  return HOURS_PILL_FALLBACK;
}
