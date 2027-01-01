import { useEffect, useMemo, useRef } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { homeLineInquiryUrl, homePriceOf } from "@/lib/homeLineInquiry";
import { useHomeReveal } from "./useHomeReveal";

type FeaturedCar = {
  id: number;
  externalId?: string | null;
  brand: string;
  model: string;
  modelYear?: string | null;
  price?: string | number | null;
  priceDisplay?: string | null;
  mileage?: string | null;
  photoUrls?: string | null;
  status?: string | null;
};

function priceOf(car: FeaturedCar): string {
  return homePriceOf(car);
}

function mileageOf(car: FeaturedCar): string {
  const raw = (car.mileage ?? "").trim();
  return raw || "里程未提供";
}

function statusLabel(car: FeaturedCar, newest: boolean): string | null {
  const status = car.status ?? "available";
  if (status === "sold") return "已售出";
  if (status === "reserved") return "已預訂";
  if (newest) return "新到車";
  return null;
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

function SplitSlide({ car, newest, active }: { car: FeaturedCar; newest: boolean; active: boolean }) {
  const name = `${car.brand} ${car.model}`.trim();
  const year = car.modelYear ? `${car.modelYear}年` : "年份未提供";
  const price = priceOf(car);
  const label = statusLabel(car, newest);
  return (
    <div className={`featured-split-slide${active ? " is-on" : ""}`} data-split-slide>
      <div className="featured-split-name-mask">
        <p className="featured-split-name font-display">{name}</p>
      </div>
      {label ? <p className="featured-split-label">{label}</p> : null}
      <p className="featured-split-facts tabular-nums">
        {year} · {price} · {mileageOf(car)}
      </p>
      <div className="featured-split-actions">
        <a href={homeLineInquiryUrl(car)} target="_blank" rel="noopener noreferrer" className="btn-line">
          LINE 詢問這台車
        </a>
        <a href={`/vehicle/${car.id}`} className="featured-split-detail">
          看這台車
        </a>
      </div>
    </div>
  );
}

function SplitPhoto({ car, newest }: { car: FeaturedCar; newest: boolean }) {
  const photos = useMemo(
    () => (car.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car.photoUrls],
  );
  const cover = useListingCover(photos, [String(car.id), String(car.externalId ?? "")].filter(Boolean));
  const name = `${car.brand} ${car.model}`.trim();
  return (
    <div className="featured-split-photo" data-split-photo>
      {cover.src ? (
        <img
          src={cover.src}
          alt={`${name} 實車照`}
          loading={newest ? "eager" : "lazy"}
          decoding="async"
          onLoad={(event) => cover.onLoad(event.currentTarget)}
        />
      ) : null}
    </div>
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
    <section
      ref={sectionRef}
      id="featured"
      className="featured"
      aria-labelledby="featured-title"
      data-featured-split
      style={{ ["--featured-n" as string]: String(cars.length) }}
    >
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
        <div className="featured-split">
          <div className="featured-split-pin">
            <div className="featured-split-copy">
              <p className="featured-split-kicker">先看這幾台</p>
              {cars.map((car, index) => (
                <SplitSlide key={car.id} car={car} newest={index === 0} active={index === 0} />
              ))}
              <div className="featured-split-nav">
                <button type="button" data-split-prev>
                  上一台
                </button>
                <button type="button" data-split-next>
                  下一台
                </button>
              </div>
            </div>
            <div className="featured-split-stage">
              {cars.map((car, index) => (
                <SplitPhoto key={car.id} car={car} newest={index === 0} />
              ))}
            </div>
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
