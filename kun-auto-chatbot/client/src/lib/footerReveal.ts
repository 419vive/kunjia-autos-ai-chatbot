/** Desktop curtain footer: wide and tall enough for address, phone, and LINE. */

export const FOOTER_REVEAL_MIN_WIDTH = 1024;
export const FOOTER_REVEAL_MIN_HEIGHT = 700;

export function canRevealFooter(input: {
  width: number;
  height: number;
  footerHeight: number;
  motionOn: boolean;
}): boolean {
  if (!input.motionOn) return false;
  if (input.width < FOOTER_REVEAL_MIN_WIDTH) return false;
  if (input.height < FOOTER_REVEAL_MIN_HEIGHT) return false;
  return input.footerHeight > 0;
}
