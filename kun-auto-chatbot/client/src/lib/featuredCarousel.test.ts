import { describe, expect, it } from "vitest";
import { featuredTiltDeg, nearestCardIndex } from "./featuredCarousel";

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
});
