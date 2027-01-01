/**
 * LINE booking message + oaMessage URL.
 *
 * Official LINE URL scheme (LINE Developers, "Opening a chat screen with a
 * LINE Official Account"):
 *   https://line.me/R/oaMessage/{percent-encoded LINE ID}/?{text_message}
 * Example: https://line.me/R/oaMessage/%40linedevelopers/?Hi%20there%21
 *
 * Verified 2027-01-01 against @825oftez:
 * - HTTPS GET of oaMessage with @ or %40 returns 200 and an Open LINE page
 *   whose launch href is line://oaMessage/...
 * - %40 is the documented encoding; a raw @ also works but is deprecated.
 * - `/?text=hello` is treated as the draft text "text=hello", so the message
 *   must be the query string itself, not a `text=` parameter.
 * - Fallback if a client cannot open oaMessage:
 *   https://line.me/R/ti/p/%40825oftez
 */

import { SHOP_LINE_ID } from "@shared/shopConfig";

export const LINE_OA_ID_ENCODED = encodeURIComponent(SHOP_LINE_ID);
export const LINE_OA_MESSAGE_BASE = `https://line.me/R/oaMessage/${LINE_OA_ID_ENCODED}/`;
export const LINE_OA_FALLBACK_URL = `https://line.me/R/ti/p/${LINE_OA_ID_ENCODED}`;

export type BookingLineInput = {
  vehicle?: string;
  when: string;
  name?: string;
  phone?: string;
  url?: string;
};

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

export function buildBookingMessage(input: BookingLineInput): string {
  const lines = ["你好，我想預約看車。"];
  const vehicle = clean(input.vehicle);
  const name = clean(input.name);
  const phone = clean(input.phone);
  const url = clean(input.url);
  if (vehicle) lines.push(`車輛：${vehicle}`);
  lines.push(`時間：${input.when}`);
  if (name) lines.push(`稱呼：${name}`);
  if (phone) lines.push(`電話：${phone}`);
  if (url) lines.push(`網址：${url}`);
  return lines.join("\n");
}

export function buildOaMessageUrl(message: string): string {
  return `${LINE_OA_MESSAGE_BASE}?${encodeURIComponent(message)}`;
}

export function buildBookingLineUrl(input: BookingLineInput): string {
  return buildOaMessageUrl(buildBookingMessage(input));
}

export function formatVehicleLine(parts: {
  name: string;
  year?: string;
  price?: string;
}): string {
  return [parts.name, parts.year, parts.price].map((part) => (part ?? "").trim()).filter(Boolean).join(" ");
}
