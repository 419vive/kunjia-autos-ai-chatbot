/** Desktop stock-row hover: photo follows the cursor on the horizontal axis only. */

export const HOVER_INDEX_MS = 180;
export const HOVER_PHOTO_WIDTH = 168;

export function hoverPhotoX(
  clientX: number,
  rowLeft: number,
  rowWidth: number,
  photoWidth = HOVER_PHOTO_WIDTH,
  minX = 0,
  maxX = Math.max(0, rowWidth - photoWidth),
): number {
  const raw = clientX - rowLeft - photoWidth / 2;
  if (maxX < minX) return minX;
  return Math.min(maxX, Math.max(minX, raw));
}
