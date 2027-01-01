/** Homepage stock-card LINE prefill. Same text the 「LINE 詢問這台車」 button sends. */

export const SHOP_LINE_PAGE = "https://page.line.me/825oftez";

export type HomeLineVehicle = {
  brand?: string | null;
  model?: string | null;
  modelYear?: string | number | null;
  priceDisplay?: string | null;
  price?: string | number | null;
};

export function homePriceOf(vehicle: HomeLineVehicle): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(vehicle.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

export function homeLineInquiryText(vehicle: HomeLineVehicle): string {
  return `我想了解這台 ${vehicle.brand} ${vehicle.model} ${vehicle.modelYear}年款 ${homePriceOf(vehicle)}`;
}

export function homeLineInquiryUrl(vehicle: HomeLineVehicle): string {
  return `${SHOP_LINE_PAGE}?openQrCodeReader=false&msg=${encodeURIComponent(homeLineInquiryText(vehicle))}`;
}
