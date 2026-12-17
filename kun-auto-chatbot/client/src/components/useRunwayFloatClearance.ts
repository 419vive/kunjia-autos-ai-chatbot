import { useEffect, type RefObject } from "react";

/** On a phone, park the chat and heart on the car photo so they don't cover the price. */
export function useRunwayFloatClearance(rootRef: RefObject<HTMLElement | null>, carKey: string, isLoading: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    const widget = (name: string) => document.querySelector<HTMLElement>(name);
    const clearShift = () => {
      for (const node of [widget(".home-chat-float"), widget(".home-wishlist-float")]) {
        if (!node) continue;
        node.style.top = "";
        node.style.bottom = "";
      }
    };
    const place = () => {
      const section = rootRef.current;
      const chat = widget(".home-chat-float");
      const heart = widget(".home-wishlist-float");
      if (!section || !chat || !heart) return;
      const sec = section.getBoundingClientRect();
      const inView = mq.matches && sec.bottom > 80 && sec.top < window.innerHeight - 40;
      root.classList.toggle("runway-clear-floats", inView);
      if (!inView) {
        clearShift();
        return;
      }
      const stageRect = section.querySelector(".runway-stage")?.getBoundingClientRect();
      const headerBottom = document.querySelector(".sticky")?.getBoundingClientRect().bottom ?? 0;
      const stageVisible = !!stageRect && stageRect.bottom > headerBottom + 72 && stageRect.top < window.innerHeight * 0.7;
      if (!stageVisible || !stageRect) {
        clearShift();
        return;
      }
      const top = Math.max(headerBottom + 8, Math.min(stageRect.top + 10, stageRect.bottom - 56));
      chat.style.top = `${top}px`;
      chat.style.bottom = "auto";
      heart.style.top = `${top}px`;
      heart.style.bottom = "auto";
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
      root.classList.remove("runway-clear-floats");
      clearShift();
    };
  }, [rootRef, carKey, isLoading]);
}
