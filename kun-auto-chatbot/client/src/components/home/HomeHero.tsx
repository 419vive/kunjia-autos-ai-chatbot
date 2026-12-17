import { useEffect, useMemo, useRef } from "react";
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
 * Signature moment: a real listing photo wipes open, then the headline
 * lines rise. Parallax moves only the photo, and only for a fine pointer.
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
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const photo = photoRef.current;
    if (!photo) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return;
    const onScroll = () => {
      const y = Math.min(window.scrollY, 640) * 0.12;
      photo.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [cover.src]);

  const title = car ? `${car.modelYear ? car.modelYear + "年 " : ""}${car.brand ?? ""} ${car.model ?? ""}`.trim() : "在售車輛";
  const countLine = count > 0 ? `${count} 台在售` : "在售車輛";

  return (
    <section className="hero" aria-labelledby="home-hero-title">
      <div className="hero-copy">
        <h1 id="home-hero-title" className="hero-title font-display">
          <span className="hero-line"><span>{countLine}</span></span>
          <span className="hero-line"><span>大順二路</span></span>
        </h1>
        <p className="hero-sub">
          高雄市三民區。照片與售價跟 8891 同一份庫存。每日 9:30–20:00。
        </p>
        <div className="hero-actions cta-enter">
          <a href="tel:0936812818" className="pressable inline-flex min-h-12 items-center bg-[var(--ink)] px-5 text-base text-[var(--paper)]">
            0936-812-818
          </a>
          <a
            href="https://page.line.me/825oftez"
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-12 items-center bg-[#06C755] px-5 text-base text-white"
          >
            LINE @825oftez
          </a>
          <a href="#stock" className="inline-flex min-h-12 items-center text-base underline underline-offset-4">
            看全部在售
          </a>
        </div>
      </div>
      <div className="hero-photo-frame" aria-hidden={cover.src ? undefined : true}>
        {cover.src ? (
          <img
            ref={photoRef}
            className="hero-photo"
            src={cover.src}
            alt={title}
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
      </div>
    </section>
  );
}
