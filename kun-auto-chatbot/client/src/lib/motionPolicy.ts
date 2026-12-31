/** Shared guards for the approved UI motion. Decorative and functional motion both stop here. */

export type MotionNavigator = {
  hardwareConcurrency?: number;
  connection?: { saveData?: boolean };
};

export function prefersReducedMotion(
  media: { matches: boolean } | null = typeof window === "undefined"
    ? null
    : window.matchMedia("(prefers-reduced-motion: reduce)"),
): boolean {
  return Boolean(media?.matches);
}

export function isLowEndDevice(
  nav: MotionNavigator | null = typeof navigator === "undefined" ? null : navigator,
): boolean {
  if (!nav) return false;
  const cores = nav.hardwareConcurrency ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  return cores <= 4 || saveData;
}

export function allowUiMotion(
  media?: { matches: boolean } | null,
  nav?: MotionNavigator | null,
): boolean {
  return !prefersReducedMotion(media) && !isLowEndDevice(nav);
}

export function applyMotionDataset(
  root: HTMLElement | null = typeof document === "undefined" ? null : document.documentElement,
): void {
  if (!root) return;
  root.dataset.motion = allowUiMotion() ? "on" : "off";
}
