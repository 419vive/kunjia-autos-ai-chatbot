import { describe, expect, it } from "vitest";
import { allowUiMotion, isLowEndDevice, prefersReducedMotion } from "./motionPolicy";

describe("motionPolicy", () => {
  it("honors prefers-reduced-motion", () => {
    expect(prefersReducedMotion({ matches: true })).toBe(true);
    expect(allowUiMotion({ matches: true }, { hardwareConcurrency: 8 })).toBe(false);
  });

  it("treats 4 cores or saveData as low-end", () => {
    expect(isLowEndDevice({ hardwareConcurrency: 4 })).toBe(true);
    expect(isLowEndDevice({ hardwareConcurrency: 8, connection: { saveData: true } })).toBe(true);
    expect(isLowEndDevice({ hardwareConcurrency: 8 })).toBe(false);
  });

  it("allows motion on a capable device with motion enabled", () => {
    expect(allowUiMotion({ matches: false }, { hardwareConcurrency: 8 })).toBe(true);
  });
});
