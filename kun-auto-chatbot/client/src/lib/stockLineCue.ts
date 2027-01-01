/** Desktop LINE bubble gate. Hover handlers stay synchronous: no fetch, debounce, or throttle. */

function currentView(): Pick<Window, "matchMedia"> | undefined {
  const scope = globalThis as typeof globalThis & {
    window?: Pick<Window, "matchMedia">;
    matchMedia?: Window["matchMedia"];
  };
  if (scope.window && typeof scope.window.matchMedia === "function") return scope.window;
  if (typeof scope.matchMedia === "function") return scope as unknown as Pick<Window, "matchMedia">;
  return undefined;
}

export function stockLineCueAllowed(
  view: Pick<Window, "matchMedia"> | undefined = currentView(),
): boolean {
  if (!view) return false;
  if (view.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return view.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches;
}

export function openStockLineCue(card: HTMLElement) {
  if (!stockLineCueAllowed()) return;
  card.classList.add("is-line-cue");
}

export function closeStockLineCue(card: HTMLElement) {
  card.classList.remove("is-line-cue");
}

export function closeStockLineCueOnBlur(card: HTMLElement, next: EventTarget | null) {
  if (next instanceof Node && card.contains(next)) return;
  closeStockLineCue(card);
}
