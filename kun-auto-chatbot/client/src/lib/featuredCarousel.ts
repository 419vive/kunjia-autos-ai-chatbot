/** Homepage newest-stock carousel helpers. Native scroll-snap does the swipe. */

export const FEATURED_HINT_KEY = "kunjia-featured-swipe-hint";

export function nearestCardIndex(
  scrollLeft: number,
  viewportWidth: number,
  cardCenters: readonly number[],
): number {
  if (cardCenters.length === 0) return 0;
  const mid = scrollLeft + viewportWidth / 2;
  let best = 0;
  let dist = Infinity;
  for (let i = 0; i < cardCenters.length; i += 1) {
    const next = Math.abs(cardCenters[i]! - mid);
    if (next < dist) {
      dist = next;
      best = i;
    }
  }
  return best;
}

export function featuredTiltDeg(index: number, centered: number): number {
  if (index === centered) return 0;
  return index < centered ? 4 : -4;
}
