import { useCallback, useRef, useState } from "react";
import { isWideTitleCard, nextCoverIndex } from "../../../shared/listingCover";

/** Show the first listing photo, then step past a wide title card when a later photo exists. */
export function useListingCover(photos: readonly string[]) {
  const key = photos.join("|");
  const [index, setIndex] = useState(0);
  const [seenKey, setSeenKey] = useState(key);
  const seen = useRef("");

  if (seenKey !== key) {
    seen.current = "";
    setSeenKey(key);
    setIndex(0);
  }

  const onLoad = useCallback((img: HTMLImageElement) => {
    const src = img.currentSrc || img.src;
    if (!src || seen.current === src) return;
    seen.current = src;
    setIndex((current) => nextCoverIndex(current, photos.length, isWideTitleCard(img.naturalWidth, img.naturalHeight)));
  }, [key, photos.length]);

  const active = seenKey === key ? index : 0;
  return { index: active, src: photos[active] ?? "", onLoad };
}
