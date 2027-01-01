/** Desktop stock-grid phone glide: hold on one in-stock card, then travel to the next. */

export const PHONE_GLIDE_HOLD = 0.64;
export const PHONE_FRAME_W = 148;
export const PHONE_FRAME_H = 292;
export const PHONE_CAPTION_H = 36;
export const PHONE_GAP = 8;
export const PHONE_OVERLAY_W = 188;
export const PHONE_OVERLAY_H = PHONE_FRAME_H + PHONE_GAP + PHONE_CAPTION_H;

export type GlideRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export type GlideStop = {
  from: number;
  to: number;
  t: number;
};

export function phoneGlideAllowed(input: {
  pointerFine: boolean;
  minWidth1024: boolean;
  reducedMotion: boolean;
  motionOff?: boolean;
}): boolean {
  return input.pointerFine && input.minWidth1024 && !input.reducedMotion && !input.motionOff;
}

export function isInStockStatus(status: string | null | undefined): boolean {
  const value = (status ?? "available").trim();
  return value === "" || value === "available";
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function sectionScrollProgress(
  scrollY: number,
  sectionTop: number,
  sectionHeight: number,
  viewH: number,
): number {
  const start = sectionTop - viewH * 0.42;
  const end = sectionTop + Math.max(sectionHeight, 1) - viewH * 0.38;
  if (end <= start) return 0;
  return clamp01((scrollY - start) / (end - start));
}

export function glideStop(progress: number, count: number, hold = PHONE_GLIDE_HOLD): GlideStop {
  if (count <= 0) return { from: 0, to: 0, t: 0 };
  if (count === 1) return { from: 0, to: 0, t: 0 };
  const scaled = clamp01(progress) * (count - 1);
  const from = Math.min(count - 2, Math.floor(scaled));
  const local = scaled - from;
  if (local <= hold) return { from, to: from, t: 0 };
  const t = (local - hold) / Math.max(1 - hold, 0.001);
  return { from, to: from + 1, t: clamp01(t) };
}

export function cardVisibleEnough(card: GlideRect, viewH: number, minRatio = 0.28): boolean {
  const visible = Math.min(card.bottom, viewH) - Math.max(card.top, 0);
  if (visible <= 0) return false;
  return visible >= Math.min(card.height, viewH) * minRatio;
}

/** Pick the in-stock card under the focus line. Hide when that car is offscreen or a sold gap is in view. */
export function glideStopForCards(cards: GlideRect[], viewH: number, focusRatio = 0.42): GlideStop | null {
  if (cards.length === 0 || viewH <= 0) return null;
  const focus = viewH * focusRatio;

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i]!;
    if (focus >= card.top && focus <= card.bottom) {
      if (!cardVisibleEnough(card, viewH)) return null;
      return { from: i, to: i, t: 0 };
    }
  }

  for (let i = 0; i < cards.length - 1; i++) {
    const from = cards[i]!;
    const to = cards[i + 1]!;
    if (focus <= from.bottom || focus >= to.top) continue;
    const gap = to.top - from.bottom;
    const adjacent = gap <= Math.max(48, from.height * 0.28);
    if (!adjacent) return null;
    if (from.bottom < 0 || to.top > viewH) return null;
    return { from: i, to: i + 1, t: clamp01((focus - from.bottom) / Math.max(gap, 1)) };
  }

  const first = cards[0]!;
  if (focus < first.top && cardVisibleEnough(first, viewH, 0.3)) {
    return { from: 0, to: 0, t: 0 };
  }
  const lastIndex = cards.length - 1;
  const last = cards[lastIndex]!;
  if (focus > last.bottom && cardVisibleEnough(last, viewH, 0.3)) {
    return { from: lastIndex, to: lastIndex, t: 0 };
  }
  return null;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function rectsOverlap(a: GlideRect, b: GlideRect, pad = 0): boolean {
  return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
}

export function photoKeyRect(photo: GlideRect): GlideRect {
  const dx = photo.width * 0.22;
  const dy = photo.height * 0.2;
  return {
    left: photo.left + dx,
    top: photo.top + dy,
    width: Math.max(0, photo.width - dx * 2),
    height: Math.max(0, photo.height - dy * 2),
    right: photo.right - dx,
    bottom: photo.bottom - dy,
  };
}

function boxAt(x: number, y: number, w: number, h: number): GlideRect {
  return { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
}

function overlapArea(a: GlideRect, b: GlideRect): number {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  if (w <= 0 || h <= 0) return 0;
  return w * h;
}

export function placePhoneOverCard(input: {
  card: GlideRect;
  photo: GlideRect | null;
  price: GlideRect | null;
  actions?: GlideRect | null;
  phoneW?: number;
  phoneH?: number;
  viewW: number;
  viewH: number;
}): { x: number; y: number } {
  const phoneW = input.phoneW ?? PHONE_OVERLAY_W;
  const phoneH = input.phoneH ?? PHONE_OVERLAY_H;
  const { card, photo, price, viewW, viewH } = input;
  const actions = input.actions ?? null;
  const forbidden: GlideRect[] = [];
  if (price) forbidden.push(price);
  if (photo) forbidden.push(photoKeyRect(photo));
  if (actions) forbidden.push(actions);

  const belowPhoto = (photo?.bottom ?? card.top + card.height * 0.42) + 8;
  const leftOfActions = (actions?.left ?? card.right) - phoneW - 10;
  const candidates = [
    { x: leftOfActions, y: card.top + Math.max(8, (card.height - phoneH) / 2) },
    { x: (price?.right ?? card.left) + 16, y: card.top + 12 },
    { x: card.left + (photo?.width ?? card.width * 0.28) + 12, y: card.top + 10 },
    { x: card.right - phoneW - 12, y: belowPhoto },
    { x: card.left + card.width * 0.42, y: belowPhoto },
    { x: Math.min(card.right + 8, viewW - phoneW - 8), y: card.top + 24 },
  ];

  let best = candidates[0]!;
  let bestScore = Infinity;
  for (const candidate of candidates) {
    const x = Math.min(Math.max(8, candidate.x), Math.max(8, viewW - phoneW - 8));
    const y = Math.min(Math.max(8, candidate.y), Math.max(8, viewH - phoneH - 8));
    const box = boxAt(x, y, phoneW, phoneH);
    const hit = forbidden.reduce((sum, rect) => sum + overlapArea(box, rect), 0);
    const outsideCard = overlapArea(box, card) < phoneW * phoneH * 0.28 ? 8000 : 0;
    const score = hit * 40 + outsideCard + Math.abs(x - leftOfActions);
    if (score < bestScore) {
      bestScore = score;
      best = { x, y };
    }
  }
  return best;
}
