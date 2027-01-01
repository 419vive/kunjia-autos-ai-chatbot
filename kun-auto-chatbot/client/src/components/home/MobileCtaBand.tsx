import { useEffect } from "react";

const LINES = [
  "想看哪台，LINE 問就好。",
  "每天 09:30–20:00，高雄三民區大順二路。",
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
    <section className="fx-cta" aria-labelledby="fx-cta-title">
      <div className="container">
        <h2 id="fx-cta-title" className="sr-only">看車方式</h2>
        {LINES.map((line) => (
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
    </section>
  );
}
