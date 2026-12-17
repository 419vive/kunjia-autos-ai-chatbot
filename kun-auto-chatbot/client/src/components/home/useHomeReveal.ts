import { useCallback, useEffect, useRef } from "react";

/** How long a reveal may stay hidden before it is forced visible. */
const REVEAL_FAILSAFE_MS = 2500;

/**
 * Adds `is-in` once any part of the node enters the viewport.
 *
 * Threshold is 0, not a fraction of the element. A fraction never fires for a
 * target taller than the viewport (the mobile stock list is one column and
 * several screens tall). A 2.5s timer reveals the node if the observer never
 * reports an intersection. Reduced motion reveals immediately.
 */
export function useHomeReveal<T extends HTMLElement>() {
  const cleanup = useRef<(() => void) | null>(null);

  const ref = useCallback((node: T | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!node) return;
    document.documentElement.classList.add("js-reveal");
    const reveal = () => node.classList.add("is-in");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      reveal();
      return;
    }
    const timer = window.setTimeout(reveal, REVEAL_FAILSAFE_MS);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        reveal();
        window.clearTimeout(timer);
        observer.disconnect();
      },
      { threshold: 0, rootMargin: "0px 0px 48px 0px" },
    );
    observer.observe(node);
    cleanup.current = () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => () => cleanup.current?.(), []);
  return ref;
}
