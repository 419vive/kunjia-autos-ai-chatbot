/** Brand and list-page LINE prefill. Same text the 「LINE 詢問這台車」 button sends. */

import { SHOP_LINE_PAGE, homePriceOf, type HomeLineVehicle } from "./homeLineInquiry";

export function listLineInquiryText(vehicle: HomeLineVehicle): string {
  return `我想了解這台 ${vehicle.brand} ${vehicle.model} ${vehicle.modelYear || ""}年 ${homePriceOf(vehicle)}`;
}

export function listLineInquiryUrl(vehicle: HomeLineVehicle): string {
  return `${SHOP_LINE_PAGE}?openQrCodeReader=false&msg=${encodeURIComponent(listLineInquiryText(vehicle))}`;
}
