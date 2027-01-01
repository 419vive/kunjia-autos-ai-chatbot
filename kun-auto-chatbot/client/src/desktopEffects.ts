/** Desktop-only pointer effects. Loaded only after (pointer:fine) and min-width 1024px. */

import { allowUiMotion } from "@/lib/motionPolicy";
import { canRevealFooter } from "@/lib/footerReveal";
import { MAGNETIC_MS, magneticOffset } from "@/lib/magnetic";
import { FOOTER_BRAND_PATHS, FOOTER_BRAND_VIEWBOX } from "@/lib/footerBrandPaths";
import { featuredTiltDeg, nearestCardIndex } from "@/lib/featuredCarousel";

const DESKTOP_MQ = "(pointer: fine) and (min-width: 1024px)";
const ROOT_CLASS = "footer-reveal";

function desktopPointer(): boolean {
  return window.matchMedia(DESKTOP_MQ).matches;
}

function bindMagnetic(node: HTMLElement) {
  if (node.dataset.magneticBound === "1") return;
  node.dataset.magneticBound = "1";

  const reset = (animate: boolean) => {
    node.style.transition = animate ? `transform ${MAGNETIC_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` : "none";
    node.style.transform = "translate(0px, 0px)";
  };

  node.addEventListener("pointermove", (event) => {
    if (!desktopPointer() || !allowUiMotion() || event.pointerType === "touch") {
      reset(false);
      return;
    }
    const offset = magneticOffset(event.clientX, event.clientY, node.getBoundingClientRect());
    node.style.transition = "transform 80ms linear";
    node.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  });
  node.addEventListener("pointerleave", () => reset(desktopPointer() && allowUiMotion()));
  node.addEventListener("blur", () => reset(desktopPointer() && allowUiMotion()));
}

function clearFooterReveal() {
  const root = document.documentElement;
  root.classList.remove(ROOT_CLASS);
  root.style.removeProperty("--footer-reveal-h");
}

function updateFooterReveal() {
  const footer = document.querySelector<HTMLElement>(".site-footer");
  if (!footer || footer.dataset.reveal === "off" || !desktopPointer()) {
    clearFooterReveal();
    return;
  }
  const viewH = window.innerHeight;
  const on = canRevealFooter({
    width: window.innerWidth,
    height: viewH,
    footerHeight: footer.scrollHeight,
    motionOn: allowUiMotion(),
  });
  if (!on) {
    clearFooterReveal();
    return;
  }
  const revealH = Math.min(footer.scrollHeight, viewH);
  document.documentElement.style.setProperty("--footer-reveal-h", `${revealH}px`);
  document.documentElement.classList.add(ROOT_CLASS);
}

const PEN_MS = 900;
let penStarted = false;

function resetFooterPen() {
  const root = document.documentElement;
  root.classList.remove("footer-pen", "footer-pen-drawing", "footer-pen-drawn");
}

function footerUncovered(): boolean {
  const cover = document.querySelector(".stage-cover");
  if (!cover) return false;
  return cover.getBoundingClientRect().bottom <= window.innerHeight - 24;
}

function startFooterPen() {
  if (penStarted) return;
  penStarted = true;
  const root = document.documentElement;
  root.classList.add("footer-pen", "footer-pen-drawing");
  window.setTimeout(() => {
    root.classList.remove("footer-pen-drawing");
    root.classList.add("footer-pen-drawn");
  }, PEN_MS);
}

function ensurePenSvg() {
  const svg = document.querySelector<SVGSVGElement>(".footer-brand-pen");
  if (!svg || svg.childElementCount > 0) return;
  svg.setAttribute("viewBox", FOOTER_BRAND_VIEWBOX);
  for (const d of FOOTER_BRAND_PATHS) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
  }
}

function updateFooterPen() {
  const footer = document.querySelector<HTMLElement>(".site-footer");
  if (!footer || footer.dataset.reveal === "off" || !desktopPointer() || !allowUiMotion()) {
    if (!penStarted) resetFooterPen();
    return;
  }
  ensurePenSvg();
  if (!document.documentElement.classList.contains(ROOT_CLASS)) {
    if (!penStarted) resetFooterPen();
    return;
  }
  document.documentElement.classList.add("footer-pen");
  if (!penStarted && footerUncovered()) startFooterPen();
}

function clearFeaturedTilt() {
  document.querySelectorAll<HTMLElement>("#featured .featured-card").forEach((card) => {
    card.style.removeProperty("--tilt");
  });
}

function bindFeaturedTrack() {
  const track = document.querySelector<HTMLElement>("#featured [data-featured-track]");
  if (!track || track.dataset.tiltBound === "1") return;
  track.dataset.tiltBound = "1";
  track.addEventListener("scroll", () => updateFeaturedTilt(), { passive: true });
}

function updateFeaturedTilt() {
  const track = document.querySelector<HTMLElement>("#featured [data-featured-track]");
  const cards = Array.from(document.querySelectorAll<HTMLElement>("#featured .featured-card"));
  if (!track || cards.length === 0 || !desktopPointer() || !allowUiMotion()) {
    clearFeaturedTilt();
    return;
  }
  const centers = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
  const centered = nearestCardIndex(track.scrollLeft, track.clientWidth, centers);
  cards.forEach((card, index) => {
    card.style.setProperty("--tilt", `${featuredTiltDeg(index, centered)}deg`);
  });
}

function scan() {
  if (!desktopPointer()) {
    clearFooterReveal();
    clearFeaturedTilt();
    if (!penStarted) resetFooterPen();
    return;
  }
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach(bindMagnetic);
  bindFeaturedTrack();
  updateFeaturedTilt();
  updateFooterReveal();
  updateFooterPen();
}

export function mountDesktopEffects() {
  if (document.documentElement.dataset.desktopEffects === "on") {
    scan();
    return;
  }
  document.documentElement.dataset.desktopEffects = "on";
  let frame = 0;
  const scanSoon = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      scan();
    });
  };
  scan();
  const observer = new MutationObserver(scanSoon);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", scanSoon);
  window.addEventListener("scroll", scanSoon, { passive: true });
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", scanSoon);
}
