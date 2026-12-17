/**
 * 展車跑道 — 資料只來自現有在售庫存（vehicles 表 / vehicle.list）。
 * 跟首頁「在售車輛」同一個查詢。不要在這裡寫死車款、售價或配備。
 *
 * 照片：預設用庫存第一張實拍。寬幅標題圖和它後面的直幅特寫會在畫面上改用後面的外觀實拍。
 * 若某台已有透明去背圖，在 RUNWAY_CUTOUTS 加一行（key 用網站車輛 id）。
 */
import { SHOP_LINE_ID } from "./shopConfig";

/** 官方帳號頁。跟 shopConfig 的 SHOP_LINE_ID 同一個帳號，不要另寫一組 ID。 */
export const SHOP_LINE_PAGE = `https://page.line.me/${SHOP_LINE_ID.replace(/^@/, "")}`;

/** 跑道最多幾台。目前在售 8 台會全部出場；庫存變多時仍只留最新的 8 台。 */
export const RUNWAY_LIMIT = 8;

/**
 * 選用。網站車輛 id → 放在 client/public/runway/ 的透明 PNG。
 * 例： "40": "/runway/40.png",
 * 留空表示全部用庫存實拍。
 */
export const RUNWAY_CUTOUTS: Readonly<Record<string, string>> = {};

export type RunwaySourceVehicle = {
  id: number;
  externalId?: string | null;
  brand: string;
  model: string;
  modelYear?: string | null;
  mileage?: string | null;
  price?: string | number | null;
  priceDisplay?: string | null;
  features?: string | null;
  description?: string | null;
  color?: string | null;
  fuelType?: string | null;
  transmission?: string | null;
  bodyType?: string | null;
  photoUrls?: string | null;
  status?: string | null;
  createdAt?: string | Date | null;
};

export type RunwayCar = {
  id: string;
  externalId: string;
  name: string;
  year: string;
  mileage: string;
  price: string;
  points: string[];
  /** Listing photos, in the order they were stored. */
  photos: string[];
  /** First listing photo, or a cutout when one is configured. */
  photo: string;
  /**
   * Another real photo of the same car from the listing.
   * Empty when the listing has only one image — the desktop lens stays off.
   */
  detailPhoto: string;
  cutout: boolean;
  href: string;
};

const POINT_SPLIT = /[、，,|/／]+/;

function createdMs(vehicle: RunwaySourceVehicle): number {
  const value = vehicle.createdAt;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" && value) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

const INTERIOR_HINT = /內裝|座艙|中控|interior|cabin|inside/i;

/** Prefer a real interior URL when the listing marks one. Otherwise the next photo. */
export function pickDetailPhoto(photos: readonly string[], hero: string): string {
  const rest = photos.filter((url) => url && url !== hero);
  return rest.find((url) => INTERIOR_HINT.test(decodeURIComponent(url))) ?? rest[0] ?? "";
}

function listingPhotos(photoUrls: string | null | undefined): string[] {
  if (!photoUrls) return [];
  const seen = new Set<string>();
  const photos: string[] = [];
  for (const part of photoUrls.split("|")) {
    const url = part.trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    photos.push(url);
  }
  return photos;
}

function isJunkPoint(token: string): boolean {
  if (token.length < 2) return true;
  if (/^\d+$/.test(token)) return true;
  if (/跑\s*[\d.]+|萬公里|僅跑|里程/.test(token)) return true;
  if (/公里$/.test(token) && /\d/.test(token)) return true;
  if (/^\d{4}([年/.-]|$)/.test(token)) return true;
  if (/^\d{1,4}[/年.-]\d{1,2}/.test(token)) return true;
  if (/領牌|出廠/.test(token)) return true;
  return false;
}

/** Drop a leading brand/model so a subtitle token like「Kia Carnival尊貴版七人座」shows the trim. */
function stripIdentity(token: string, brand: string, model: string): string {
  let text = token.trim();
  const bits = [brand, model, `${brand} ${model}`].filter(Boolean).sort((a, b) => b.length - a.length);
  for (const bit of bits) {
    const pattern = new RegExp(bit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
    text = text.replace(pattern, " ");
  }
  return text.replace(/\s+/g, " ").trim();
}

function collectPoints(vehicle: RunwaySourceVehicle): string[] {
  const raw = [vehicle.features, vehicle.description].filter(Boolean).join("/");
  const seen = new Set<string>();
  const points: string[] = [];
  for (const part of raw.split(POINT_SPLIT)) {
    const cleaned = stripIdentity(part, vehicle.brand, vehicle.model);
    if (!cleaned || isJunkPoint(cleaned) || seen.has(cleaned)) continue;
    seen.add(cleaned);
    points.push(cleaned);
    if (points.length >= 3) return points;
  }
  for (const fact of [vehicle.color, vehicle.transmission, vehicle.fuelType, vehicle.bodyType]) {
    const cleaned = (fact ?? "").trim();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    points.push(cleaned);
    if (points.length >= 3) break;
  }
  return points;
}

function runwayPrice(vehicle: RunwaySourceVehicle): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const raw = vehicle.price == null ? "" : String(vehicle.price).trim();
  const value = Number(raw.replace(/,/g, ""));
  if (!raw || !Number.isFinite(value) || value <= 0) return "售價未提供";
  return `${raw}萬`;
}

function toRunwayCar(
  vehicle: RunwaySourceVehicle,
  cutouts: Readonly<Record<string, string>>,
): RunwayCar {
  const photos = listingPhotos(vehicle.photoUrls);
  const cutoutPhoto = cutouts[String(vehicle.id)] || (vehicle.externalId ? cutouts[vehicle.externalId] : "") || "";
  const photo = cutoutPhoto || photos[0] || "";
  return {
    id: String(vehicle.id),
    externalId: vehicle.externalId ? String(vehicle.externalId) : "",
    name: `${vehicle.brand} ${vehicle.model}`.trim(),
    year: vehicle.modelYear ? `${vehicle.modelYear}年` : "年份未提供",
    mileage: (vehicle.mileage ?? "").trim() || "里程未提供",
    price: runwayPrice(vehicle),
    points: collectPoints(vehicle),
    photos,
    photo,
    detailPhoto: pickDetailPhoto(photos, photo),
    cutout: Boolean(cutoutPhoto),
    href: `/vehicle/${vehicle.id}`,
  };
}

/**
 * In-stock vehicles, newest first. Empty inventory stays empty — never invent a car.
 */
export function resolveRunwayCars(
  vehicles: readonly RunwaySourceVehicle[] | null | undefined,
  options?: { cutouts?: Readonly<Record<string, string>>; limit?: number },
): RunwayCar[] {
  const cutouts = options?.cutouts ?? RUNWAY_CUTOUTS;
  const limit = options?.limit ?? RUNWAY_LIMIT;
  const available = (vehicles ?? []).filter((vehicle) => (vehicle.status ?? "available") === "available");
  const newest = [...available].sort((a, b) => createdMs(b) - createdMs(a) || b.id - a.id);
  return newest.slice(0, limit).map((vehicle) => toRunwayCar(vehicle, cutouts));
}

/** Same prefill style as the existing「LINE 問車」buttons (`msg=` on page.line.me). */
export function lineInquiryUrl(car: Pick<RunwayCar, "id" | "name" | "year" | "price">): string {
  const text = `我想了解這台 ${car.name} ${car.year}（編號 ${car.id}）${car.price}`;
  return `${SHOP_LINE_PAGE}?openQrCodeReader=false&msg=${encodeURIComponent(text)}`;
}
