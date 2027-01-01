import { describe, expect, it } from "vitest";
import {
  COVER_REVEAL_THRESHOLD,
  coverPeelProgress,
  coverStorageKey,
  isCoverRemembered,
  peelAxis,
  rememberCoverReveal,
  shouldCompleteReveal,
} from "./carCover";

function memoryStore(seed: Record<string, string> = {}) {
  const data = { ...seed };
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
    data,
  };
}

describe("car cover reveal", () => {
  it("completes at 35% and snaps back below that", () => {
    expect(COVER_REVEAL_THRESHOLD).toBe(0.35);
    expect(shouldCompleteReveal(0.34)).toBe(false);
    expect(shouldCompleteReveal(0.35)).toBe(true);
    expect(shouldCompleteReveal(0.9)).toBe(true);
    expect(coverPeelProgress(-140, 400)).toBe(0.35);
    expect(shouldCompleteReveal(coverPeelProgress(80, 400))).toBe(false);
  });

  it("remembers a revealed car in session storage", () => {
    const store = memoryStore();
    expect(isCoverRemembered(store, 15)).toBe(false);
    rememberCoverReveal(store, 15);
    expect(store.data[coverStorageKey(15)]).toBe("1");
    expect(isCoverRemembered(store, 15)).toBe(true);
    expect(isCoverRemembered(store, 16)).toBe(false);
  });

  it("treats a mostly vertical move as page scroll, not a peel", () => {
    expect(peelAxis(3, 2)).toBe("pending");
    expect(peelAxis(20, 6)).toBe("horizontal");
    expect(peelAxis(6, 20)).toBe("vertical");
  });
});
