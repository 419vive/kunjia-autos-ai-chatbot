/** Scrub existing vehicle photos while the band is pinned. Opacity only. */
export function mount(root: HTMLElement): void {
  const photos = (root.dataset.photos || "").split("|").filter(Boolean);
  if (photos.length < 2) return;
  const pin = root.querySelector<HTMLElement>(".fx-seq-pin") || root;
  const shots = photos.map((src, i) => {
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.dataset.src = src;
    img.className = "fx-seq-shot";
    img.style.opacity = i === 0 ? "1" : "0";
    pin.appendChild(img);
    return img;
  });
  const ensure = (i: number) => {
    const img = shots[i];
    if (img && !img.getAttribute("src") && img.dataset.src) img.src = img.dataset.src;
  };
  let current = 0;
  ensure(0);
  const onScroll = () => {
    if (document.hidden) return;
    const rect = root.getBoundingClientRect();
    const span = Math.max(1, root.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / span));
    const next = Math.min(photos.length - 1, Math.floor(p * photos.length));
    ensure(next);
    ensure(Math.min(photos.length - 1, next + 1));
    if (next === current) return;
    shots[current]!.style.opacity = "0";
    shots[next]!.style.opacity = "1";
    current = next;
  };
  const io = new IntersectionObserver((entries) => {
    const on = entries.some((entry) => entry.isIntersecting);
    if (on) window.addEventListener("scroll", onScroll, { passive: true });
    else window.removeEventListener("scroll", onScroll);
    if (on) onScroll();
  });
  io.observe(root);
}
