import { useEffect, useRef } from "react";
import { getHomeScroller, homeScrollTop } from "./homeScroller";

/** Thin ink bar. Transform only, so it stays off the layout. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroller = getHomeScroller();
    const paint = () => {
      const stage = scroller === window ? null : (scroller as HTMLElement);
      const scrollTop = homeScrollTop(scroller);
      const view = stage ? stage.clientHeight : window.innerHeight;
      const full = stage ? stage.scrollHeight : document.documentElement.scrollHeight;
      const height = full - view;
      const ratio = height > 0 ? Math.min(1, Math.max(0, scrollTop / height)) : 0;
      node.style.transform = `scaleX(${ratio})`;
    };
    paint();
    if (reduce) return;
    const target: HTMLElement | Window = scroller;
    target.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      target.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return <div ref={bar} className="scroll-progress" style={{ transform: "scaleX(0)" }} aria-hidden="true" />;
}
