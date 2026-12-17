/**
 * Card and runway covers use a real listing photo.
 * Wide 8891 title cards are about 1024×578. After one of those, the next
 * portrait frames on this shop's listings are detail shots (steering wheel,
 * keys), not the car. A portrait that is the first photo is kept — some
 * exteriors are shot that way. Nothing here generates an image.
 *
 * If that shape test still picks the wrong frame, set LISTING_COVERS
 * to a photo index for that vehicle id or 8891 external id.
 */
export const WIDE_TITLE_RATIO = 1.7;

/** How many leading frames we will step past before keeping one. */
export const COVER_SKIP_LIMIT = 8;

/**
 * Optional. Vehicle id or 8891 external id → listing photo index.
 * Tucson's first landscape frame is a grille crop; photo 7 is the full side.
 */
export const LISTING_COVERS: Readonly<Record<string, number>> = {
  "30": 7,
  "4807206": 7,
};

const INTERIOR_URL = /內裝|座艙|中控|方向盤|interior|cabin|inside|steering/i;

export function isWideTitleCard(width: number, height: number): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  return width / height >= WIDE_TITLE_RATIO;
}

export function urlLooksInterior(url: string): boolean {
  let text = url;
  try {
    text = decodeURIComponent(url);
  } catch {
    text = url;
  }
  return INTERIOR_URL.test(text);
}

export function listingCoverOverride(
  ids: readonly string[],
  count: number,
  covers: Readonly<Record<string, number>> = LISTING_COVERS,
): number | null {
  for (const id of ids) {
    const index = covers[id];
    if (Number.isInteger(index) && index >= 0 && index < count) return index;
  }
  return null;
}

/**
 * Skip a wide title card. After one has been skipped, also skip portrait
 * detail frames. A later photo must exist; the caller enforces that.
 */
export function shouldSkipCoverFrame(width: number, height: number, skippedTitle: boolean): boolean {
  if (isWideTitleCard(width, height)) return true;
  return skippedTitle && width > 0 && height > width;
}

/** Step forward while this frame is a title card or a detail shot, and another photo remains. */
export function nextCoverIndex(current: number, count: number, skip: boolean): number {
  if (!skip || current >= count - 1 || current >= COVER_SKIP_LIMIT) return current;
  return current + 1;
}
