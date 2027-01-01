import { describe, expect, it } from "vitest";
import {
  canShine,
  countAt,
  easeOutCubic,
  FX_COUNT_MS,
  FX_SHINE_GAP_MS,
  FX_SHINE_MAX,
  supportsViewTimeline,
  unsoldCount,
} from "./mobileFx";

describe("unsoldCount", () => {
  it("counts available cars and treats a missing status as available", () => {
    expect(unsoldCount(undefined)).toBe(0);
    expect(
      unsoldCount([
        { status: "available" },
        { status: "sold" },
        { status: "reserved" },
        { status: null },
        {},
      ]),
    ).toBe(3);
  });
});

describe("countAt", () => {
  it("starts at 0 and lands on the real unsold count", () => {
    expect(countAt(0, 10)).toBe(0);
    expect(countAt(FX_COUNT_MS, 10)).toBe(10);
    expect(countAt(FX_COUNT_MS + 40, 10)).toBe(10);
    const mid = countAt(FX_COUNT_MS / 2, 10);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(10);
  });

  it("uses an ease-out curve", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });
});

describe("canShine", () => {
  it("allows the first sweep, then at most once per 30s, max 3", () => {
    expect(canShine(0, 0, 0)).toBe(true);
    expect(canShine(10_000, 0, 1)).toBe(false);
    expect(canShine(FX_SHINE_GAP_MS, 0, 1)).toBe(true);
    expect(canShine(FX_SHINE_GAP_MS * 4, 0, FX_SHINE_MAX)).toBe(false);
  });
});

describe("supportsViewTimeline", () => {
  it("reads CSS.supports for view()", () => {
    expect(supportsViewTimeline({ supports: (prop, value) => prop === "animation-timeline" && value === "view()" })).toBe(true);
    expect(supportsViewTimeline({ supports: () => false })).toBe(false);
    expect(supportsViewTimeline(null)).toBe(false);
  });
});
