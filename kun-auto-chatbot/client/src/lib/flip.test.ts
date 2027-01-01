import { describe, expect, it } from "vitest";
import { flipMoved, invertFlip } from "./flip";

describe("invertFlip", () => {
  it("returns the delta that puts Last back at First", () => {
    expect(invertFlip({ left: 40, top: 80 }, { left: 10, top: 200 })).toEqual({ dx: 30, dy: -120 });
  });

  it("treats a sub-pixel shift as unmoved", () => {
    expect(flipMoved({ dx: 0.2, dy: -0.3 })).toBe(false);
    expect(flipMoved({ dx: 12, dy: 0 })).toBe(true);
  });
});
