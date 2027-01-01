import { describe, expect, it } from "vitest";
import {
  allBookingSlots,
  bookingDateKey,
  buildBookingDays,
  formatBookingWhen,
  readTaipeiClock,
  slotsForDay,
} from "./bookingSlots";

describe("allBookingSlots", () => {
  it("lists every 30 minutes from 09:30 through 19:30", () => {
    const slots = allBookingSlots();
    expect(slots[0]).toBe("09:30");
    expect(slots.at(-1)).toBe("19:30");
    expect(slots).toContain("12:00");
    expect(slots).not.toContain("09:00");
    expect(slots).not.toContain("20:00");
    expect(slots).toHaveLength(21);
  });
});

describe("readTaipeiClock", () => {
  it("reads Asia/Taipei even when the visitor clock is in another zone", () => {
    // 2026-12-31 19:00 in New York (EST, UTC-5) is 2027-01-01 08:00 in Taipei.
    const instant = new Date("2027-01-01T00:00:00.000Z");
    const clock = readTaipeiClock(instant);
    expect(clock).toMatchObject({ year: 2027, month: 1, day: 1, hour: 8, minute: 0, second: 0 });
  });
});

describe("buildBookingDays", () => {
  it("labels the next 7 Taipei days as 今天 / 明天 / 週X with M/D", () => {
    const now = new Date("2027-01-01T02:00:00.000Z"); // 10:00 Taipei, Friday
    const days = buildBookingDays(now);
    expect(days).toHaveLength(7);
    expect(days[0]).toMatchObject({ tileLabel: "今天", dateLabel: "1/1", weekdayLabel: "週五", disabled: false });
    expect(days[1]).toMatchObject({ tileLabel: "明天", dateLabel: "1/2", weekdayLabel: "週六" });
    expect(days[2]).toMatchObject({ tileLabel: "週日", dateLabel: "1/3" });
    expect(days[6].dateLabel).toBe("1/7");
  });

  it("hides today's slots earlier than Taipei now + 1 hour", () => {
    const now = new Date("2027-01-01T02:00:00.000Z"); // 10:00 Taipei
    expect(slotsForDay(0, now)[0]).toBe("11:00");
    expect(slotsForDay(0, now)).not.toContain("10:30");
    expect(slotsForDay(1, now)[0]).toBe("09:30");
  });

  it("keeps a slot that starts exactly one hour from now", () => {
    const now = new Date("2027-01-01T02:00:00.000Z"); // 10:00 Taipei → 11:00 stays
    expect(slotsForDay(0, now)).toContain("11:00");
  });

  it("hides a slot when leftover seconds make the lead time short of one hour", () => {
    const now = new Date("2027-01-01T02:00:01.000Z"); // 10:00:01 Taipei → 11:00 is only 59m59s away
    expect(slotsForDay(0, now)).not.toContain("11:00");
    expect(slotsForDay(0, now)[0]).toBe("11:30");
  });

  it("keeps the chosen calendar date after Taipei midnight", () => {
    const before = buildBookingDays(new Date("2027-01-01T15:30:00.000Z")); // 23:30 Taipei on 1/1
    const chosen = bookingDateKey(before[1]);
    expect(before[1].dateLabel).toBe("1/2");
    const after = buildBookingDays(new Date("2027-01-01T16:10:00.000Z")); // 00:10 Taipei on 1/2
    expect(after.find((day) => bookingDateKey(day) === chosen)?.dateLabel).toBe("1/2");
    expect(after[1].dateLabel).toBe("1/3");
  });

  it("marks today full in the late evening when no slot is left", () => {
    const now = new Date("2027-01-01T10:45:00.000Z"); // 18:45 Taipei → cutoff 19:45
    const days = buildBookingDays(now);
    expect(slotsForDay(0, now)).toEqual([]);
    expect(days[0].disabled).toBe(true);
    expect(days[0].disabledLabel).toBe("今天已滿，選明天");
    expect(days[1].disabled).toBe(false);
    expect(days[1].slots[0]).toBe("09:30");
  });

  it("still offers 19:30 when Taipei now + 1 hour is 19:30", () => {
    const now = new Date("2027-01-01T10:30:00.000Z"); // 18:30 Taipei
    expect(slotsForDay(0, now)).toEqual(["19:30"]);
  });

  it("uses the Taipei calendar date for a visitor in America/Los_Angeles", () => {
    const previousTz = process.env.TZ;
    process.env.TZ = "America/Los_Angeles";
    try {
      // 2027-01-01 07:30 Taipei is still 2026-12-31 afternoon in Los Angeles.
      const now = new Date("2026-12-31T23:30:00.000Z");
      const days = buildBookingDays(now);
      expect(readTaipeiClock(now).day).toBe(1);
      expect(days[0].dateLabel).toBe("1/1");
      expect(days[0].tileLabel).toBe("今天");
      expect(days[0].slots[0]).toBe("09:30");
    } finally {
      if (previousTz === undefined) delete process.env.TZ;
      else process.env.TZ = previousTz;
    }
  });
});

describe("formatBookingWhen", () => {
  it("matches the summary and LINE time line", () => {
    const day = buildBookingDays(new Date("2027-01-01T02:00:00.000Z"))[2];
    expect(formatBookingWhen(day, "14:00")).toBe("1/3 週日 14:00");
  });
});
