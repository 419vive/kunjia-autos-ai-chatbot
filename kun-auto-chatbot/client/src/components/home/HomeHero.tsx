import { useMemo } from "react";
import { useListingCover } from "@/lib/useListingCover";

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
 * Below-the-fold motion is limited to the headline reveal.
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

  const title = car ? `${car.modelYear ? car.modelYear + "年 " : ""}${car.brand ?? ""} ${car.model ?? ""}`.trim() : "在售車輛";
  const countLine = count > 0 ? `${count} 台在售` : "在售車輛";

  return (
    <section className="hero" aria-labelledby="home-hero-title">
      <div className="hero-photo-frame">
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
    </section>
  );
}
