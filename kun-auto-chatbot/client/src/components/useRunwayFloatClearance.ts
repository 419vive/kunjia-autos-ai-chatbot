import { useEffect, type RefObject } from "react";

/** Park the chat and heart on the car photo so they don't cover the price or LINE button. */
export function useRunwayFloatClearance(rootRef: RefObject<HTMLElement | null>, carKey: string, isLoading: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const widget = (name: string) => document.querySelector<HTMLElement>(name);
    const clearShift = () => {
      for (const node of [widget(".home-chat-float"), widget(".home-wishlist-float")]) {
        if (!node) continue;
        node.style.top = "";
        node.style.bottom = "";
        node.style.left = "";
        node.style.right = "";
      }
    };
    const place = () => {
      const section = rootRef.current;
      const chat = widget(".home-chat-float");
      const heart = widget(".home-wishlist-float");
      if (!section || !chat || !heart) return;
      const sec = section.getBoundingClientRect();
      const inView = sec.bottom > 80 && sec.top < window.innerHeight - 40;
      root.classList.toggle("runway-clear-floats", inView);
      if (!inView) {
        clearShift();
        return;
      }
      const stageRect = section.querySelector(".runway-stage")?.getBoundingClientRect();
      const headerBottom = document.querySelector(".sticky")?.getBoundingClientRect().bottom ?? 0;
      const stageVisible = !!stageRect && stageRect.bottom > 80 && stageRect.top < window.innerHeight - 80;
      if (!stageVisible || !stageRect) {
        clearShift();
        return;
      }
      const top = Math.max(headerBottom + 8, Math.min(stageRect.top + 12, stageRect.bottom - 64));
      heart.style.top = `${top}px`;
      heart.style.bottom = "auto";
      heart.style.left = `${Math.max(8, stageRect.left + 12)}px`;
      heart.style.right = "auto";
      chat.style.top = `${top}px`;
      chat.style.bottom = "auto";
      chat.style.left = `${Math.max(8, stageRect.right - 64)}px`;
      chat.style.right = "auto";
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.classList.remove("runway-clear-floats");
      clearShift();
    };
  }, [rootRef, carKey, isLoading]);
}
