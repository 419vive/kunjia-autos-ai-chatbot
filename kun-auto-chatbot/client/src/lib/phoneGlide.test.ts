import { describe, expect, it } from "vitest";
import {
  PHONE_OVERLAY_H,
  PHONE_OVERLAY_W,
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
    expect(midTravel.t).toBeCloseTo((0.9 - 0.64) / 0.36, 5);
    expect(midTravel.t).toBeLessThan(1);
    expect(glideStop(1, 4)).toEqual({ from: 2, to: 3, t: 1 });
  });
});

describe("sectionScrollProgress", () => {
  it("maps scroll through the stock section onto 0..1", () => {
    expect(sectionScrollProgress(0, 800, 2000, 900)).toBe(0);
    expect(sectionScrollProgress(4000, 800, 2000, 900)).toBe(1);
    const start = 800 - 900 * 0.42;
    const end = 800 + 2000 - 900 * 0.38;
    expect(sectionScrollProgress(1400, 800, 2000, 900)).toBeCloseTo((1400 - start) / (end - start), 5);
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
  const card = { left: 112, top: 339, right: 1272, bottom: 561, width: 1160, height: 222 };
  const photo = { left: 113, top: 384, right: 289, bottom: 516, width: 176, height: 132 };
  const price = { left: 313, top: 460, right: 539, bottom: 499, width: 226, height: 39 };
  const actions = { left: 983, top: 428, right: 1247, bottom: 536, width: 264, height: 108 };

  it("keeps the runtime phone box off the price, photo key area, and actions", () => {
    const placed = placePhoneOverCard({
      card,
      photo,
      price,
      actions,
      phoneW: PHONE_OVERLAY_W,
      phoneH: PHONE_OVERLAY_H,
      viewW: 1440,
      viewH: 900,
    });
    const box = {
      left: placed.x,
      top: placed.y,
      right: placed.x + PHONE_OVERLAY_W,
      bottom: placed.y + PHONE_OVERLAY_H,
      width: PHONE_OVERLAY_W,
      height: PHONE_OVERLAY_H,
    };
    const key = {
      left: photo.left + photo.width * 0.22,
      top: photo.top + photo.height * 0.2,
      right: photo.right - photo.width * 0.22,
      bottom: photo.bottom - photo.height * 0.2,
      width: photo.width * 0.56,
      height: photo.height * 0.6,
    };
    const actualKey = photoKeyRect(photo);
    expect(actualKey.left).toBeCloseTo(key.left, 5);
    expect(actualKey.top).toBeCloseTo(key.top, 5);
    expect(actualKey.right).toBeCloseTo(key.right, 5);
    expect(actualKey.bottom).toBeCloseTo(key.bottom, 5);
    expect(actualKey.width).toBeCloseTo(key.width, 5);
    expect(actualKey.height).toBeCloseTo(key.height, 5);
    expect(rectsOverlap(box, price)).toBe(false);
    expect(rectsOverlap(box, key)).toBe(false);
    expect(rectsOverlap(box, actions)).toBe(false);
    const overlapW = Math.min(box.right, card.right) - Math.max(box.left, card.left);
    const overlapH = Math.min(box.bottom, card.bottom) - Math.max(box.top, card.top);
    expect(overlapW * overlapH).toBeGreaterThan(PHONE_OVERLAY_W * PHONE_OVERLAY_H * 0.28);
  });
});
