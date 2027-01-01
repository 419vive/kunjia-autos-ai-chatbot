import { describe, expect, it } from "vitest";
import { SHOP_NAP } from "@shared/shopConfig";
import {
  canScrubHeroDrive,
  heroDriveHeadline,
  heroDriveSubline,
  heroHandoffProgress,
  heroReleaseProgress,
  heroScrubProgress,
  heroVideoTime,
  stockRiseProgress,
} from "./heroDrive";

describe("heroDrive", () => {
  it("loads the night-drive video only on a fine-pointer desktop or tablet with motion", () => {
    expect(
      canScrubHeroDrive({ width: 1440, pointerFine: true, reducedMotion: false, saveData: false }),
    ).toBe(true);
    expect(
      canScrubHeroDrive({ width: 820, pointerFine: true, reducedMotion: false, saveData: false }),
    ).toBe(true);
    expect(
      canScrubHeroDrive({ width: 390, pointerFine: true, reducedMotion: false, saveData: false }),
    ).toBe(false);
    expect(
      canScrubHeroDrive({ width: 1440, pointerFine: false, reducedMotion: false, saveData: false }),
    ).toBe(false);
    expect(
      canScrubHeroDrive({ width: 1440, pointerFine: true, reducedMotion: true, saveData: false }),
    ).toBe(false);
    expect(
      canScrubHeroDrive({ width: 1440, pointerFine: true, reducedMotion: false, saveData: true }),
    ).toBe(false);
  });

  it("builds the overlay from SHOP_NAP without a new address string", () => {
    expect(heroDriveHeadline()).toBe("高雄二手車｜崑家汽車");
    expect(heroDriveSubline()).toBe("三民區大順二路269號・每日 09:30–20:00");
    expect(heroDriveSubline()).toContain(SHOP_NAP.district);
    expect(heroDriveSubline()).toContain(SHOP_NAP.hoursPublic);
    expect(heroDriveHeadline()).toContain(SHOP_NAP.name);
  });

  it("maps sticky scroll to video time", () => {
    expect(heroScrubProgress(0, 1500, 1000)).toBe(0);
    expect(heroScrubProgress(-250, 1500, 1000)).toBe(0.5);
    expect(heroScrubProgress(-500, 1500, 1000)).toBe(1);
    expect(heroScrubProgress(40, 1500, 1000)).toBe(0);
    expect(heroVideoTime(0.5, 8)).toBe(4);
    expect(heroVideoTime(1, 0)).toBe(0);
  });

  it("starts the stock handoff only after the night-drive scrub is nearly done", () => {
    expect(heroHandoffProgress(0.5)).toBe(0);
    expect(heroHandoffProgress(0.86)).toBe(0);
    expect(heroHandoffProgress(0.93)).toBeCloseTo(0.5, 5);
    expect(heroHandoffProgress(1)).toBe(1);
    expect(heroReleaseProgress(900, 900)).toBe(0);
    expect(heroReleaseProgress(450, 900)).toBe(0.5);
    expect(heroReleaseProgress(0, 900)).toBe(1);
  });

  it("raises the stock heading as the block enters the viewport", () => {
    expect(stockRiseProgress(900, 900)).toBe(0);
    expect(stockRiseProgress(342, 900)).toBe(1);
    expect(stockRiseProgress(585, 900)).toBeCloseTo(0.5, 5);
  });
});
