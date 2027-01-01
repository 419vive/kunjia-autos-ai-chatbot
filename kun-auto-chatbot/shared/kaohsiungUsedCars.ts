/**
 * Copy and inventory helpers for /kaohsiung-used-cars.
 * Facts here are limited to shopConfig NAP, published hours, LINE, phone,
 * and drive times already listed on the Tainan / Pingtung area pages.
 * Do not add founding year, years-in-business, or certification claims.
 */
import { SHOP_NAP } from "./shopConfig";

export const KAOHSIUNG_USED_CARS_PATH = "/kaohsiung-used-cars";

export const KAOHSIUNG_USED_CARS_TITLE =
  `高雄二手車／中古車行｜${SHOP_NAP.name}（${SHOP_NAP.district}大順二路）`;

export const KAOHSIUNG_USED_CARS_H1 = KAOHSIUNG_USED_CARS_TITLE;

export const KAOHSIUNG_USED_CARS_DESCRIPTION =
  `${SHOP_NAP.name}是${SHOP_NAP.addressPlain}的二手車行。${SHOP_NAP.hoursPublic}。電話 ${SHOP_NAP.phone}，LINE ${SHOP_NAP.lineId}。可先看在售車輛，再預約到店。`;

/** Direct answer for AI citation. Keep this paragraph quotable on its own. */
export const KAOHSIUNG_USED_CARS_DIRECT_ANSWER =
  `${SHOP_NAP.name}是${SHOP_NAP.city}市${SHOP_NAP.district}的二手車行，門市位於大順二路269號。${SHOP_NAP.hoursPublic} 營業。查詢高雄二手車或中古車時，可先看本頁在售車輛，再以 LINE ${SHOP_NAP.lineId} 或電話 ${SHOP_NAP.phone} 詢問車況，並預約到店看車。`;

export const KAOHSIUNG_USED_CARS_FAQS: Array<{ q: string; a: string }> = [
  {
    q: `從台南或屏東怎麼到${SHOP_NAP.name}？`,
    a: `門市在${SHOP_NAP.addressPlain}。本站台南服務頁寫開車約40分鐘，屏東服務頁寫約30分鐘；實際時間依出發地與路況而定。出發前可用電話 ${SHOP_NAP.phone} 或 LINE ${SHOP_NAP.lineId} 確認怎麼到店。`,
  },
  {
    q: `${SHOP_NAP.name}的營業時間是什麼時候？`,
    a: `${SHOP_NAP.hoursPublic}。到店前建議先用電話或 LINE 確認想看的車是否還在。`,
  },
  {
    q: "如何預約看車？",
    a: `先在網站查看在售車輛，再用 LINE ${SHOP_NAP.lineId} 或電話 ${SHOP_NAP.phone} 告知想看的車與方便的時間。也可以使用本站的預約看車頁。`,
  },
  {
    q: "如何確認一台車的車況？",
    a: "每台在售車頁會列出年式、里程、外觀顏色與排氣量等資料。建議到店看實車，並向店家詢問該車目前狀況。也可以先用 LINE 或電話詢問。",
  },
];

export type InventoryVehicle = {
  id?: number;
  brand?: string | null;
  model?: string | null;
  modelYear?: string | null;
  price?: string | number | null;
  priceDisplay?: string | null;
  status?: string | null;
};

export type InventorySummary = {
  count: number;
  minPrice: number | null;
  maxPrice: number | null;
  brands: string[];
};

export function isListedVehicle(vehicle: InventoryVehicle): boolean {
  return vehicle.status !== "sold" && vehicle.status !== "reserved";
}

export function vehiclePriceWan(vehicle: InventoryVehicle): number | null {
  const display = String(vehicle.priceDisplay ?? "")
    .replace(/萬/g, "")
    .trim();
  const fromDisplay = Number(display);
  if (Number.isFinite(fromDisplay) && fromDisplay > 0) return fromDisplay;
  const amount = Number(vehicle.price);
  if (Number.isFinite(amount) && amount > 0) return amount;
  return null;
}

export function summarizeInventory(vehicles: InventoryVehicle[]): InventorySummary {
  const listed = vehicles.filter(isListedVehicle);
  const prices = listed
    .map(vehiclePriceWan)
    .filter((price): price is number => price != null);
  const brands = Array.from(
    new Set(listed.map((vehicle) => String(vehicle.brand ?? "").trim()).filter(Boolean)),
  );
  return {
    count: listed.length,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    brands,
  };
}

export function formatInventorySummary(summary: InventorySummary): string {
  if (summary.count === 0) {
    return `目前網站沒有列出在售車輛。請用電話 ${SHOP_NAP.phone} 或 LINE ${SHOP_NAP.lineId} 詢問最新庫存。`;
  }
  const priceText =
    summary.minPrice != null && summary.maxPrice != null
      ? summary.minPrice === summary.maxPrice
        ? `售價 ${summary.minPrice}萬`
        : `售價 ${summary.minPrice}萬至 ${summary.maxPrice}萬`
      : "售價以各車頁標示為準";
  const brandText = summary.brands.length > 0 ? `品牌包括 ${summary.brands.join("、")}` : "品牌以在售清單為準";
  return `${SHOP_NAP.name}目前列出 ${summary.count} 台在售車，${priceText}，${brandText}。庫存會變動，看車前請再確認。`;
}
