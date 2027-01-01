/** Helpers for the homepage mobile scroll effects. */

export const FX_LINE_MS = 480;
export const FX_COUNT_MS = 800;
export const FX_PHOTO_MS = 520;
export const FX_SHINE_MS = 600;
export const FX_SHINE_GAP_MS = 30_000;
export const FX_SHINE_MAX = 3;

export function unsoldCount(
  vehicles: { status?: string | null }[] | undefined | null,
): number {
  return (vehicles ?? []).filter((vehicle) => (vehicle.status ?? "available") === "available").length;
}

export function easeOutCubic(t: number): number {
  const x = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return 1 - (1 - x) ** 3;
}

export function countAt(elapsedMs: number, target: number, durationMs = FX_COUNT_MS): number {
  if (target <= 0) return 0;
  if (elapsedMs >= durationMs) return target;
  if (elapsedMs <= 0) return 0;
  return Math.round(easeOutCubic(elapsedMs / durationMs) * target);
}

export function canShine(now: number, lastAt: number, played: number): boolean {
  if (played >= FX_SHINE_MAX) return false;
  if (played <= 0) return true;
  return now - lastAt >= FX_SHINE_GAP_MS;
}

export function supportsViewTimeline(
  css: { supports?: (property: string, value: string) => boolean } | null = typeof CSS === "undefined" ? null : CSS,
): boolean {
  try {
    return Boolean(css?.supports?.("animation-timeline", "view()"));
  } catch {
    return false;
  }
}
