import { describe, expect, it } from "vitest";
import {
  isWideTitleCard,
  listingCoverOverride,
  nextCoverIndex,
  shouldSkipCoverFrame,
  urlLooksInterior,
} from "../shared/listingCover";

describe("listing cover", () => {
  it("treats the wide 8891 title frames as covers and keeps normal photos", () => {
    expect(isWideTitleCard(1024, 578)).toBe(true);
    expect(isWideTitleCard(1024, 505)).toBe(true);
    expect(isWideTitleCard(1024, 768)).toBe(false);
    expect(isWideTitleCard(768, 1024)).toBe(false);
    expect(isWideTitleCard(0, 0)).toBe(false);
  });

  it("skips a wide title card, then the portrait detail shots after it, and keeps a landscape exterior", () => {
    const frames = [
      { width: 1024, height: 578 },
      { width: 769, height: 1024 },
      { width: 769, height: 1024 },
      { width: 1024, height: 768 },
    ];
    let index = 0;
    let skippedTitle = false;
    for (const frame of frames) {
      const skip = shouldSkipCoverFrame(frame.width, frame.height, skippedTitle);
      if (isWideTitleCard(frame.width, frame.height)) skippedTitle = true;
      const next = nextCoverIndex(index, frames.length, skip);
      if (next === index) break;
      index = next;
    }
    expect(index).toBe(3);
  });

  it("keeps a portrait photo when it is the first frame", () => {
    expect(shouldSkipCoverFrame(768, 1024, false)).toBe(false);
    expect(shouldSkipCoverFrame(769, 1024, true)).toBe(true);
    expect(nextCoverIndex(0, 8, false)).toBe(0);
  });

  it("stops when no later photo remains", () => {
    expect(nextCoverIndex(0, 1, true)).toBe(0);
    expect(nextCoverIndex(8, 20, true)).toBe(8);
  });

  it("notices an interior only when the listing url already says so", () => {
    expect(urlLooksInterior("https://photo.example/內裝-cabin.jpg")).toBe(true);
    expect(urlLooksInterior("https://photo.8891.com.tw/17902525714603029199.jpg")).toBe(false);
  });

  it("uses an explicit index only when that photo exists", () => {
    const covers = { "30": 7, "4807206": 7 };
    expect(listingCoverOverride(["30"], 20, covers)).toBe(7);
    expect(listingCoverOverride(["4807206"], 20, covers)).toBe(7);
    expect(listingCoverOverride(["30"], 7, covers)).toBe(null);
    expect(listingCoverOverride(["missing"], 5, covers)).toBe(null);
  });
});
