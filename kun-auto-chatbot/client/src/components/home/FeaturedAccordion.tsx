import { useEffect, useMemo, useRef } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { useHomeReveal } from "./useHomeReveal";

type FeaturedCar = {
  id: number;
  externalId?: string | null;
  brand: string;
  model: string;
  modelYear?: string | null;
  price?: string | number | null;
  priceDisplay?: string | null;
  photoUrls?: string | null;
};

function priceOf(car: FeaturedCar): string {
  const display = (car.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(car.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

function Card({ car, newest }: { car: FeaturedCar; newest: boolean }) {
  const photos = useMemo(
    () => (car.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car.photoUrls],
  );
  const cover = useListingCover(photos, [String(car.id), String(car.externalId ?? "")].filter(Boolean));
  const name = `${car.brand} ${car.model}`.trim();
  const year = car.modelYear ? `${car.modelYear}年` : "年份未提供";
  const price = priceOf(car);

  return (
    <article
      className="featured-card"
      tabIndex={0}
      data-car-id={car.id}
      data-car-name={name}
      data-car-price={price}
      data-new-arrival={newest ? "1" : undefined}
    >
      <div className="featured-card-lift">
        <div className="featured-photo">
          {cover.src ? (
            <img
              src={cover.src}
              alt={`${name} ${year}`}
              loading="lazy"
              decoding="async"
              onLoad={(event) => cover.onLoad(event.currentTarget)}
            />
          ) : null}
          {newest ? <span className="featured-new">新到車</span> : null}
        </div>
        <div className="featured-card-body">
          <p className="font-display text-2xl leading-none">{name}</p>
          <p className="text-sm tabular-nums text-gold">{year} · {price}</p>
          <a href={`/vehicle/${car.id}`}>看這台車</a>
        </div>
      </div>
    </article>
  );
}

/** Newest in-stock cars as a native scroll-snap row. Cover and drag load when the section is near. */
export default function FeaturedAccordion({ cars, totalCount = 0 }: { cars: FeaturedCar[]; totalCount?: number }) {
  const titleRef = useHomeReveal<HTMLHeadingElement>();
  const sectionRef = useRef<HTMLElement>(null);
  const first = cars[0];
  const firstName = first ? `${first.brand} ${first.model}`.trim() : "";
  const firstPrice = first ? priceOf(first) : "";
  const carKey = cars.map((car) => car.id).join(",");

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || cars.length === 0) return;
    let stop = false;
    let dispose: (() => void) | undefined;
    const boot = () => {
      void import("@/featuredStock")
        .then((mod) => {
          if (!stop) dispose = mod.mountFeaturedStock(root);
        })
        .catch(() => {
          root.querySelector(".featured-nav")?.setAttribute("hidden", "");
        });
    };
    if (!("IntersectionObserver" in window)) {
      boot();
      return () => {
        stop = true;
        dispose?.();
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        boot();
      },
      { rootMargin: "240px" },
    );
    observer.observe(root);
    return () => {
      stop = true;
      observer.disconnect();
      dispose?.();
    };
  }, [carKey, cars.length]);

  if (cars.length === 0) return null;

  return (
    <section ref={sectionRef} id="featured" className="featured" aria-labelledby="featured-title">
      <div className="container">
        <h2 ref={titleRef} id="featured-title" className="mask-heading font-display text-4xl sm:text-5xl">
          <span>先看這幾台</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          8891 實拍，<span className="accent-pop-label">庫存裡最新的 {cars.length} 台</span>
        </p>
        <div className="featured-carousel">
          <div
            className="featured-track"
            data-featured-track
            tabIndex={0}
            aria-label="最新庫存，左右滑看更多"
          >
            {cars.map((car, index) => (
              <Card key={car.id} car={car} newest={index === 0} />
            ))}
          </div>
          <p className="featured-live" aria-live="polite" data-featured-live>
            {firstName} · {firstPrice}
          </p>
          <p className="featured-hint" data-featured-hint>
            左右滑看更多
          </p>
          <div className="featured-nav">
            <button type="button" data-featured-prev aria-label="上一台">
              上一台
            </button>
            <button type="button" data-featured-next aria-label="下一台">
              下一台
            </button>
          </div>
        </div>
        {totalCount > 0 ? (
          <p className="featured-all">
            <a href="#stock">看全部 {totalCount} 台在售車</a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
