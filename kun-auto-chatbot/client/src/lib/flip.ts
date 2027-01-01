/** Plain FLIP helpers: invert with getBoundingClientRect deltas, then play transform. */

export type FlipBox = {
  left: number;
  top: number;
};

export type FlipDelta = {
  dx: number;
  dy: number;
};

export const FLIP_MS = 300;
export const FLIP_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function invertFlip(first: FlipBox, last: FlipBox): FlipDelta {
  return {
    dx: first.left - last.left,
    dy: first.top - last.top,
  };
}

export function flipMoved(delta: FlipDelta, threshold = 0.5): boolean {
  return Math.abs(delta.dx) >= threshold || Math.abs(delta.dy) >= threshold;
}

export function readFlipBoxes(root: ParentNode, selector = "[data-flip-id]"): Map<string, FlipBox> {
  const boxes = new Map<string, FlipBox>();
  root.querySelectorAll<HTMLElement>(selector).forEach((node) => {
    const id = node.dataset.flipId;
    if (!id) return;
    const rect = node.getBoundingClientRect();
    boxes.set(id, { left: rect.left, top: rect.top });
  });
  return boxes;
}

export function playFlip(
  root: ParentNode,
  first: Map<string, FlipBox>,
  last: Map<string, FlipBox>,
  selector = "[data-flip-id]",
): void {
  root.querySelectorAll<HTMLElement>(selector).forEach((node) => {
    const id = node.dataset.flipId;
    if (!id) return;
    const from = first.get(id);
    const to = last.get(id);
    if (!from || !to) return;
    const delta = invertFlip(from, to);
    if (!flipMoved(delta)) return;

    node.getAnimations().forEach((animation) => animation.cancel());
    node.classList.add("is-flipping");
    const animation = node.animate(
      [
        { transform: `translate(${delta.dx}px, ${delta.dy}px)` },
        { transform: "translate(0px, 0px)" },
      ],
      { duration: FLIP_MS, easing: FLIP_EASE, fill: "none" },
    );
    animation.finished.finally(() => node.classList.remove("is-flipping")).catch(() => {
      node.classList.remove("is-flipping");
    });
  });
}
