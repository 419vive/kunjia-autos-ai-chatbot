import { describe, expect, it } from "vitest";
import {
  centerInScroller,
  featuredTiltDeg,
  nearestCardIndex,
  scrollLeftForCenteredCard,
} from "./featuredCarousel";

describe("featured carousel", () => {
  it("picks the card whose center is closest to the viewport center", () => {
    expect(nearestCardIndex(0, 400, [160, 480, 800])).toBe(0);
    expect(nearestCardIndex(300, 400, [160, 480, 800])).toBe(1);
    expect(nearestCardIndex(620, 400, [160, 480, 800])).toBe(2);
  });

  it("tilts neighbors four degrees and leaves the centered card flat", () => {
    expect(featuredTiltDeg(1, 1)).toBe(0);
    expect(featuredTiltDeg(0, 1)).toBe(4);
    expect(featuredTiltDeg(2, 1)).toBe(-4);
  });

  it("measures card centers in the scroller, not the page", () => {
    expect(centerInScroller(0, 80, 116, 200)).toBe(136);
    expect(centerInScroller(240, 80, 116, 200)).toBe(376);
    expect(scrollLeftForCenteredCard(0, 80, 400, 116, 200)).toBe(-64);
  });
});
