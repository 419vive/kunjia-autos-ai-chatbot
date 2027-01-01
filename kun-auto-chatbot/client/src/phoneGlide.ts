/** Desktop-only phone that glides over in-stock homepage cards. */

import { homeLineInquiryText } from "@/lib/homeLineInquiry";
import {
  PHONE_CAPTION_H,
  PHONE_FRAME_H,
  PHONE_FRAME_W,
  PHONE_OVERLAY_H,
  PHONE_OVERLAY_W,
  cardVisibleEnough,
  glideStopForCards,
  isInStockStatus,
  lerp,
  phoneGlideAllowed,
  placePhoneOverCard,
  rectsOverlap,
  type GlideRect,
} from "@/lib/phoneGlide";

const DESKTOP_MQ = "(pointer: fine) and (min-width: 1024px)";
const ROOT_ID = "phone-glide";

function allowed(): boolean {
  return phoneGlideAllowed({
    pointerFine: window.matchMedia(DESKTOP_MQ).matches,
    minWidth1024: window.innerWidth >= 1024,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    motionOff: document.documentElement.dataset.motion === "off",
  });
}

function asRect(node: Element | null): GlideRect | null {
  if (!node) return null;
  const box = node.getBoundingClientRect();
  return {
    left: box.left,
    top: box.top,
    right: box.right,
    bottom: box.bottom,
    width: box.width,
    height: box.height,
  };
}

function stockCards(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("#stock .stock-grid .stock-card")).filter((card) => {
    if (!isInStockStatus(card.dataset.stockStatus)) return false;
    if (card.textContent?.includes("已售出")) return false;
    return Boolean(card.querySelector<HTMLAnchorElement>("a.btn-line"));
  });
}

function lineFromCard(card: HTMLElement): { href: string; text: string } | null {
  const link = card.querySelector<HTMLAnchorElement>("a.btn-line");
  if (!link?.href) return null;
  let text = "";
  try {
    text = new URL(link.href).searchParams.get("msg") ?? "";
  } catch {
    text = "";
  }
  if (!text) {
    const brand = card.querySelector("p")?.textContent?.trim() ?? "";
    const model = card.querySelector("h3")?.textContent?.trim() ?? "";
    const year = card.querySelector(".spec-rows dd")?.textContent?.replace("年", "") ?? "";
    const price = card.querySelector(".text-gold")?.textContent?.trim() ?? "";
    text = homeLineInquiryText({ brand, model, modelYear: year, priceDisplay: price });
  }
  return { href: link.href, text };
}

function ensureRoot(): HTMLElement {
  let root = document.getElementById(ROOT_ID);
  if (root) return root;
  root = document.createElement("div");
  root.id = ROOT_ID;
  root.className = "phone-glide";
  root.hidden = true;
  root.innerHTML = `
    <a class="phone-glide-link" tabindex="-1" target="_blank" rel="noopener noreferrer">
      <span class="phone-glide-device" aria-hidden="true">
        <span class="phone-glide-speaker"></span>
        <span class="phone-glide-screen">
          <span class="phone-glide-bubble"></span>
        </span>
      </span>
      <span class="phone-glide-caption">按一下，就用 LINE 問這台</span>
    </a>
  `;
  document.body.appendChild(root);
  return root;
}

function hide(root: HTMLElement) {
  root.hidden = true;
}

function paint(root: HTMLElement) {
  if (!allowed()) {
    hide(root);
    return;
  }
  const grid = document.querySelector<HTMLElement>("#stock .stock-grid");
  const cards = stockCards();
  if (!grid || cards.length === 0) {
    hide(root);
    return;
  }
  const gridBox = grid.getBoundingClientRect();
  if (gridBox.bottom < 80 || gridBox.top > window.innerHeight - 80) {
    hide(root);
    return;
  }

  const cardRects = cards.map((card) => asRect(card)!);
  const stop = glideStopForCards(cardRects, window.innerHeight);
  if (!stop) {
    hide(root);
    return;
  }
  const from = cards[stop.from]!;
  const to = cards[stop.to]!;
  const activePreview = stop.t < 0.5 ? from : to;
  const activeRect = asRect(activePreview)!;
  if (!cardVisibleEnough(activeRect, window.innerHeight)) {
    hide(root);
    return;
  }
  const fromPlace = placePhoneOverCard({
    card: asRect(from)!,
    photo: asRect(from.querySelector(".photo-frame")),
    price: asRect(from.querySelector(".text-gold")),
    actions: asRect(from.querySelector(".stock-actions")),
    phoneW: PHONE_OVERLAY_W,
    phoneH: PHONE_OVERLAY_H,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
  });
  const toPlace = placePhoneOverCard({
    card: asRect(to)!,
    photo: asRect(to.querySelector(".photo-frame")),
    price: asRect(to.querySelector(".text-gold")),
    actions: asRect(to.querySelector(".stock-actions")),
    phoneW: PHONE_OVERLAY_W,
    phoneH: PHONE_OVERLAY_H,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
  });
  const x = lerp(fromPlace.x, toPlace.x, stop.t);
  const y = lerp(fromPlace.y, toPlace.y, stop.t);
  const phoneBox = {
    left: x,
    top: y,
    right: x + PHONE_OVERLAY_W,
    bottom: y + PHONE_OVERLAY_H,
    width: PHONE_OVERLAY_W,
    height: PHONE_OVERLAY_H,
  };
  const fromRect = asRect(from)!;
  const toRect = asRect(to)!;
  if (!rectsOverlap(phoneBox, fromRect) && !rectsOverlap(phoneBox, toRect)) {
    hide(root);
    return;
  }
  const active = stop.t < 0.5 ? from : to;
  const inquiry = lineFromCard(active);
  if (!inquiry) {
    hide(root);
    return;
  }

  const link = root.querySelector<HTMLAnchorElement>(".phone-glide-link");
  const bubble = root.querySelector<HTMLElement>(".phone-glide-bubble");
  if (!link || !bubble) return;
  if (link.getAttribute("href") !== inquiry.href) link.setAttribute("href", inquiry.href);
  link.setAttribute("aria-label", inquiry.text);
  if (bubble.textContent !== inquiry.text) bubble.textContent = inquiry.text;
  root.style.setProperty("--phone-x", `${Math.round(x)}px`);
  root.style.setProperty("--phone-y", `${Math.round(y)}px`);
  root.style.setProperty("--phone-w", `${PHONE_FRAME_W}px`);
  root.style.setProperty("--phone-h", `${PHONE_FRAME_H}px`);
  root.style.setProperty("--phone-caption-h", `${PHONE_CAPTION_H}px`);
  root.hidden = false;
}

export function mountPhoneGlide(): () => void {
  const root = ensureRoot();
  let frame = 0;
  const tick = () => {
    frame = 0;
    paint(root);
  };
  const schedule = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(tick);
  };
  schedule();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  const desktopMq = window.matchMedia(DESKTOP_MQ);
  const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  desktopMq.addEventListener("change", schedule);
  reduceMq.addEventListener("change", schedule);
  const observer = new MutationObserver(schedule);
  const stock = document.getElementById("stock");
  const watch = {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-stock-status", "href"],
    characterData: true,
  };
  if (stock) observer.observe(stock, watch);
  else observer.observe(document.documentElement, watch);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    desktopMq.removeEventListener("change", schedule);
    reduceMq.removeEventListener("change", schedule);
    if (frame) window.cancelAnimationFrame(frame);
    root.remove();
  };
}
