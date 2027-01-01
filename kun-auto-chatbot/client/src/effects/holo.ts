/** Subtle tilt + foil sheen. Transform and opacity only, and only while the card is on screen. */
export function mount(card: HTMLElement): void {
  const sheen = document.createElement("span");
  sheen.className = "fx-holo-sheen";
  sheen.setAttribute("aria-hidden", "true");
  card.appendChild(sheen);
  let live = false;
  const onMove = (event: PointerEvent) => {
    if (!live || document.hidden) return;
    const r = card.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width;
    const y = (event.clientY - r.top) / r.height;
    const rx = (0.5 - y) * 6;
    const ry = (x - 0.5) * 8;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    sheen.style.transform = `translate3d(${(x - 0.5) * 40}%, ${(y - 0.5) * 40}%, 0)`;
    sheen.style.opacity = "0.35";
  };
  const reset = () => {
    card.style.transform = "";
    sheen.style.opacity = "0";
  };
  const io = new IntersectionObserver((entries) => {
    live = entries.some((entry) => entry.isIntersecting);
    if (live) {
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", reset);
    } else {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", reset);
      reset();
    }
  });
  io.observe(card);
}
