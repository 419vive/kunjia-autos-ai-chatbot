/** Homepage night-drive hero: copy, media gates, and scroll-scrub math. */

import { SHOP_NAP } from "@shared/shopConfig";

export const HERO_POSTER_SRC = "/hero/hero-poster.webp";
export const HERO_MOBILE_SRC = "/hero/hero-mobile.webp";
export const HERO_WEBM_SRC = "/hero/hero-drive.webm";
export const HERO_MP4_SRC = "/hero/hero-drive.mp4";
export const HERO_POSTER_SIZE = { width: 1600, height: 900 } as const;
export const HERO_MOBILE_SIZE = { width: 900, height: 1600 } as const;

export type HeroDriveEnv = {
  width: number;
  pointerFine: boolean;
  reducedMotion: boolean;
  saveData: boolean;
};

export function canScrubHeroDrive(env: HeroDriveEnv): boolean {
  return env.width >= 768 && env.pointerFine && !env.reducedMotion && !env.saveData;
}

export function readHeroDriveEnv(
  win: Window = window,
): HeroDriveEnv {
  const connection = (win.navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return {
    width: win.innerWidth,
    pointerFine: win.matchMedia("(pointer: fine)").matches,
    reducedMotion: win.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: Boolean(connection?.saveData),
  };
}

export function heroDriveHeadline(nap: typeof SHOP_NAP = SHOP_NAP): string {
  return `${nap.city}二手車｜${nap.name}`;
}

export function heroDriveSubline(nap: typeof SHOP_NAP = SHOP_NAP): string {
  const prefix = `${nap.city}市`;
  const local = nap.addressPlain.startsWith(prefix) ? nap.addressPlain.slice(prefix.length) : nap.addressPlain;
  return `${local}・${nap.hoursPublic}`;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Progress through a sticky scrub section: 0 at pin start, 1 when the pin releases. */
export function heroScrubProgress(sectionStart: number, sectionHeight: number, viewportHeight: number): number {
  const span = Math.max(1, sectionHeight - viewportHeight);
  return clamp01(-sectionStart / span);
}

export function heroVideoTime(progress: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return clamp01(progress) * duration;
}

/** Last stretch of the sticky scrub, used for the scene-change into the stock list. */
export const HERO_HANDOFF_START = 0.86;

export function heroHandoffProgress(scrubProgress: number, start = HERO_HANDOFF_START): number {
  if (scrubProgress <= start) return 0;
  return clamp01((scrubProgress - start) / Math.max(0.001, 1 - start));
}

/** 0 while the sticky pin still fills the view, 1 after the hero has scrolled away. */
export function heroReleaseProgress(sectionBottom: number, viewportHeight: number): number {
  return clamp01(1 - sectionBottom / Math.max(1, viewportHeight));
}

/** 0 before the stock block enters, 1 once the heading has risen into place. */
export function stockRiseProgress(stockTop: number, viewportHeight: number): number {
  const start = viewportHeight * 0.92;
  const end = viewportHeight * 0.38;
  return clamp01((start - stockTop) / Math.max(1, start - end));
}
