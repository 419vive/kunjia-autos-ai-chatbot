/** Desktop cover-flow for the vehicle gallery. Mobile keeps the existing swipe gallery. */
export function mount(host: HTMLElement): void {
  if (host.dataset.coverBound === "1") return;
  const photos = (host.dataset.photos || "").split("|").filter(Boolean);
  if (photos.length < 2) return;
  host.dataset.coverBound = "1";

  let index = Number(host.dataset.index || 0);
  let stage: HTMLDivElement | null = null;
  let imgs: HTMLImageElement[] = [];

  const paint = () => {
    imgs.forEach((img, i) => {
      const d = i - index;
      const abs = Math.abs(d);
      if (abs <= 2 && !img.getAttribute("src") && img.dataset.src) img.src = img.dataset.src;
      img.style.opacity = abs > 2 ? "0" : String(1 - abs * 0.28);
      img.style.transform = `translate3d(${d * 42}%, 0, 0) scale(${1 - abs * 0.12})`;
      img.style.zIndex = String(10 - abs);
    });
  };

  const detach = () => {
    stage?.remove();
    stage = null;
    imgs = [];
    host.classList.remove("fx-cover-on");
  };

  const attach = () => {
    const photo = host.querySelector<HTMLElement>(".vehicle-gallery-photo");
    const frame = photo?.closest<HTMLElement>(".vehicle-gallery-frame") ?? null;
    if (!frame) {
      if (stage || host.classList.contains("fx-cover-on")) detach();
      return;
    }
    if (stage && frame.contains(stage)) {
      paint();
      return;
    }
    stage?.remove();
    stage = document.createElement("div");
    stage.className = "fx-cover-stage";
    imgs = photos.map((src, i) => {
      const img = document.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.dataset.src = src;
      img.className = "fx-cover-card";
      img.addEventListener("click", () => {
        index = i;
        paint();
        host.dispatchEvent(new CustomEvent("fx-cover-index", { detail: i }));
      });
      stage!.appendChild(img);
      return img;
    });
    frame.appendChild(stage);
    host.classList.add("fx-cover-on");
    paint();
  };

  const sync = () => {
    index = Number(host.dataset.index || 0);
    paint();
  };
  host.addEventListener("fx-cover-sync", sync);
  const observer = new MutationObserver(attach);
  observer.observe(host, { childList: true, subtree: true });
  attach();
}
