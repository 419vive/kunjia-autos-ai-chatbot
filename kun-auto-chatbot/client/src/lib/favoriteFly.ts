import { allowUiMotion } from "@/lib/motionPolicy";

const FLY_MS = 280;
const PULSE_MS = 280;
let pulseTimer = 0;

function pulseWishlistFloat(target: HTMLElement) {
  window.clearTimeout(pulseTimer);
  target.classList.remove("wishlist-float-pulse");
  // Force a restart if the user favorites twice quickly.
  void target.offsetWidth;
  target.classList.add("wishlist-float-pulse");
  pulseTimer = window.setTimeout(() => target.classList.remove("wishlist-float-pulse"), PULSE_MS);
}

function findSourcePhoto(from: HTMLElement): HTMLImageElement | null {
  const scope =
    from.closest(".photo-frame, .vehicle-gallery-frame, article, .inner-card") ?? from.parentElement;
  return scope?.querySelector("img") ?? null;
}

/** Fly a copy of the car photo into the floating wishlist heart, then pulse once. */
export function flyFavoritePhoto(from: HTMLElement, photoUrl?: string): void {
  const target = document.querySelector<HTMLElement>("[data-wishlist-float]");
  if (!target) return;

  if (!allowUiMotion()) {
    return;
  }

  const startBox = (findSourcePhoto(from) ?? from).getBoundingClientRect();
  const endBox = target.getBoundingClientRect();
  const flyer = document.createElement("img");
  flyer.src = photoUrl || findSourcePhoto(from)?.currentSrc || findSourcePhoto(from)?.src || "";
  flyer.alt = "";
  flyer.setAttribute("aria-hidden", "true");
  flyer.className = "favorite-flyer";
  flyer.style.width = `${Math.max(48, Math.min(startBox.width, 120))}px`;
  flyer.style.height = `${Math.max(36, Math.min(startBox.height, 90))}px`;
  flyer.style.left = `${startBox.left}px`;
  flyer.style.top = `${startBox.top}px`;
  document.body.appendChild(flyer);

  const dx = endBox.left + endBox.width / 2 - (startBox.left + Math.min(startBox.width, 120) / 2);
  const dy = endBox.top + endBox.height / 2 - (startBox.top + Math.min(startBox.height, 90) / 2);
  const midX = dx * 0.45;
  const midY = dy * 0.35 - 72;

  const animation = flyer.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${midX}px, ${midY}px) scale(0.55)`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.18)`, opacity: 0.15 },
    ],
    { duration: FLY_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
  );

  const finish = () => {
    flyer.remove();
    pulseWishlistFloat(target);
  };

  animation.addEventListener("finish", finish);
  animation.addEventListener("cancel", () => flyer.remove());
  window.setTimeout(() => {
    if (flyer.isConnected) finish();
  }, FLY_MS + 80);
}
