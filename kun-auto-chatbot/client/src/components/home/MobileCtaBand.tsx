import { useEffect } from "react";
import { SHOP_NAP } from "@shared/shopConfig";
import { STATEMENT_LINE, STATEMENT_WORDS } from "@/lib/cineChapters";

const STREET = SHOP_NAP.addressPlain
  .replace(`${SHOP_NAP.city}市`, "")
  .replace(SHOP_NAP.district, "")
  .replace(/\d+號$/, "")
  .trim();

const LINES = [
  STATEMENT_LINE,
  `${SHOP_NAP.hoursPublic}，${SHOP_NAP.city}${SHOP_NAP.district}${STREET}。`,
  "先在網路上看實車照，再來店裡。",
] as const;

/** Safe homepage CTA lines plus the live unsold count. Motion loads after paint. */
export default function MobileCtaBand({ count }: { count: number }) {
  useEffect(() => {
    let stop = false;
    let dispose: (() => void) | undefined;
    void import("@/mobileFx")
      .then((mod) => {
        if (!stop) dispose = mod.mountMobileFx();
      })
      .catch(() => {});
    return () => {
      stop = true;
      dispose?.();
    };
  }, [count]);

  return (
    <section className="fx-cta cine-statement" aria-labelledby="fx-cta-title">
      <div className="cine-statement-pin">
        <div className="container">
          <h2 id="fx-cta-title" className="sr-only">看車方式</h2>
          <p className="cine-statement-line font-display">
            {STATEMENT_WORDS.map((word) => (
              <span key={word} className="cine-word">
                {word}
              </span>
            ))}
          </p>
          {LINES.slice(1).map((line) => (
            <p key={line} className="fx-line font-display">
              <span>{line}</span>
            </p>
          ))}
          {count > 0 ? (
            <a className="fx-count" href="#stock" aria-label={`現在有 ${count} 台在售，跳到在售車輛`}>
              現在有{" "}
              <span className="fx-count-n tabular-nums" data-count={count} aria-hidden="true">
                {count}
              </span>{" "}
              台在售
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
