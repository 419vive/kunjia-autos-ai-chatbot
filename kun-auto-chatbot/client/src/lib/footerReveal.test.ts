import { describe, expect, it } from "vitest";
import { canRevealFooter } from "./footerReveal";

describe("canRevealFooter", () => {
  it("allows a tall desktop viewport even when the SEO footer is longer than the screen", () => {
    expect(canRevealFooter({ width: 1440, height: 900, footerHeight: 1288, motionOn: true })).toBe(true);
  });

  it("stays static on phones, short screens, and when motion is off", () => {
    expect(canRevealFooter({ width: 390, height: 844, footerHeight: 640, motionOn: true })).toBe(false);
    expect(canRevealFooter({ width: 1440, height: 640, footerHeight: 500, motionOn: true })).toBe(false);
    expect(canRevealFooter({ width: 1440, height: 900, footerHeight: 640, motionOn: false })).toBe(false);
  });
});
