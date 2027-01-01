import { describe, expect, it } from "vitest";
import { hoursPillLabel, shopHoursState, taipeiMinutes } from "./shopHours";

describe("shopHours", () => {
  it("reads clock time in Asia/Taipei regardless of the visitor zone", () => {
    // 01:30 UTC is 09:30 in Taipei.
    expect(taipeiMinutes(new Date("2027-01-01T01:30:00Z"))).toBe(9 * 60 + 30);
    // 12:00 UTC is 20:00 in Taipei.
    expect(taipeiMinutes(new Date("2027-01-01T12:00:00Z"))).toBe(20 * 60);
  });

  it("is open from 09:30 until 20:00 Taipei time", () => {
    expect(shopHoursState(new Date("2027-01-01T01:29:00Z"))).toBe("before");
    expect(shopHoursState(new Date("2027-01-01T01:30:00Z"))).toBe("open");
    expect(shopHoursState(new Date("2027-01-01T11:59:00Z"))).toBe("open");
    expect(shopHoursState(new Date("2027-01-01T12:00:00Z"))).toBe("closed");
  });

  it("keeps the crawler fallback separate from the live labels", () => {
    expect(hoursPillLabel("fallback")).toBe("每天 09:30–20:00");
    expect(hoursPillLabel("open")).toBe("今天有開 · 開到 20:00");
    expect(hoursPillLabel("before")).toBe("現在休息 · 今天 09:30 開");
    expect(hoursPillLabel("closed")).toBe("現在休息 · 明天 09:30 開");
  });
});
