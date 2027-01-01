import { describe, expect, it } from "vitest";
import {
  canGalleryAutoAdvance,
  newestAvailableId,
  parseListingPhotos,
  photoCounterLabel,
  vehiclePhotoAlt,
  wrapPhotoIndex,
} from "./vehicleGallery";

describe("vehicleGallery", () => {
  it("parses pipe and JSON listing photos and drops blanks", () => {
    expect(parseListingPhotos("https://a.jpg| https://b.jpg |")).toEqual([
      "https://a.jpg",
      "https://b.jpg",
    ]);
    expect(parseListingPhotos('["https://a.jpg","","https://b.jpg"]')).toEqual([
      "https://a.jpg",
      "https://b.jpg",
    ]);
    expect(parseListingPhotos("")).toEqual([]);
  });

  it("wraps the photo index and formats the counter", () => {
    expect(wrapPhotoIndex(-1, 11)).toBe(10);
    expect(wrapPhotoIndex(11, 11)).toBe(0);
    expect(photoCounterLabel(2, 12)).toBe("3/12");
  });

  it("builds alt text from the real model name and index", () => {
    expect(vehiclePhotoAlt("BMW X1 sDrive20i", 2)).toBe("BMW X1 sDrive20i 照片 3");
  });

  it("auto-advances only on an unpaused desktop with motion allowed", () => {
    expect(canGalleryAutoAdvance({ photoCount: 11, desktop: true, reducedMotion: false, paused: false })).toBe(true);
    expect(canGalleryAutoAdvance({ photoCount: 11, desktop: false, reducedMotion: false, paused: false })).toBe(false);
    expect(canGalleryAutoAdvance({ photoCount: 11, desktop: true, reducedMotion: true, paused: false })).toBe(false);
    expect(canGalleryAutoAdvance({ photoCount: 11, desktop: true, reducedMotion: false, paused: true })).toBe(false);
    expect(canGalleryAutoAdvance({ photoCount: 1, desktop: true, reducedMotion: false, paused: false })).toBe(false);
  });

  it("picks the newest available listing by createdAt, then id", () => {
    expect(
      newestAvailableId([
        { id: 15, status: "available", createdAt: "2026-04-01T03:44:34.000Z" },
        { id: 43, status: "available", createdAt: "2026-12-25T06:12:15.000Z" },
        { id: 9, status: "sold", createdAt: "2026-12-30T00:00:00.000Z" },
      ]),
    ).toBe(43);
  });
});
