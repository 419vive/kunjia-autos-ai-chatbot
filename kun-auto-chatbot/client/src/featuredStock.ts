/** Lazy homepage newest-stock: carousel caption/drag and the new-arrival car cover. */

import { allowUiMotion } from "@/lib/motionPolicy";
import {
  COVER_REVEAL_MS,
  coverPeelProgress,
  isCoverRemembered,
  peelAxis,
  rememberCoverReveal,
  shouldCompleteReveal,
} from "@/lib/carCover";
import { FEATURED_HINT_KEY, nearestCardIndex } from "@/lib/featuredCarousel";

function motionOn(): boolean {
  return allowUiMotion() && document.documentElement.dataset.motion !== "off";
}

function coverStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function cardsOf(track: HTMLElement): HTMLElement[] {
  return Array.from(track.querySelectorAll<HTMLElement>(".featured-card"));
}

function cardCenters(cards: HTMLElement[]): number[] {
  return cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
}

function syncCenter(root: HTMLElement, track: HTMLElement): void {
  const cards = cardsOf(track);
  const index = nearestCardIndex(track.scrollLeft, track.clientWidth, cardCenters(cards));
  cards.forEach((card, i) => card.classList.toggle("is-centered", i === index));
  const live = root.querySelector("[data-featured-live]");
  const card = cards[index];
  if (live && card) {
    live.textContent = `${card.dataset.carName ?? ""} · ${card.dataset.carPrice ?? ""}`;
  }
}

function scrollToIndex(track: HTMLElement, index: number): void {
  const cards = cardsOf(track);
  const card = cards[Math.max(0, Math.min(cards.length - 1, index))];
  if (!card) return;
  const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
  track.scrollTo({ left, behavior: motionOn() ? "smooth" : "auto" });
}

function bindDragScroll(track: HTMLElement): () => void {
  let dragging = false;
  let startX = 0;
  let startScroll = 0;
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest(".car-cover, a, button")) return;
    dragging = true;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    track.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (!dragging) return;
    track.scrollLeft = startScroll - (event.clientX - startX);
  };
  const stop = () => {
    dragging = false;
  };
  track.addEventListener("pointerdown", onDown);
  track.addEventListener("pointermove", onMove);
  track.addEventListener("pointerup", stop);
  track.addEventListener("pointercancel", stop);
  return () => {
    track.removeEventListener("pointerdown", onDown);
    track.removeEventListener("pointermove", onMove);
    track.removeEventListener("pointerup", stop);
    track.removeEventListener("pointercancel", stop);
  };
}

function bindHint(track: HTMLElement, hint: HTMLElement | null): () => void {
  if (!hint) return () => {};
  const store = coverStore();
  try {
    if (store?.getItem(FEATURED_HINT_KEY) === "1") {
      hint.hidden = true;
      return () => {};
    }
  } catch {
    // Keep the hint if storage is blocked.
  }
  const hide = () => {
    hint.hidden = true;
    try {
      store?.setItem(FEATURED_HINT_KEY, "1");
    } catch {
      // Ignore storage failures.
    }
  };
  track.addEventListener("scroll", hide, { once: true, passive: true });
  return () => track.removeEventListener("scroll", hide);
}

function bindCarousel(root: HTMLElement, track: HTMLElement): () => void {
  const sync = () => syncCenter(root, track);
  track.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  sync();

  let targetIndex: number | null = null;
  const go = (dir: number) => {
    const cards = cardsOf(track);
    const current = targetIndex ?? nearestCardIndex(track.scrollLeft, track.clientWidth, cardCenters(cards));
    targetIndex = Math.max(0, Math.min(cards.length - 1, current + dir));
    scrollToIndex(track, targetIndex);
  };
  const onPrev = () => go(-1);
  const onNext = () => go(1);
  root.querySelector("[data-featured-prev]")?.addEventListener("click", onPrev);
  root.querySelector("[data-featured-next]")?.addEventListener("click", onNext);

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  };
  track.addEventListener("keydown", onKey);

  const clearTarget = () => {
    targetIndex = null;
  };
  track.addEventListener("pointerdown", clearTarget);
  track.addEventListener("wheel", clearTarget, { passive: true });

  const settle = () => {
    if (targetIndex == null) return;
    const cards = cardsOf(track);
    const index = nearestCardIndex(track.scrollLeft, track.clientWidth, cardCenters(cards));
    if (index === targetIndex) targetIndex = null;
  };
  track.addEventListener("scroll", settle, { passive: true });

  const unbindHint = bindHint(track, root.querySelector("[data-featured-hint]"));
  const unbindDrag = window.matchMedia("(pointer: fine)").matches ? bindDragScroll(track) : () => {};

  return () => {
    track.removeEventListener("scroll", sync);
    track.removeEventListener("scroll", settle);
    window.removeEventListener("resize", sync);
    root.querySelector("[data-featured-prev]")?.removeEventListener("click", onPrev);
    root.querySelector("[data-featured-next]")?.removeEventListener("click", onNext);
    track.removeEventListener("keydown", onKey);
    track.removeEventListener("pointerdown", clearTarget);
    track.removeEventListener("wheel", clearTarget);
    unbindHint();
    unbindDrag();
  };
}

function setPeel(cloth: HTMLElement, progress: number, animate: boolean): void {
  cloth.style.transition = animate ? `transform ${COVER_REVEAL_MS}ms ease-out, clip-path ${COVER_REVEAL_MS}ms ease-out` : "none";
  cloth.style.setProperty("--peel", String(progress));
}

function uncover(card: HTMLElement, cover: HTMLElement, carId: string, animate: boolean): void {
  rememberCoverReveal(coverStore(), carId);
  const cloth = cover.querySelector<HTMLElement>(".car-cover-cloth");
  if (!animate || !cloth) {
    cover.remove();
    card.classList.remove("is-covered");
    return;
  }
  setPeel(cloth, 1, true);
  window.setTimeout(() => {
    cover.remove();
    card.classList.remove("is-covered");
  }, COVER_REVEAL_MS);
}

function bindCover(card: HTMLElement, cover: HTMLElement, carId: string): void {
  const cloth = cover.querySelector<HTMLElement>(".car-cover-cloth");
  const skip = cover.querySelector<HTMLButtonElement>(".car-cover-skip");
  if (!cloth) return;

  skip?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    uncover(card, cover, carId, false);
  });

  let startX = 0;
  let startY = 0;
  let axis: "pending" | "horizontal" | "vertical" = "pending";
  let peeling = false;
  let activeId: number | null = null;

  const endPeel = (dx: number) => {
    if (!peeling) {
      axis = "pending";
      activeId = null;
      return;
    }
    const progress = coverPeelProgress(dx, cloth.clientWidth || card.clientWidth);
    peeling = false;
    axis = "pending";
    activeId = null;
    card.closest<HTMLElement>("[data-featured-track]")?.style.removeProperty("overflow-x");
    if (shouldCompleteReveal(progress)) uncover(card, cover, carId, true);
    else setPeel(cloth, 0, true);
  };

  cover.addEventListener("pointerdown", (event) => {
    if ((event.target as HTMLElement | null)?.closest(".car-cover-skip")) return;
    activeId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    axis = "pending";
    peeling = false;
  });
  cover.addEventListener("pointermove", (event) => {
    if (activeId !== event.pointerId) return;
    if (event.pointerType === "mouse" && event.buttons === 0) return;
    if (axis === "vertical") return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (axis === "pending") {
      axis = peelAxis(dx, dy);
      if (axis !== "horizontal") return;
      peeling = true;
      cover.setPointerCapture(event.pointerId);
      card.closest<HTMLElement>("[data-featured-track]")?.style.setProperty("overflow-x", "hidden");
    }
    if (!peeling) return;
    event.preventDefault();
    setPeel(cloth, coverPeelProgress(dx, cloth.clientWidth || card.clientWidth), false);
  }, { passive: false });
  cover.addEventListener("touchmove", (event) => {
    if (peeling) event.preventDefault();
  }, { passive: false });
  cover.addEventListener("pointerup", (event) => {
    if (activeId !== event.pointerId) return;
    endPeel(event.clientX - startX);
  });
  cover.addEventListener("pointercancel", (event) => {
    if (activeId !== event.pointerId) return;
    if (peeling) setPeel(cloth, 0, true);
    peeling = false;
    axis = "pending";
    activeId = null;
    card.closest<HTMLElement>("[data-featured-track]")?.style.removeProperty("overflow-x");
  });
}

function coverMarkup(): string {
  return `<div class="car-cover">
    <div class="car-cover-cloth" aria-hidden="true">
      <span class="car-cover-mark">崑家</span>
      <p class="car-cover-copy">新到車 · 拉開車罩</p>
    </div>
    <button type="button" class="car-cover-skip">直接看車</button>
  </div>`;
}

function bindCovers(root: HTMLElement): void {
  const store = coverStore();
  root.querySelectorAll<HTMLElement>(".featured-card[data-new-arrival='1']").forEach((card) => {
    const carId = card.dataset.carId ?? "";
    if (!carId || isCoverRemembered(store, carId)) return;
    const photo = card.querySelector<HTMLElement>(".featured-photo");
    if (!photo || photo.querySelector(".car-cover")) return;
    photo.insertAdjacentHTML("beforeend", coverMarkup());
    const cover = photo.querySelector<HTMLElement>(".car-cover");
    if (!cover) return;
    card.classList.add("is-covered");
    bindCover(card, cover, carId);
  });
}

export function mountFeaturedStock(root: HTMLElement): () => void {
  const track = root.querySelector<HTMLElement>("[data-featured-track]");
  if (!track) return () => {};
  const unbind = bindCarousel(root, track);
  if (motionOn()) bindCovers(root);
  return unbind;
}
