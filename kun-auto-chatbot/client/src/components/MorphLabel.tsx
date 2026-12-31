import { useEffect, useRef } from "react";
import { allowUiMotion } from "@/lib/motionPolicy";

/** Keep shared characters in place; fade in only the characters that changed. */
export default function MorphLabel({ text }: { text: string }) {
  const previous = useRef(text);
  const animate = allowUiMotion();
  const prevChars = Array.from(previous.current);
  const chars = Array.from(text);

  useEffect(() => {
    previous.current = text;
  }, [text]);

  return (
    <span className="morph-label" aria-live="polite">
      {chars.map((char, index) => {
        const kept = prevChars[index] === char;
        return (
          <span
            key={`${index}-${char}`}
            className={animate && !kept ? "morph-in" : "morph-keep"}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}
