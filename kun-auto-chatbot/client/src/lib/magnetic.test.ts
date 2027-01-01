import { describe, expect, it } from "vitest";
import { canUseMagneticPointer, magneticOffset } from "./magnetic";

describe("magneticOffset", () => {
  const box = { left: 0, top: 0, width: 100, height: 40 };

  it("leans toward the cursor and never exceeds 6px", () => {
    const offset = magneticOffset(100, 20, box);
    expect(offset.x).toBeGreaterThan(0);
    expect(Math.hypot(offset.x, offset.y)).toBeLessThanOrEqual(6);
  });

  it("stays still at the centre", () => {
    expect(magneticOffset(50, 20, box)).toEqual({ x: 0, y: 0 });
  });
});

describe("canUseMagneticPointer", () => {
  it("requires a fine pointer", () => {
    expect(canUseMagneticPointer({ matches: true })).toBe(true);
    expect(canUseMagneticPointer({ matches: false })).toBe(false);
  });
});
