/** Taipei booking days and 30-minute slots for the LINE visit picker. */

import { SHOP_NAP } from "@shared/shopConfig";

export const SHOP_TIME_ZONE = "Asia/Taipei";
export const BOOKING_DAY_COUNT = 7;
export const SLOT_STEP_MINUTES = 30;
export const SLOT_LEAD_MINUTES = 60;

function clockMinutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export const SLOT_START_MINUTES = clockMinutes(SHOP_NAP.opens);
/** Last bookable start is 30 minutes before closing. */
export const SLOT_END_MINUTES = clockMinutes(SHOP_NAP.closes) - SLOT_STEP_MINUTES;

const WEEKDAY_ZH = ["日", "一", "二", "三", "四", "五", "六"] as const;
const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export type TaipeiClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
};

export type BookingDay = {
  offset: number;
  year: number;
  month: number;
  day: number;
  weekdayLabel: string;
  tileLabel: string;
  dateLabel: string;
  slots: string[];
  disabled: boolean;
  disabledLabel?: string;
};

function partValue(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  return parts.find((part) => part.type === type)?.value ?? "";
}

export function readTaipeiClock(now: Date): TaipeiClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(now);

  return {
    year: Number(partValue(parts, "year")),
    month: Number(partValue(parts, "month")),
    day: Number(partValue(parts, "day")),
    hour: Number(partValue(parts, "hour")),
    minute: Number(partValue(parts, "minute")),
    second: Number(partValue(parts, "second")),
    weekday: WEEKDAY_INDEX[partValue(parts, "weekday")] ?? 0,
  };
}

export function bookingDateKey(day: { year: number; month: number; day: number }): string {
  return `${day.year}-${String(day.month).padStart(2, "0")}-${String(day.day).padStart(2, "0")}`;
}

export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  offset: number,
): { year: number; month: number; day: number; weekday: number } {
  const utc = new Date(Date.UTC(year, month - 1, day + offset));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
    weekday: utc.getUTCDay(),
  };
}

export function formatSlot(totalMinutes: number): string {
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function allBookingSlots(): string[] {
  const slots: string[] = [];
  for (let minutes = SLOT_START_MINUTES; minutes <= SLOT_END_MINUTES; minutes += SLOT_STEP_MINUTES) {
    slots.push(formatSlot(minutes));
  }
  return slots;
}

export function slotMinutes(slot: string): number {
  const [hour, minute] = slot.split(":").map(Number);
  return hour * 60 + minute;
}

/** Today's slots must start at or after Taipei now + 1 hour. */
export function slotsForDay(offset: number, now: Date): string[] {
  const slots = allBookingSlots();
  if (offset !== 0) return slots;
  const clock = readTaipeiClock(now);
  const cutoffSeconds = clock.hour * 3600 + clock.minute * 60 + clock.second + SLOT_LEAD_MINUTES * 60;
  return slots.filter((slot) => slotMinutes(slot) * 60 >= cutoffSeconds);
}

export function weekdayLabel(weekday: number): string {
  return `週${WEEKDAY_ZH[weekday] ?? "日"}`;
}

export function buildBookingDays(now: Date = new Date()): BookingDay[] {
  const today = readTaipeiClock(now);
  const days: BookingDay[] = [];

  for (let offset = 0; offset < BOOKING_DAY_COUNT; offset += 1) {
    const date = addCalendarDays(today.year, today.month, today.day, offset);
    const slots = slotsForDay(offset, now);
    const disabled = offset === 0 && slots.length === 0;
    days.push({
      offset,
      year: date.year,
      month: date.month,
      day: date.day,
      weekdayLabel: weekdayLabel(date.weekday),
      tileLabel: offset === 0 ? "今天" : offset === 1 ? "明天" : weekdayLabel(date.weekday),
      dateLabel: `${date.month}/${date.day}`,
      slots,
      disabled,
      disabledLabel: disabled ? "今天已滿，選明天" : undefined,
    });
  }

  return days;
}

export function formatBookingWhen(day: BookingDay, slot: string): string {
  return `${day.dateLabel} ${day.weekdayLabel} ${slot}`;
}
