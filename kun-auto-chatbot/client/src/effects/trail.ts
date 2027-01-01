/** Desktop image trail. Photos fade with opacity; listeners run only while the band is on screen. */
export function mount(root: HTMLElement): void {
  const photos = (root.dataset.photos || "").split("|").map((s) => s.trim()).filter(Boolean).slice(0, 4);
  if (photos.length === 0) return;
  const layer = document.createElement("div");
  layer.className = "fx-trail-layer";
  layer.setAttribute("aria-hidden", "true");
  root.appendChild(layer);
  let last = 0;
  let live = false;
  const onMove = (event: PointerEvent) => {
    if (!live || document.hidden) return;
    const now = performance.now();
    if (now - last < 90) return;
    last = now;
    const rect = root.getBoundingClientRect();
    const img = document.createElement("img");
    img.src = photos[Math.floor(Math.random() * photos.length)]!;
    img.alt = "";
    img.decoding = "async";
    img.className = "fx-trail-shot";
    img.style.transform = `translate3d(${event.clientX - rect.left - 48}px, ${event.clientY - rect.top - 36}px, 0)`;
    layer.appendChild(img);
    window.setTimeout(() => img.remove(), 600);
  };
  const io = new IntersectionObserver((entries) => {
    live = entries.some((entry) => entry.isIntersecting);
    if (live) root.addEventListener("pointermove", onMove);
    else root.removeEventListener("pointermove", onMove);
  });
  io.observe(root);
}
