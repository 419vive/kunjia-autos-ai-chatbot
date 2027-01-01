import { describe, expect, it } from "vitest";
import { stageFromProgress } from "./carAssembly";
import {
  ASSEMBLY_AUTOPLAY_MS,
  ASSEMBLY_SCROLL_MS,
  autoplayProgress,
  hasPlayedAssemblyAutoplay,
  markAssemblyAutoplayPlayed,
  shouldStartAssemblyAutoplay,
  stockLandingScrollY,
} from "./assemblyAutoplay";

describe("assembly autoplay", () => {
  it("plays the four stages across a 4.5s timeline and holds each label", () => {
    expect(ASSEMBLY_AUTOPLAY_MS).toBe(4500);
    expect(ASSEMBLY_SCROLL_MS).toBe(800);
    expect(autoplayProgress(0)).toBe(0);
    expect(stageFromProgress(autoplayProgress(0))).toBe(1);
    expect(stageFromProgress(autoplayProgress(ASSEMBLY_AUTOPLAY_MS * 0.25))).toBe(2);
    expect(stageFromProgress(autoplayProgress(ASSEMBLY_AUTOPLAY_MS * 0.5))).toBe(3);
    expect(stageFromProgress(autoplayProgress(ASSEMBLY_AUTOPLAY_MS * 0.75))).toBe(4);
    expect(autoplayProgress(ASSEMBLY_AUTOPLAY_MS)).toBe(1);
    expect(autoplayProgress(ASSEMBLY_AUTOPLAY_MS + 400)).toBe(1);
  });

  it("starts only on the first capable desktop view that is mostly visible", () => {
    const ready = {
      interactive: true,
      ready3d: true,
      visibleRatio: 0.6,
      reducedMotion: false,
      alreadyPlayed: false,
      scrolledPast: false,
    };
    expect(shouldStartAssemblyAutoplay(ready)).toBe(true);
    expect(shouldStartAssemblyAutoplay({ ...ready, visibleRatio: 0.59 })).toBe(false);
    expect(shouldStartAssemblyAutoplay({ ...ready, interactive: false })).toBe(false);
    expect(shouldStartAssemblyAutoplay({ ...ready, ready3d: false })).toBe(false);
    expect(shouldStartAssemblyAutoplay({ ...ready, reducedMotion: true })).toBe(false);
    expect(shouldStartAssemblyAutoplay({ ...ready, alreadyPlayed: true })).toBe(false);
    expect(shouldStartAssemblyAutoplay({ ...ready, scrolledPast: true })).toBe(false);
  });

  it("lands the stock heading under the sticky header and filter bar", () => {
    expect(stockLandingScrollY(1800, 56, 148, 12)).toBe(1584);
    expect(stockLandingScrollY(40, 56, 148, 12)).toBe(0);
  });

  it("remembers the visit in session storage", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    expect(hasPlayedAssemblyAutoplay(storage)).toBe(false);
    markAssemblyAutoplayPlayed(storage);
    expect(hasPlayedAssemblyAutoplay(storage)).toBe(true);
  });
});
