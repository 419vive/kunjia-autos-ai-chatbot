/**
 * 8891 cover frames are wide title cards (about 1024×578 or wider) with
 * burned-in model text. Real listing photos are closer to 4:3 or portrait.
 * Skip a wide frame only when a later photo of the same car exists.
 */
export const WIDE_TITLE_RATIO = 1.7;

export function isWideTitleCard(width: number, height: number): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  return width / height >= WIDE_TITLE_RATIO;
}

/** Advance at most twice, and only while another photo remains. */
export function nextCoverIndex(current: number, count: number, wide: boolean): number {
  if (!wide || current >= 2 || current >= count - 1) return current;
  return current + 1;
}
