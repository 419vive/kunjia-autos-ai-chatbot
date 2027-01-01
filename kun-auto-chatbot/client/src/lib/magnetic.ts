/** Desktop magnetic pull, clamped so the LINE button never travels more than 6px. */

export const MAGNETIC_MAX_PX = 6;
export const MAGNETIC_MS = 250;

export function magneticOffset(
  clientX: number,
  clientY: number,
  box: { left: number; top: number; width: number; height: number },
  maxPx = MAGNETIC_MAX_PX,
): { x: number; y: number } {
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) return { x: 0, y: 0 };
  const pull = Math.min(maxPx, dist * 0.18);
  return {
    x: (dx / dist) * pull,
    y: (dy / dist) * pull,
  };
}

export function canUseMagneticPointer(
  media: { matches: boolean } | null = typeof window === "undefined"
    ? null
    : window.matchMedia("(pointer: fine)"),
): boolean {
  return Boolean(media?.matches);
}
