import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { allowUiMotion } from "@/lib/motionPolicy";
import type { FlipBox } from "@/lib/flip";

type FlipModule = typeof import("@/lib/flip");

/** Capture card positions, then glide survivors after sort/filter. FLIP math loads on demand. */
export function useFlipGrid(orderKey: string): {
  rootRef: RefObject<HTMLDivElement | null>;
  captureFlip: () => void;
} {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const previous = useRef<Map<string, FlipBox>>(new Map());
  const pendingFlip = useRef(false);
  const flipMod = useRef<FlipModule | null>(null);
  const [flipReady, setFlipReady] = useState(false);

  useEffect(() => {
    if (!allowUiMotion()) return;
    let cancelled = false;
    void import("@/lib/flip").then((mod) => {
      if (cancelled) return;
      flipMod.current = mod;
      setFlipReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const captureFlip = useCallback(() => {
    const root = rootRef.current;
    const mod = flipMod.current;
    if (!root || !mod || !allowUiMotion()) {
      pendingFlip.current = false;
      return;
    }
    previous.current = mod.readFlipBoxes(root);
    pendingFlip.current = previous.current.size > 0;
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const mod = flipMod.current;
    if (!root || !mod) return;
    const last = mod.readFlipBoxes(root);
    if (pendingFlip.current && allowUiMotion() && previous.current.size > 0) {
      mod.playFlip(root, previous.current, last);
    }
    pendingFlip.current = false;
    previous.current = last;
  }, [orderKey, flipReady]);

  return { rootRef, captureFlip };
}
