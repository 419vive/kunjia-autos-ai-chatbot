/** Desktop-only assembly autoplay. Loaded only after the interactive scene is chosen. */

import { clamp01, easeOutCubic } from "./carAssembly";

export const ASSEMBLY_AUTOPLAY_MS = 4500;
export const ASSEMBLY_SCROLL_MS = 800;
export const ASSEMBLY_AUTOPLAY_KEY = "kunjia.assemblyAutoplay";

export function autoplayProgress(elapsedMs: number, durationMs = ASSEMBLY_AUTOPLAY_MS): number {
  return clamp01(elapsedMs / Math.max(1, durationMs));
}

export type AssemblyAutoplayGate = {
  interactive: boolean;
  ready3d: boolean;
  visibleRatio: number;
  reducedMotion: boolean;
  alreadyPlayed: boolean;
  scrolledPast: boolean;
};

export function shouldStartAssemblyAutoplay(input: AssemblyAutoplayGate): boolean {
  if (!input.interactive || !input.ready3d || input.reducedMotion) return false;
  if (input.alreadyPlayed || input.scrolledPast) return false;
  return input.visibleRatio >= 0.6;
}

export function stockLandingScrollY(
  headingDocumentTop: number,
  navHeight: number,
  filterHeight: number,
  gap = 12,
): number {
  return Math.max(0, headingDocumentTop - navHeight - filterHeight - gap);
}

type SessionStore = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

function sessionStore(storage?: SessionStore | null): SessionStore | null {
  if (storage !== undefined) return storage;
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function hasPlayedAssemblyAutoplay(storage?: SessionStore | null): boolean {
  try {
    return sessionStore(storage)?.getItem(ASSEMBLY_AUTOPLAY_KEY) === "1";
  } catch {
    return false;
  }
}

export function markAssemblyAutoplayPlayed(storage?: SessionStore | null): void {
  try {
    sessionStore(storage)?.setItem(ASSEMBLY_AUTOPLAY_KEY, "1");
  } catch {
    /* Private mode can block sessionStorage; autoplay still runs once in memory. */
  }
}

export function assemblyViewIsPast(section: HTMLElement): boolean {
  const nav = document.querySelector(".masthead")?.getBoundingClientRect().height || 56;
  if (section.getBoundingClientRect().bottom <= nav + 8) return true;
  const stock = document.querySelector("#stock");
  return Boolean(stock && stock.getBoundingClientRect().top < window.innerHeight * 0.45);
}

export type AssemblyAutoplayBinding = {
  noteReady: () => void;
  scrollToStock: () => void;
  isDriving: () => boolean;
  onScroll: () => void;
  dispose: () => void;
};

function scrollTopOf(scroller: HTMLElement | Window): number {
  return scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop;
}

export function bindAssemblyAutoplay(options: {
  section: HTMLElement;
  pin: HTMLElement | null;
  scroller: HTMLElement | Window;
  showProgress: (progress: number) => void;
  setDriving: (driving: boolean) => void;
  arrivedPast: () => boolean;
}): AssemblyAutoplayBinding {
  const { section, pin, scroller, showProgress, setDriving, arrivedPast } = options;
  let disposed = false;
  let sceneReady = false;
  let pinRatio = pin ? 0 : 1;
  let autoplayActive = false;
  let autoScrollActive = false;
  let autoplayFrame = 0;
  let scrollFrame = 0;
  let autoplayStartedAt = 0;
  let autoplayScrollY = 0;
  let expectedScroll = 0;
  let playedThisMount = hasPlayedAssemblyAutoplay();

  const navHeight = () => document.querySelector(".masthead")?.getBoundingClientRect().height || 56;

  const landingY = () => {
    const heading = document.querySelector<HTMLElement>("#stock h2");
    if (!heading) return scrollTopOf(scroller);
    const filter = document.querySelector<HTMLElement>(".filter-bar");
    const headingTop = heading.getBoundingClientRect().top + scrollTopOf(scroller);
    return stockLandingScrollY(headingTop, navHeight(), filter?.getBoundingClientRect().height ?? 0);
  };

  const syncDriving = () => setDriving(autoplayActive || autoScrollActive);

  const stopAutoScroll = () => {
    autoScrollActive = false;
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    syncDriving();
  };

  const cancelAuto = () => {
    if (autoplayActive) {
      autoplayActive = false;
      if (autoplayFrame) cancelAnimationFrame(autoplayFrame);
      autoplayFrame = 0;
      showProgress(1);
    }
    if (autoScrollActive) stopAutoScroll();
    else syncDriving();
  };

  const startStockScroll = () => {
    stopAutoScroll();
    const from = scrollTopOf(scroller);
    const started = performance.now();
    autoScrollActive = true;
    expectedScroll = from;
    syncDriving();
    const tick = (now: number) => {
      if (!autoScrollActive || disposed) return;
      const target = landingY();
      const t = Math.min(1, (now - started) / ASSEMBLY_SCROLL_MS);
      const y = from + (target - from) * easeOutCubic(t);
      expectedScroll = y;
      if (scroller === window) window.scrollTo(0, y);
      else (scroller as HTMLElement).scrollTop = y;
      if (t < 1) scrollFrame = requestAnimationFrame(tick);
      else {
        autoScrollActive = false;
        syncDriving();
      }
    };
    scrollFrame = requestAnimationFrame(tick);
  };

  const tickAutoplay = (now: number) => {
    if (!autoplayActive || disposed) return;
    const progress = autoplayProgress(now - autoplayStartedAt, ASSEMBLY_AUTOPLAY_MS);
    showProgress(progress);
    if (progress < 1) {
      autoplayFrame = requestAnimationFrame(tickAutoplay);
      return;
    }
    autoplayActive = false;
    startStockScroll();
  };

  const tryStartAutoplay = () => {
    if (disposed || autoplayActive || autoScrollActive) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (
      !shouldStartAssemblyAutoplay({
        interactive: true,
        ready3d: sceneReady,
        visibleRatio: pinRatio,
        reducedMotion,
        alreadyPlayed: playedThisMount,
        scrolledPast: arrivedPast() || assemblyViewIsPast(section),
      })
    ) {
      return;
    }
    playedThisMount = true;
    markAssemblyAutoplayPlayed();
    autoplayActive = true;
    autoplayScrollY = scrollTopOf(scroller);
    autoplayStartedAt = performance.now();
    syncDriving();
    showProgress(0);
    autoplayFrame = requestAnimationFrame(tickAutoplay);
  };

  const pinIo =
    pin && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            pinRatio = entries[0]?.intersectionRatio ?? 0;
            tryStartAutoplay();
          },
          { threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] },
        )
      : null;
  if (pin) pinIo?.observe(pin);
  else tryStartAutoplay();

  const onUserIntent = () => {
    if (autoplayActive || autoScrollActive) cancelAuto();
  };

  const onVisibility = () => {
    if (document.hidden && (autoplayActive || autoScrollActive)) cancelAuto();
  };

  window.addEventListener("wheel", onUserIntent, { passive: true });
  window.addEventListener("touchstart", onUserIntent, { passive: true });
  window.addEventListener("keydown", onUserIntent);
  window.addEventListener("pointerdown", onUserIntent);
  document.addEventListener("visibilitychange", onVisibility);

  return {
    noteReady: () => {
      sceneReady = true;
      tryStartAutoplay();
    },
    scrollToStock: () => {
      cancelAuto();
      startStockScroll();
    },
    isDriving: () => autoplayActive || autoScrollActive,
    onScroll: () => {
      const y = scrollTopOf(scroller);
      if (autoScrollActive && Math.abs(y - expectedScroll) > 16) cancelAuto();
      else if (autoplayActive && Math.abs(y - autoplayScrollY) > 8) cancelAuto();
    },
    dispose: () => {
      disposed = true;
      autoplayActive = false;
      stopAutoScroll();
      if (autoplayFrame) cancelAnimationFrame(autoplayFrame);
      pinIo?.disconnect();
      window.removeEventListener("wheel", onUserIntent);
      window.removeEventListener("touchstart", onUserIntent);
      window.removeEventListener("keydown", onUserIntent);
      window.removeEventListener("pointerdown", onUserIntent);
      document.removeEventListener("visibilitychange", onVisibility);
      setDriving(false);
    },
  };
}
