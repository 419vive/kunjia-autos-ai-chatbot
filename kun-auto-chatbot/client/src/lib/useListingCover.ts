import { useCallback, useRef, useState } from "react";
import {
  isWideTitleCard,
  listingCoverOverride,
  nextCoverIndex,
  shouldSkipCoverFrame,
  urlLooksInterior,
} from "../../../shared/listingCover";

/**
 * Pick a real listing photo for the card or runway.
 * An explicit LISTING_COVERS index wins. Otherwise step past a wide title
 * card and the portrait detail shots that follow it.
 */
export function useListingCover(photos: readonly string[], ids: readonly string[] = []) {
  const key = `${ids.join(",")}|${photos.join("|")}`;
  const override = listingCoverOverride(ids, photos.length);
  const [index, setIndex] = useState(override ?? 0);
  const [settled, setSettled] = useState(override != null || photos.length === 0);
  const [seenKey, setSeenKey] = useState(key);
  const seen = useRef("");
  const skippedTitle = useRef(false);
  const indexRef = useRef(override ?? 0);

  if (seenKey !== key) {
    seen.current = "";
    skippedTitle.current = false;
    indexRef.current = override ?? 0;
    setSeenKey(key);
    setIndex(override ?? 0);
    setSettled(override != null || photos.length === 0);
  }

  const onLoad = useCallback((img: HTMLImageElement) => {
    if (override != null) return;
    const src = img.currentSrc || img.src;
    if (!src || seen.current === src) return;
    seen.current = src;
    const wide = isWideTitleCard(img.naturalWidth, img.naturalHeight);
    const skip = urlLooksInterior(src) || shouldSkipCoverFrame(img.naturalWidth, img.naturalHeight, skippedTitle.current);
    if (wide) skippedTitle.current = true;
    const current = indexRef.current;
    const next = nextCoverIndex(current, photos.length, skip);
    indexRef.current = next;
    setIndex(next);
    if (next === current) setSettled(true);
  }, [key, override, photos.length]);

  const active = seenKey === key ? index : (override ?? 0);
  const ready = seenKey === key ? settled : override != null;
  return { index: active, src: photos[active] ?? "", settled: ready, onLoad };
}
