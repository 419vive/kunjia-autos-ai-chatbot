/** Lazy cinematic chapters: rail, showroom push-in, statement words, featured wipe. */

import { getHomeScroller } from "./components/home/homeScroller";
import {
  canPlayCine,
  cineRailFromTops,
  featuredPinProgress,
  showroomPushScale,
  showroomPushShift,
  statementWordLit,
} from "./lib/cineChapters";
import { readHeroDriveEnv } from "./lib/heroDrive";

function viewHeight(scroller: HTMLElement | Window): number {
  return scroller === window ? window.innerHeight : (scroller as HTMLElement).clientHeight;
}

function rootTop(scroller: HTMLElement | Window): number {
  return scroller === window ? 0 : (scroller as HTMLElement).getBoundingClientRect().top;
}

function pinProgress(section: HTMLElement, scroller: HTMLElement | Window): number {
  const viewH = viewHeight(scroller);
  const rect = section.getBoundingClientRect();
  const span = Math.max(1, section.offsetHeight - viewH);
  return Math.min(1, Math.max(0, -(rect.top - rootTop(scroller)) / span));
}

function paintRail(scroller: HTMLElement | Window): void {
  const rail = document.querySelector<HTMLElement>(".cine-rail");
  if (!rail) return;
  const viewH = viewHeight(scroller);
  const top = rootTop(scroller);
  const walk = document.querySelector<HTMLElement>(".walk");
  const featured = document.getElementById("featured");
  const stock = document.getElementById("stock");
  const id = cineRailFromTops(
    walk ? walk.getBoundingClientRect().top - top : 9999,
    featured ? featured.getBoundingClientRect().top - top : 9999,
    stock ? stock.getBoundingClientRect().top - top : 9999,
    viewH,
  );
  rail.dataset.chapter = id;
  rail.querySelectorAll<HTMLElement>("[data-rail]").forEach((node) => {
    node.classList.toggle("is-on", node.dataset.rail === id);
  });
}

function paintShowroom(scroller: HTMLElement | Window): void {
  const walk = document.querySelector<HTMLElement>(".walk");
  const img = walk?.querySelector<HTMLElement>(".car-main img");
  if (!walk || !img) return;
  if (walk.classList.contains("reduce-motion")) {
    img.style.transform = "";
    return;
  }
  const progress = pinProgress(walk, scroller);
  const scale = showroomPushScale(progress);
  const y = showroomPushShift(progress);
  img.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0) scale(${scale.toFixed(3)})`;
}

function paintStatement(scroller: HTMLElement | Window): void {
  const section = document.querySelector<HTMLElement>(".cine-statement");
  if (!section) return;
  const words = Array.from(section.querySelectorAll<HTMLElement>(".cine-word"));
  const progress = pinProgress(section, scroller);
  words.forEach((word, index) => {
    const lit = statementWordLit(progress, index, words.length);
    word.style.opacity = String(0.34 + lit * 0.66);
  });
}

function paintFeatured(scroller: HTMLElement | Window): void {
  const section = document.querySelector<HTMLElement>("[data-featured-split]");
  if (!section) return;
  const slides = Array.from(section.querySelectorAll<HTMLElement>("[data-split-slide]"));
  const photos = Array.from(section.querySelectorAll<HTMLElement>("[data-split-photo]"));
  const count = slides.length;
  if (count === 0) return;
  const { index, wipe } = featuredPinProgress(pinProgress(section, scroller), count);
  section.dataset.splitIndex = String(index);
  slides.forEach((slide, i) => {
    const on = i === index;
    const next = i === index + 1;
    slide.classList.toggle("is-on", on);
    slide.classList.toggle("is-next", next);
    const name = slide.querySelector<HTMLElement>(".featured-split-name");
    if (name) {
      const y = on ? wipe * -110 : next ? (1 - wipe) * 110 : 110;
      name.style.transform = `translate3d(0, ${y}%, 0)`;
      name.style.opacity = on ? String(1 - wipe) : next ? String(wipe) : "0";
    }
  });
  photos.forEach((photo, i) => {
    if (i < index) {
      photo.style.transform = "translate3d(0, -100%, 0)";
      photo.style.opacity = "0";
    } else if (i === index) {
      photo.style.transform = `translate3d(0, ${wipe * -100}%, 0)`;
      photo.style.opacity = "1";
    } else if (i === index + 1) {
      photo.style.transform = `translate3d(0, ${(1 - wipe) * 100}%, 0)`;
      photo.style.opacity = "1";
    } else {
      photo.style.transform = "translate3d(0, 100%, 0)";
      photo.style.opacity = "0";
    }
  });
}

function scrollFeaturedTo(index: number): void {
  const section = document.querySelector<HTMLElement>("[data-featured-split]");
  if (!section) return;
  const slides = section.querySelectorAll("[data-split-slide]").length;
  if (slides <= 0) return;
  const scroller = getHomeScroller();
  const viewH = viewHeight(scroller);
  const span = Math.max(1, section.offsetHeight - viewH);
  const top =
    (scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop) +
    section.getBoundingClientRect().top -
    rootTop(scroller);
  const target = top + span * ((index + 0.2) / slides);
  if (scroller === window) window.scrollTo({ top: target, behavior: "smooth" });
  else (scroller as HTMLElement).scrollTo({ top: target, behavior: "smooth" });
}

export function mountCineMotion(): () => void {
  if (!canPlayCine(readHeroDriveEnv())) return () => {};
  const html = document.documentElement;
  html.classList.add("cine-on");
  const scroller = getHomeScroller();
  let frame = 0;

  const paint = () => {
    frame = 0;
    paintRail(scroller);
    paintShowroom(scroller);
    paintStatement(scroller);
    paintFeatured(scroller);
  };
  const onPrev = () => {
    const split = document.querySelector<HTMLElement>("[data-featured-split]");
    const index = Number(split?.dataset.splitIndex || "0");
    scrollFeaturedTo(Math.max(0, index - 1));
  };
  const onNext = () => {
    const split = document.querySelector<HTMLElement>("[data-featured-split]");
    const slides = split?.querySelectorAll("[data-split-slide]").length ?? 1;
    const index = Number(split?.dataset.splitIndex || "0");
    scrollFeaturedTo(Math.min(slides - 1, index + 1));
  };
  const bindSplit = () => {
    const split = document.querySelector<HTMLElement>("[data-featured-split]");
    if (!split || split.dataset.splitBound === "1") return;
    split.dataset.splitBound = "1";
    split.querySelector("[data-split-prev]")?.addEventListener("click", onPrev);
    split.querySelector("[data-split-next]")?.addEventListener("click", onNext);
  };

  const paintAndBind = () => {
    bindSplit();
    paint();
  };
  const onScrollPaint = () => {
    if (frame) return;
    frame = requestAnimationFrame(paintAndBind);
  };

  scroller.addEventListener("scroll", onScrollPaint, { passive: true });
  window.addEventListener("resize", onScrollPaint, { passive: true });
  const watch = "MutationObserver" in window ? new MutationObserver(onScrollPaint) : null;
  watch?.observe(document.body, { childList: true, subtree: true });
  paintAndBind();

  return () => {
    scroller.removeEventListener("scroll", onScrollPaint);
    window.removeEventListener("resize", onScrollPaint);
    watch?.disconnect();
    const split = document.querySelector<HTMLElement>("[data-featured-split]");
    split?.querySelector("[data-split-prev]")?.removeEventListener("click", onPrev);
    split?.querySelector("[data-split-next]")?.removeEventListener("click", onNext);
    if (split) delete split.dataset.splitBound;
    if (frame) cancelAnimationFrame(frame);
    html.classList.remove("cine-on");
    document.querySelector<HTMLElement>(".walk .car-main img")?.style.removeProperty("transform");
    document.querySelectorAll<HTMLElement>(".cine-word").forEach((word) => {
      word.style.opacity = "";
    });
  };
}
