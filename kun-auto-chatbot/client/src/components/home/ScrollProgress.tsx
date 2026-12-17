import { useEffect, useRef } from "react";

/** Thin ink bar. Transform only, so it stays off the layout. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = document.querySelector<HTMLElement>(".home-stage");
    const scroller = stage && getComputedStyle(stage).overflowY === "auto" ? stage : null;
    const paint = () => {
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const view = scroller ? scroller.clientHeight : window.innerHeight;
      const full = scroller ? scroller.scrollHeight : document.documentElement.scrollHeight;
      const height = full - view;
      const ratio = height > 0 ? Math.min(1, Math.max(0, scrollTop / height)) : 0;
      node.style.transform = `scaleX(${ratio})`;
    };
    paint();
    if (reduce) return;
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      target.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return <div ref={bar} className="scroll-progress" style={{ transform: "scaleX(0)" }} aria-hidden="true" />;
}
