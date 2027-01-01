/** Highlight the inspection checklist step that matches the heading in view. */
export function mount(root: HTMLElement): void {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
  const article = document.querySelector("article");
  if (!article || items.length === 0) return;
  const headings = Array.from(article.querySelectorAll("h2"));
  const map = ["3 種驗車", "常見的第三方", "誰付認證費", "怎麼讀認證報告", "崑家汽車的做法"];
  const io = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    const text = visible.target.textContent || "";
    const idx = map.findIndex((label) => text.includes(label));
    if (idx < 0) return;
    items.forEach((item, i) => item.classList.toggle("is-on", i === Math.min(idx, items.length - 1)));
  }, { rootMargin: "-30% 0px -45% 0px", threshold: [0.2, 0.6] });
  headings.forEach((h) => io.observe(h));
}
