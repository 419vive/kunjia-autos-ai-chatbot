/** Homepage mobile scroll effects. Count-up and LINE shine need this chunk; CSS owns the rest when view() exists. */

import {
  canShine,
  countAt,
  FX_COUNT_MS,
  FX_LINE_MS,
  FX_PHOTO_MS,
  FX_SHINE_MS,
  supportsViewTimeline,
} from "@/lib/mobileFx";

const ROOT = () => document.documentElement;

function reduced(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scroller(): HTMLElement | null {
  const stage = document.querySelector<HTMLElement>(".home-stage");
  if (!stage) return null;
  const overflowY = getComputedStyle(stage).overflowY;
  return overflowY === "auto" || overflowY === "scroll" ? stage : null;
}

function showFinal(): void {
  ROOT().classList.add("fx-ready");
  ROOT().classList.remove("fx-io", "fx-view", "fx-seq", "fx-busy");
  document.querySelectorAll<HTMLElement>(".fx-line, .fx-photo").forEach((node) => {
    node.classList.add("is-in");
  });
  const num = document.querySelector<HTMLElement>(".fx-count-n");
  if (num?.dataset.count) num.textContent = num.dataset.count;
}

function setBusy(on: boolean): void {
  ROOT().classList.toggle("fx-busy", on);
}

function runCount(node: HTMLElement): void {
  const target = Number(node.dataset.count || "0");
  if (!Number.isFinite(target) || target <= 0) return;
  if (node.dataset.counted === "1") return;
  node.dataset.counted = "1";
  const start = performance.now();
  setBusy(true);
  const tick = (now: number) => {
    const elapsed = now - start;
    node.textContent = String(countAt(elapsed, target));
    if (elapsed < FX_COUNT_MS) {
      requestAnimationFrame(tick);
      return;
    }
    node.textContent = String(target);
    setBusy(false);
  };
  node.textContent = "0";
  requestAnimationFrame(tick);
}

function shine(button: HTMLElement): void {
  button.classList.remove("is-shine");
  void button.offsetWidth;
  button.classList.add("is-shine");
  window.setTimeout(() => button.classList.remove("is-shine"), FX_SHINE_MS);
}

export function mountMobileFx(): () => void {
  const html = ROOT();
  if (reduced() || !("IntersectionObserver" in window)) {
    showFinal();
    return () => {};
  }

  const view = supportsViewTimeline();
  html.classList.add("fx-ready", "fx-seq", view ? "fx-view" : "fx-io");
  html.classList.remove(view ? "fx-io" : "fx-view");
  const countNode = document.querySelector<HTMLElement>(".fx-count-n");
  const countFailsafe = window.setTimeout(() => {
    if (countNode?.dataset.count && countNode.dataset.counted !== "1") {
      countNode.textContent = countNode.dataset.count;
    }
  }, 8000);

  const root = scroller();
  let lineQueue = 0;
  let photoBusy = false;
  let shinePlayed = 0;
  let shineAt = 0;
  let passedStock = false;
  const seen = new WeakSet<Element>();

  const playLines = (lines: HTMLElement[]) => {
    const next = lines.find((line) => !line.classList.contains("is-in"));
    if (!next) return;
    if (html.classList.contains("fx-busy")) {
      window.setTimeout(() => playLines(lines), 80);
      return;
    }
    setBusy(true);
    next.classList.add("is-in");
    lineQueue = window.setTimeout(() => {
      setBusy(false);
      playLines(lines);
    }, FX_LINE_MS);
  };

  const playPhoto = (frame: HTMLElement) => {
    if (photoBusy || html.classList.contains("fx-busy")) {
      window.setTimeout(() => playPhoto(frame), 80);
      return;
    }
    photoBusy = true;
    setBusy(true);
    frame.classList.add("is-in");
    window.setTimeout(() => {
      frame.classList.add("is-settled");
      photoBusy = false;
      setBusy(false);
    }, FX_PHOTO_MS);
  };

  const maybeShine = () => {
    if (!passedStock) return;
    const button = document.querySelector<HTMLElement>(".booking-bar-line");
    if (!button) return;
    const now = Date.now();
    if (!canShine(now, shineAt, shinePlayed)) return;
    if (html.classList.contains("fx-busy")) {
      window.setTimeout(maybeShine, 80);
      return;
    }
    shinePlayed += 1;
    shineAt = now;
    setBusy(true);
    shine(button);
    window.setTimeout(() => setBusy(false), FX_SHINE_MS);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (reduced()) {
        showFinal();
        return;
      }
      const lines = Array.from(document.querySelectorAll<HTMLElement>(".fx-line"));
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible.some((entry) => {
        const node = entry.target as HTMLElement;
        return node.classList.contains("fx-line") || node.classList.contains("fx-cta");
      })) playLines(lines);
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          if (node.id === "stock" || node.classList.contains("shop-sign")) {
            const box = node.getBoundingClientRect();
            if (box.bottom < 80) {
              passedStock = true;
              maybeShine();
            }
          }
          continue;
        }
        if (node.classList.contains("fx-count-n") && !seen.has(node)) {
          seen.add(node);
          const startCount = () => {
            if (html.classList.contains("fx-busy")) {
              window.setTimeout(startCount, 80);
              return;
            }
            runCount(node);
          };
          startCount();
        }
        if (node.classList.contains("fx-photo") && !view) playPhoto(node);
        if (node.classList.contains("shop-sign")) {
          passedStock = true;
          maybeShine();
        }
      }
    },
    { root, threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
  );

  const watch = () => {
    document.querySelectorAll(".fx-cta, .fx-line, .fx-count-n, .shop-sign, #stock").forEach((node) => observer.observe(node));
    document.querySelectorAll<HTMLElement>(".stock-card .photo-frame").forEach((frame) => {
      frame.classList.add("fx-photo");
      observer.observe(frame);
    });
  };
  watch();

  const stock = document.getElementById("stock");
  const mutations = stock
    ? new MutationObserver(() => watch())
    : null;
  if (stock && mutations) mutations.observe(stock, { childList: true, subtree: true });

  const onScroll = () => {
    if (!passedStock) return;
    maybeShine();
  };
  const scrollTarget: HTMLElement | Window = root ?? window;
  scrollTarget.addEventListener("scroll", onScroll, { passive: true });

  const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onMotion = () => {
    if (motionMq.matches) showFinal();
  };
  motionMq.addEventListener("change", onMotion);

  return () => {
    observer.disconnect();
    mutations?.disconnect();
    scrollTarget.removeEventListener("scroll", onScroll);
    motionMq.removeEventListener("change", onMotion);
    window.clearTimeout(lineQueue);
    window.clearTimeout(countFailsafe);
    html.classList.remove("fx-ready", "fx-io", "fx-view", "fx-seq", "fx-busy");
  };
}
