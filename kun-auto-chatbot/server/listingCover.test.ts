import { describe, expect, it } from "vitest";
import { isWideTitleCard, nextCoverIndex } from "../shared/listingCover";

describe("listing cover", () => {
  it("treats the wide 8891 title frames as covers and keeps normal photos", () => {
    expect(isWideTitleCard(1024, 578)).toBe(true);
    expect(isWideTitleCard(1024, 505)).toBe(true);
    expect(isWideTitleCard(1024, 768)).toBe(false);
    expect(isWideTitleCard(768, 1024)).toBe(false);
    expect(isWideTitleCard(0, 0)).toBe(false);
  });

  it("skips a wide first frame only when a later photo exists", () => {
    expect(nextCoverIndex(0, 20, true)).toBe(1);
    expect(nextCoverIndex(1, 20, true)).toBe(2);
    expect(nextCoverIndex(2, 20, true)).toBe(2);
    expect(nextCoverIndex(0, 1, true)).toBe(0);
    expect(nextCoverIndex(0, 5, false)).toBe(0);
  });
});
