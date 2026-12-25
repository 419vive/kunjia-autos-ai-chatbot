/** Homepage scroller: the stage on phones, the window on desktop. */
export function getHomeScroller(): HTMLElement | Window {
  const stage = document.querySelector<HTMLElement>(".home-stage");
  if (stage && getComputedStyle(stage).overflowY === "auto") return stage;
  return window;
}

export function homeScrollTop(target: HTMLElement | Window = getHomeScroller()): number {
  return target === window ? window.scrollY : (target as HTMLElement).scrollTop;
}
