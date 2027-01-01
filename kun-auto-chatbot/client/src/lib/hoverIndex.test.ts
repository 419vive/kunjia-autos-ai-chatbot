import { describe, expect, it } from "vitest";
import { HOVER_INDEX_MS, hoverPhotoX } from "./hoverIndex";

describe("hoverPhotoX", () => {
  it("keeps the photo inside the row and follows the cursor horizontally", () => {
    expect(HOVER_INDEX_MS).toBe(180);
    expect(hoverPhotoX(100, 0, 800, 168)).toBe(16);
    expect(hoverPhotoX(0, 0, 800, 168)).toBe(0);
    expect(hoverPhotoX(800, 0, 800, 168)).toBe(632);
    expect(hoverPhotoX(700, 0, 800, 168, 200, 420)).toBe(420);
    expect(hoverPhotoX(700, 0, 800, 168, 500, 200)).toBe(500);
  });
});
