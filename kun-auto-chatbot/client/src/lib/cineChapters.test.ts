import { describe, expect, it } from "vitest";
import { SHOP_NAP } from "@shared/shopConfig";
import {
  beatOpacity,
  canPlayCine,
  cineRailFromTops,
  featuredPinProgress,
  heroChapterVisit,
  heroChapterVisitDetail,
  showroomPushScale,
  showroomPushShift,
  statementWordLit,
  titleFly,
} from "./cineChapters";

describe("cineChapters", () => {
  it("plays cinematic motion only on a fine-pointer tablet or desktop with motion", () => {
    expect(canPlayCine({ width: 1440, pointerFine: true, reducedMotion: false, saveData: false })).toBe(true);
    expect(canPlayCine({ width: 820, pointerFine: true, reducedMotion: false, saveData: false })).toBe(true);
    expect(canPlayCine({ width: 390, pointerFine: true, reducedMotion: false, saveData: false })).toBe(false);
    expect(canPlayCine({ width: 1440, pointerFine: false, reducedMotion: false, saveData: false })).toBe(false);
    expect(canPlayCine({ width: 1440, pointerFine: true, reducedMotion: true, saveData: false })).toBe(false);
    expect(canPlayCine({ width: 1440, pointerFine: true, reducedMotion: false, saveData: true })).toBe(false);
  });

  it("builds the visit chapter from SHOP_NAP", () => {
    expect(heroChapterVisit()).toBe("到三民區大順二路找我們");
    expect(heroChapterVisitDetail()).toContain(SHOP_NAP.district);
    expect(heroChapterVisitDetail()).toContain(SHOP_NAP.hoursPublic);
  });

  it("flies the opening title past the viewer, then holds later beats", () => {
    expect(titleFly(0)).toEqual({ scale: 1, y: 0, opacity: 1 });
    expect(titleFly(0.16).opacity).toBe(0);
    expect(titleFly(0.16).scale).toBeGreaterThan(2);
    expect(beatOpacity(0.26, 0.18, 0.36)).toBe(1);
    expect(beatOpacity(0.05, 0.18, 0.36)).toBe(0);
  });

  it("pushes the showroom photo in and lights statement words in order", () => {
    expect(showroomPushScale(0.2)).toBe(1);
    expect(showroomPushScale(1)).toBeCloseTo(1.38, 5);
    expect(showroomPushShift(0.2)).toBe(0);
    expect(showroomPushShift(1)).toBeCloseTo(-8, 5);
    expect(statementWordLit(0, 0, 4)).toBe(0);
    expect(statementWordLit(1, 3, 4)).toBe(1);
    expect(statementWordLit(0.2, 3, 4)).toBe(0);
  });

  it("wipes to the next featured car near the end of each pin", () => {
    expect(featuredPinProgress(0, 5)).toEqual({ index: 0, wipe: 0 });
    expect(featuredPinProgress(0.1, 5).index).toBe(0);
    expect(featuredPinProgress(0.19, 5).wipe).toBeGreaterThan(0);
    expect(featuredPinProgress(0.21, 5).index).toBe(1);
    expect(featuredPinProgress(1, 5)).toEqual({ index: 4, wipe: 0 });
  });

  it("maps viewport position onto the three rail chapters", () => {
    expect(cineRailFromTops(900, 1600, 2200, 900)).toBe("night");
    expect(cineRailFromTops(200, 1200, 2000, 900)).toBe("shop");
    expect(cineRailFromTops(-800, 200, 1400, 900)).toBe("stock");
  });
});
