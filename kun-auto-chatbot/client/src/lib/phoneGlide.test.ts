import { describe, expect, it } from "vitest";
import {
  cardVisibleEnough,
  glideStop,
  glideStopForCards,
  isInStockStatus,
  phoneGlideAllowed,
  photoKeyRect,
  placePhoneOverCard,
  rectsOverlap,
  sectionScrollProgress,
} from "./phoneGlide";

describe("phoneGlideAllowed", () => {
  it("runs only on a fine pointer, wide screen, and motion allowed", () => {
    expect(phoneGlideAllowed({ pointerFine: true, minWidth1024: true, reducedMotion: false })).toBe(true);
    expect(phoneGlideAllowed({ pointerFine: false, minWidth1024: true, reducedMotion: false })).toBe(false);
    expect(phoneGlideAllowed({ pointerFine: true, minWidth1024: false, reducedMotion: false })).toBe(false);
    expect(phoneGlideAllowed({ pointerFine: true, minWidth1024: true, reducedMotion: true })).toBe(false);
    expect(phoneGlideAllowed({ pointerFine: true, minWidth1024: true, reducedMotion: false, motionOff: true })).toBe(false);
  });
});

describe("isInStockStatus", () => {
  it("skips sold and reserved cards", () => {
    expect(isInStockStatus("available")).toBe(true);
    expect(isInStockStatus(undefined)).toBe(true);
    expect(isInStockStatus("sold")).toBe(false);
    expect(isInStockStatus("reserved")).toBe(false);
  });
});

describe("glideStop", () => {
  it("holds on one card, then travels to the next", () => {
    expect(glideStop(0, 4)).toEqual({ from: 0, to: 0, t: 0 });
    expect(glideStop(0.1, 4).to).toBe(0);
    const midTravel = glideStop(0.3, 4);
    expect(midTravel.from).toBe(0);
    expect(midTravel.to).toBe(1);
    expect(midTravel.t).toBeGreaterThan(0);
    expect(glideStop(1, 4)).toEqual({ from: 2, to: 3, t: 1 });
  });
});

describe("sectionScrollProgress", () => {
  it("maps scroll through the stock section onto 0..1", () => {
    expect(sectionScrollProgress(0, 800, 2000, 900)).toBe(0);
    expect(sectionScrollProgress(4000, 800, 2000, 900)).toBe(1);
    const mid = sectionScrollProgress(1400, 800, 2000, 900);
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(0.8);
  });
});

describe("glideStopForCards", () => {
  const viewH = 900;
  const card = (top: number, height = 280) => ({
    left: 80,
    top,
    right: 900,
    bottom: top + height,
    width: 820,
    height,
  });

  it("holds on the in-stock card under the focus line", () => {
    const cards = [card(40), card(340), card(640)];
    expect(glideStopForCards(cards, viewH)).toEqual({ from: 1, to: 1, t: 0 });
  });

  it("hides when the card that progress would select has scrolled offscreen", () => {
    const offscreen = card(-400);
    expect(cardVisibleEnough(offscreen, viewH)).toBe(false);
    expect(glideStopForCards([offscreen, card(40)], viewH)).toEqual({ from: 1, to: 1, t: 0 });
    expect(glideStopForCards([offscreen], viewH)).toBeNull();
  });

  it("hides while the focus line is over a sold gap between in-stock cards", () => {
    const cards = [card(-20, 200), card(620, 200)];
    expect(glideStopForCards(cards, viewH)).toBeNull();
  });

  it("travels across a small gap between neighboring in-stock cards", () => {
    const cards = [card(40, 320), card(400, 320)];
    const stop = glideStopForCards(cards, viewH);
    expect(stop?.from).toBe(0);
    expect(stop?.to).toBe(1);
    expect(stop?.t).toBeGreaterThan(0);
    expect(stop?.t).toBeLessThan(1);
  });
});

describe("placePhoneOverCard", () => {
  const card = { left: 80, top: 120, right: 420, bottom: 620, width: 340, height: 500 };
  const photo = { left: 80, top: 120, right: 420, bottom: 375, width: 340, height: 255 };
  const price = { left: 104, top: 430, right: 210, bottom: 468, width: 106, height: 38 };
  const actions = { left: 250, top: 500, right: 400, bottom: 600, width: 150, height: 100 };

  it("keeps the phone off the price and the photo key area", () => {
    const placed = placePhoneOverCard({
      card,
      photo,
      price,
      actions,
      viewW: 1440,
      viewH: 900,
    });
    const box = {
      left: placed.x,
      top: placed.y,
      right: placed.x + 148,
      bottom: placed.y + 328,
      width: 148,
      height: 328,
    };
    expect(rectsOverlap(box, price)).toBe(false);
    expect(rectsOverlap(box, photoKeyRect(photo))).toBe(false);
    expect(rectsOverlap(box, actions)).toBe(false);
  });
});
