/** Cinematic homepage chapters: hero beats, statement words, showroom push, featured wipe. */

import { SHOP_NAP } from "@shared/shopConfig";
import { clamp01 } from "./heroDrive";

export const HERO_CHAPTER_SEE = "來高雄，看實車";
export const HERO_CHAPTER_PHOTOS = "從照片開始認識每一台車";
export const STATEMENT_LINE = "想看哪台，LINE 問就好。";
export const STATEMENT_WORDS = ["想看", "哪台，", "LINE", "問就好。"] as const;

export const CINE_RAIL = [
  { id: "night", label: "夜景" },
  { id: "shop", label: "店面" },
  { id: "stock", label: "看車" },
] as const;

export type CineRailId = (typeof CINE_RAIL)[number]["id"];

export function heroChapterVisit(nap: typeof SHOP_NAP = SHOP_NAP): string {
  return `到${nap.district}${nap.addressPlain.replace(`${nap.city}市${nap.district}`, "").replace(/\d+號$/, "")}找我們`;
}

export function heroChapterVisitDetail(nap: typeof SHOP_NAP = SHOP_NAP): string {
  const prefix = `${nap.city}市`;
  const local = nap.addressPlain.startsWith(prefix) ? nap.addressPlain.slice(prefix.length) : nap.addressPlain;
  return `${local}・${nap.hoursPublic}`;
}

/** Desktop cinematic motion: fine pointer, tablet/desktop width, no reduced motion, no Save-Data. */
export function canPlayCine(env: {
  width: number;
  pointerFine: boolean;
  reducedMotion: boolean;
  saveData: boolean;
}): boolean {
  return env.width >= 768 && env.pointerFine && !env.reducedMotion && !env.saveData;
}

export function rangeProgress(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.001, end - start));
}

export function beatOpacity(progress: number, start: number, end: number, fade = 0.035): number {
  if (progress <= start - fade || progress >= end + fade) return 0;
  if (progress < start) return clamp01((progress - (start - fade)) / fade);
  if (progress > end) return clamp01(1 - (progress - end) / fade);
  return 1;
}

export function titleFly(progress: number): { scale: number; y: number; opacity: number } {
  const t = rangeProgress(progress, 0, 0.16);
  return {
    scale: 1 + t * 1.72,
    y: t === 0 ? 0 : -(t * 22),
    opacity: 1 - t,
  };
}

export const HERO_BEAT = {
  see: { start: 0.18, end: 0.36 },
  photos: { start: 0.38, end: 0.56 },
  visit: { start: 0.58, end: 0.72 },
  cta: { start: 0.76, end: 0.86 },
} as const;

export function showroomPushScale(progress: number): number {
  return 1 + rangeProgress(progress, 0.42, 1) * 0.38;
}

export function showroomPushShift(progress: number): number {
  const t = rangeProgress(progress, 0.42, 1);
  return t === 0 ? 0 : t * -8;
}

export function statementWordLit(progress: number, index: number, total: number): number {
  if (total <= 0) return 1;
  const start = index / total;
  const end = (index + 0.72) / total;
  return rangeProgress(progress, start, end);
}

export function featuredPinProgress(progress: number, count: number): { index: number; wipe: number } {
  if (count <= 1) return { index: 0, wipe: 0 };
  const scaled = clamp01(progress) * count;
  const index = Math.min(count - 1, Math.floor(scaled));
  const local = scaled - index;
  if (index >= count - 1) return { index: count - 1, wipe: 0 };
  const wipe = local < 0.62 ? 0 : clamp01((local - 0.62) / 0.38);
  return { index, wipe };
}

export function cineRailFromTops(
  walkTop: number,
  featuredTop: number,
  stockTop: number,
  viewH: number,
): CineRailId {
  if (stockTop < viewH * 0.55 || featuredTop < viewH * 0.45) return "stock";
  if (walkTop < viewH * 0.55) return "shop";
  return "night";
}
