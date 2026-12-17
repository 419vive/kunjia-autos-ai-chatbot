import { useEffect, useRef } from "react";

/** Thin ink bar. Transform only, so it stays off the layout. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
      node.style.transform = `scaleX(${ratio})`;
    };
    paint();
    if (reduce) return;
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return <div ref={bar} className="scroll-progress" style={{ transform: "scaleX(0)" }} aria-hidden="true" />;
}
