/** Desktop night-drive scrub. Loaded only after first paint on the motion path. */

import { getHomeScroller } from "./components/home/homeScroller";
import {
  beatOpacity,
  HERO_BEAT,
  titleFly,
} from "./lib/cineChapters";
import {
  canScrubHeroDrive,
  HERO_MP4_SRC,
  HERO_POSTER_SRC,
  HERO_WEBM_SRC,
  heroHandoffProgress,
  heroReleaseProgress,
  heroScrubProgress,
  heroVideoTime,
  readHeroDriveEnv,
  stockRiseProgress,
} from "./lib/heroDrive";

function attachSources(video: HTMLVideoElement): void {
  if (video.querySelector("source")) return;
  const webm = document.createElement("source");
  webm.src = HERO_WEBM_SRC;
  webm.type = "video/webm";
  const mp4 = document.createElement("source");
  mp4.src = HERO_MP4_SRC;
  mp4.type = "video/mp4";
  video.append(webm, mp4);
  video.load();
}

function firstStockRow(stock: HTMLElement): HTMLElement[] {
  const cards = Array.from(stock.querySelectorAll<HTMLElement>(".stock-card"));
  if (cards.length === 0) return [];
  const top = cards[0].offsetTop;
  return cards.filter((card) => Math.abs(card.offsetTop - top) < 8);
}

function paintStockRise(rise: number): void {
  const stock = document.getElementById("stock");
  if (!stock) return;
  stock.style.setProperty("--stock-rise", rise.toFixed(3));
  const heading = stock.querySelector<HTMLElement>("h2.mask-heading");
  const headingSpan = heading?.querySelector<HTMLElement>(":scope > span");
  if (heading && headingSpan) {
    heading.classList.add("hero-rise");
    if (rise >= 0.999) {
      heading.classList.add("is-in");
      headingSpan.style.opacity = "";
      headingSpan.style.transform = "";
    } else {
      headingSpan.style.opacity = String(rise);
      headingSpan.style.transform = `translate3d(0, ${(1 - rise) * 28}px, 0)`;
    }
  }
  for (const card of firstStockRow(stock)) {
    card.classList.add("hero-rise");
    if (rise >= 0.999) {
      card.classList.add("is-in");
      card.style.opacity = "";
      card.style.transform = "";
    } else {
      card.style.opacity = String(rise);
      card.style.transform = `translate3d(0, ${(1 - rise) * 32}px, 0)`;
    }
  }
}

function clearStockRise(): void {
  const stock = document.getElementById("stock");
  if (!stock) return;
  stock.style.removeProperty("--stock-rise");
  const heading = stock.querySelector<HTMLElement>("h2.mask-heading");
  const headingSpan = heading?.querySelector<HTMLElement>(":scope > span");
  heading?.classList.remove("hero-rise");
  if (headingSpan) {
    headingSpan.style.opacity = "";
    headingSpan.style.transform = "";
  }
  for (const card of Array.from(stock.querySelectorAll<HTMLElement>(".stock-card"))) {
    card.classList.remove("hero-rise");
    card.style.opacity = "";
    card.style.transform = "";
  }
}

export function mountHeroDriveScrub(section: HTMLElement, video: HTMLVideoElement): () => void {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("muted", "");
  video.preload = "auto";
  video.pause();
  attachSources(video);

  const pin = section.querySelector<HTMLElement>(".drive-hero-pin");
  const copy = section.querySelector<HTMLElement>(".drive-hero-copy");
  const title = section.querySelector<HTMLElement>(".drive-hero-title");
  const sub = section.querySelector<HTMLElement>(".drive-hero-copy > .drive-hero-sub");
  const chapters = Array.from(section.querySelectorAll<HTMLElement>("[data-hero-beat]"));
  const actions = section.querySelector<HTMLElement>(".drive-hero-actions");
  const stage = section.closest<HTMLElement>(".home-stage");
  stage?.classList.add("is-hero-drive");
  section.classList.add("is-cine-hero");

  const scroller = getHomeScroller();
  let frame = 0;

  const paint = () => {
    frame = 0;
    const duration = video.duration;
    const viewH = scroller === window ? window.innerHeight : (scroller as HTMLElement).clientHeight;
    const rect = section.getBoundingClientRect();
    const rootTop = scroller === window ? 0 : (scroller as HTMLElement).getBoundingClientRect().top;
    const progress = heroScrubProgress(rect.top - rootTop, section.offsetHeight, viewH);
    if (Number.isFinite(duration) && duration > 0) {
      const next = heroVideoTime(progress, duration);
      if (Math.abs(video.currentTime - next) > 0.012) {
        try {
          video.currentTime = next;
        } catch {
          /* Some browsers throw if the media is not seekable yet. */
        }
      }
    }

    const release = heroReleaseProgress(rect.bottom - rootTop, viewH);
    const handoff = Math.max(heroHandoffProgress(progress), release);
    const mediaScale = 1 + handoff * 0.08;
    // Keep the last frame visible while the pin still covers the view.
    const mediaOpacity = 1 - release;
    if (pin) {
      pin.style.setProperty("--hero-handoff", handoff.toFixed(3));
    }
    video.style.transform = `scale(${mediaScale})`;
    video.style.opacity = String(mediaOpacity);
    const poster = section.querySelector<HTMLElement>(".drive-hero-media:not(.drive-hero-video)");
    if (poster) {
      poster.style.transform = `scale(${mediaScale})`;
      poster.style.opacity = String(mediaOpacity);
    }
    if (copy) {
      copy.style.opacity = String(1 - handoff);
      copy.style.transform = `translate3d(0, ${handoff * -16}px, 0)`;
    }
    const fly = titleFly(progress);
    if (title) {
      title.style.opacity = String(fly.opacity * (1 - handoff));
      title.style.transform = `translate3d(0, ${fly.y}vh, 0) scale(${fly.scale})`;
    }
    if (sub) {
      sub.style.opacity = String(fly.opacity * (1 - handoff));
    }
    for (const chapter of chapters) {
      const beat = chapter.dataset.heroBeat as keyof typeof HERO_BEAT | undefined;
      const range = beat ? HERO_BEAT[beat] : undefined;
      const opacity = range ? beatOpacity(progress, range.start, range.end, 0.025) * (1 - handoff) : 0;
      chapter.style.opacity = String(opacity);
      chapter.style.transform = `translate3d(0, ${(1 - opacity) * 18}px, 0)`;
    }
    if (actions) {
      const cta = beatOpacity(progress, HERO_BEAT.cta.start, 1) * (1 - handoff * 0.15);
      actions.style.opacity = String(cta);
      actions.style.transform = `translate3d(0, ${(1 - cta) * 16}px, 0)`;
      actions.style.pointerEvents = cta > 0.55 ? "auto" : "none";
    }

    const next = section.nextElementSibling as HTMLElement | null;
    if (next) {
      if (handoff > 0) {
        next.style.opacity = String(0.55 + handoff * 0.45);
        next.style.transform = `translate3d(0, ${(1 - handoff) * 28}px, 0)`;
      } else {
        next.style.opacity = "";
        next.style.transform = "";
      }
    }

    const stock = document.getElementById("stock");
    if (stock) {
      const stockTop =
        scroller === window
          ? stock.getBoundingClientRect().top
          : stock.getBoundingClientRect().top - (scroller as HTMLElement).getBoundingClientRect().top;
      paintStockRise(stockRiseProgress(stockTop, viewH));
    }
  };

  const onScroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(paint);
  };

  const stockRoot = document.getElementById("stock");
  const stockWatch =
    stockRoot && "MutationObserver" in window
      ? new MutationObserver(onScroll)
      : null;
  stockWatch?.observe(stockRoot!, { childList: true, subtree: true });

  video.addEventListener("loadedmetadata", paint);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  paint();

  return () => {
    video.removeEventListener("loadedmetadata", paint);
    scroller.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    stockWatch?.disconnect();
    if (frame) cancelAnimationFrame(frame);
    video.pause();
    video.replaceChildren();
    video.load();
    video.style.transform = "";
    video.style.opacity = "";
    if (copy) {
      copy.style.opacity = "";
      copy.style.transform = "";
    }
    if (title) {
      title.style.opacity = "";
      title.style.transform = "";
    }
    if (sub) sub.style.opacity = "";
    for (const chapter of chapters) {
      chapter.style.opacity = "";
      chapter.style.transform = "";
    }
    if (actions) {
      actions.style.opacity = "";
      actions.style.transform = "";
      actions.style.pointerEvents = "";
    }
    section.classList.remove("is-cine-hero");
    stage?.classList.remove("is-hero-drive");
    const next = section.nextElementSibling as HTMLElement | null;
    if (next) {
      next.style.opacity = "";
      next.style.transform = "";
    }
    clearStockRise();
  };
}

/** Upgrade the static hero after first paint when the desktop motion gate passes. */
export function mountHeroDrive(section: HTMLElement): () => void {
  if (!canScrubHeroDrive(readHeroDriveEnv())) return () => {};
  const pin = section.querySelector<HTMLElement>(".drive-hero-pin");
  if (!pin) return () => {};
  section.classList.add("is-scrub");
  const video = document.createElement("video");
  video.className = "drive-hero-media drive-hero-video";
  video.muted = true;
  video.playsInline = true;
  video.preload = "none";
  video.poster = HERO_POSTER_SRC;
  video.setAttribute("aria-hidden", "true");
  video.tabIndex = -1;
  video.disablePictureInPicture = true;
  pin.insertBefore(video, pin.querySelector(".drive-hero-scrim"));
  const stop = mountHeroDriveScrub(section, video);
  return () => {
    stop();
    video.remove();
    section.classList.remove("is-scrub");
  };
}
