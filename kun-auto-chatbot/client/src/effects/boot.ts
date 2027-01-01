/** Tiny loader. Desktop-only modules stay off phones. */
const DESK = new Set(["trail", "holo", "cover", "sequence"]);
const loaders: Record<string, () => Promise<{ mount: (el: HTMLElement) => void }>> = {
  trail: () => import("./trail"),
  holo: () => import("./holo"),
  cover: () => import("./cover"),
  pin: () => import("./pin"),
  sequence: () => import("./sequence"),
  tilt: () => import("./tilt"),
};

function placeNavRoll(): void {
  document.querySelectorAll<HTMLElement>(".nav-item").forEach((item) => {
    if (item.querySelector(".fx-roll")) return;
    const label = (item.textContent || "").trim();
    if (!label) return;
    const roll = document.createElement("span");
    roll.className = "fx-roll";
    const first = document.createElement("span");
    first.textContent = label;
    const second = document.createElement("span");
    second.textContent = label;
    second.setAttribute("aria-hidden", "true");
    roll.append(first, second);
    item.replaceChildren(roll);
  });
}

function placeHomeTrail(): void {
  if (location.pathname !== "/" || document.querySelector(".fx-trail")) return;
  const photos = Array.from(document.querySelectorAll<HTMLImageElement>("#featured img, .stock-card img"))
    .map((img) => img.currentSrc || img.src)
    .filter(Boolean)
    .slice(0, 4)
    .join("|");
  if (!photos) return;
  const section = document.createElement("section");
  section.className = "fx-trail";
  section.dataset.effect = "trail";
  section.dataset.photos = photos;
  section.setAttribute("aria-hidden", "true");
  document.querySelector(".home-stage")?.appendChild(section);
}

function watch(names: Set<string> | null): void {
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      const name = el.dataset.effect || "";
      if (names && !names.has(name)) continue;
      loaders[name]?.().then((mod) => mod.mount(el)).catch(() => {});
    }
  }, { rootMargin: "240px" });
  const scan = () => {
    placeHomeTrail();
    document.querySelectorAll<HTMLElement>("[data-effect]").forEach((el) => {
      if (seen.has(el)) return;
      const name = el.dataset.effect || "";
      if (names && !names.has(name)) return;
      seen.add(el);
      io.observe(el);
    });
  };
  scan();
  const mo = new MutationObserver(scan);
  mo.observe(document.documentElement, { childList: true, subtree: true });
}

export function bootEffects(): void {
  if (typeof document === "undefined") return;
  const fine = window.matchMedia("(pointer:fine) and (min-width:1024px)").matches;
  if (!fine) return;
  void import("../effects.css");
  placeNavRoll();
  if (document.documentElement.dataset.motion !== "on") return;
  const syncHidden = () => document.documentElement.classList.toggle("fx-paused", document.hidden);
  document.addEventListener("visibilitychange", syncHidden);
  syncHidden();
  watch(null);
}
