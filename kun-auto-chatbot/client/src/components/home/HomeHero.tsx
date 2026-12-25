import { useEffect, useMemo, useRef } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { getHomeScroller, homeScrollTop } from "./homeScroller";

type HeroCar = {
  id?: number | string;
  externalId?: string | null;
  brand?: string;
  model?: string;
  modelYear?: string | null;
  photoUrls?: string | null;
};

/**
 * Full-bleed real listing photo with a serif headline.
 * Motion is a settle on load and a short parallax on scroll.
 */
export default function HomeHero({ car, count }: { car?: HeroCar | null; count: number }) {
  const photos = useMemo(
    () => (car?.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car?.photoUrls],
  );
  const cover = useListingCover(
    photos,
    [String(car?.id ?? ""), String(car?.externalId ?? "")].filter(Boolean),
  );
  const shiftRef = useRef<HTMLDivElement>(null);

  const title = car ? `${car.modelYear ? car.modelYear + "年 " : ""}${car.brand ?? ""} ${car.model ?? ""}`.trim() : "在售車輛";
  const countLine = count > 0 ? `${count} 台在售` : "在售車輛";

  useEffect(() => {
    const shift = shiftRef.current;
    if (!shift) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      shift.style.transform = "none";
      return;
    }
    const target = getHomeScroller();
    let frame = 0;
    const paint = () => {
      frame = 0;
      const y = Math.min(homeScrollTop(target), 520);
      shift.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(paint);
    };
    paint();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [cover.src]);

  return (
    <section className="hero" aria-labelledby="home-hero-title">
      <div className="hero-photo-frame">
        <div ref={shiftRef} className="hero-photo-shift">
          {cover.src ? (
            <img
              className="hero-photo"
              src={cover.src}
              alt={title}
              fetchPriority="high"
              decoding="async"
            />
          ) : null}
        </div>
        <div className="hero-scrim" aria-hidden="true" />
      </div>
      <div className="hero-copy">
        <p className="hero-kicker">高雄 · 三民區 · 大順二路</p>
        <h1 id="home-hero-title" className="hero-title font-display">
          <span className="hero-line"><span>{countLine}</span></span>
          <span className="hero-line"><span>實車在店</span></span>
        </h1>
        <p className="hero-sub">
          照片與售價跟 8891 同一份庫存。每日 09:30–20:00。
        </p>
        <div className="hero-actions cta-enter">
          <a href="tel:0936812818" className="btn-detail tabular-nums">
            0936-812-818
          </a>
          <a
            href="https://page.line.me/825oftez"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line"
          >
            LINE @825oftez
          </a>
          <a href="#stock" className="btn-ghost">
            看全部在售
          </a>
        </div>
      </div>
      <a href="#featured" className="hero-scroll-cue">
        <span className="hero-scroll-line" aria-hidden="true" />
        往下看
      </a>
    </section>
  );
}
