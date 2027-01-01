/** Desktop stock-card tilt. Photo layer moves; price, mileage, and year stay flat. */
export function mount(card: HTMLElement): void {
  const frame = card.querySelector<HTMLElement>(".photo-frame");
  const photo = frame?.querySelector<HTMLElement>("img.card-photo, img");
  if (!frame || !photo) return;
  card.classList.add("fx-tilt-on");
  const sheen = document.createElement("span");
  sheen.className = "fx-tilt-sheen";
  sheen.setAttribute("aria-hidden", "true");
  frame.appendChild(sheen);

  let raf = 0;
  let hovering = false;
  let px = 0;
  let py = 0;

  const paint = () => {
    raf = 0;
    if (!hovering || document.hidden) return;
    const rect = frame.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (px - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, (py - rect.top) / Math.max(1, rect.height)));
    const rx = (0.5 - y) * 12;
    const ry = (x - 0.5) * 12;
    const tilt = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.02)`;
    photo.style.transform = tilt;
    sheen.style.transform = `${tilt} translate3d(${((x - 0.5) * 36).toFixed(1)}%, ${((y - 0.5) * 36).toFixed(1)}%, 0)`;
    sheen.style.opacity = "1";
  };

  const onMove = (event: PointerEvent) => {
    px = event.clientX;
    py = event.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  };

  const onEnter = (event: PointerEvent) => {
    hovering = true;
    px = event.clientX;
    py = event.clientY;
    photo.style.willChange = "transform";
    sheen.style.willChange = "transform, opacity";
    photo.style.transition = "none";
    sheen.style.transition = "none";
    if (!raf) raf = requestAnimationFrame(paint);
  };

  const onLeave = () => {
    hovering = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    photo.style.transition = "transform 250ms cubic-bezier(0.22, 1, 0.36, 1)";
    sheen.style.transition = "transform 250ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)";
    photo.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
    sheen.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
    sheen.style.opacity = "0";
    window.setTimeout(() => {
      if (hovering) return;
      photo.style.willChange = "auto";
      sheen.style.willChange = "auto";
      photo.style.transform = "";
      photo.style.transition = "";
      sheen.style.transform = "";
      sheen.style.transition = "";
    }, 260);
  };

  card.addEventListener("pointerenter", onEnter);
  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerleave", onLeave);
}
