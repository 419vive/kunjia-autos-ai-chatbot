import { useCallback, useEffect, useRef } from "react";

/** Adds `is-in` once the node enters the viewport. Reduced motion reveals immediately. */
export function useHomeReveal<T extends HTMLElement>() {
  const cleanup = useRef<(() => void) | null>(null);

  const ref = useCallback((node: T | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      node.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        node.classList.add("is-in");
        observer.disconnect();
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    cleanup.current = () => observer.disconnect();
  }, []);

  useEffect(() => () => cleanup.current?.(), []);
  return ref;
}
