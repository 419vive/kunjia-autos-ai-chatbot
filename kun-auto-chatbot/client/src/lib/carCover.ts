/** Car-cover reveal: peel past the threshold to uncover, otherwise snap back. */

export const COVER_REVEAL_THRESHOLD = 0.35;
export const COVER_REVEAL_MS = 400;
export const COVER_AXIS_SLOP = 8;
export const COVER_STORE_PREFIX = "kunjia-cover:";

export type CoverStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function coverStorageKey(carId: string | number): string {
  return `${COVER_STORE_PREFIX}${carId}`;
}

export function coverPeelProgress(dx: number, width: number): number {
  if (!(width > 0) || !Number.isFinite(dx)) return 0;
  return Math.min(1, Math.max(0, Math.abs(dx) / width));
}

export function shouldCompleteReveal(progress: number, threshold = COVER_REVEAL_THRESHOLD): boolean {
  return Number.isFinite(progress) && progress >= threshold;
}

export function peelAxis(
  dx: number,
  dy: number,
  slop = COVER_AXIS_SLOP,
): "pending" | "horizontal" | "vertical" {
  if (Math.abs(dx) < slop && Math.abs(dy) < slop) return "pending";
  return Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
}

export function isCoverRemembered(store: CoverStore | null | undefined, carId: string | number): boolean {
  if (!store) return false;
  try {
    return store.getItem(coverStorageKey(carId)) === "1";
  } catch {
    return false;
  }
}

export function rememberCoverReveal(store: CoverStore | null | undefined, carId: string | number): void {
  if (!store) return;
  try {
    store.setItem(coverStorageKey(carId), "1");
  } catch {
    // Private mode can block sessionStorage; the cover still lifts for this view.
  }
}
