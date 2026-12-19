import { useEffect, useMemo, useState } from "react";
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

function Panel({ car, open, onOpen }: { car: FeaturedCar; open: boolean; onOpen: () => void }) {
  const photos = useMemo(
    () => (car.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car.photoUrls],
  );
  const cover = useListingCover(photos, [String(car.id), String(car.externalId ?? "")].filter(Boolean));
  const name = `${car.brand} ${car.model}`.trim();
  const year = car.modelYear ? `${car.modelYear}年` : "年份未提供";
  const price = priceOf(car);

  return (
    <article className={`accordion-panel${open ? " is-open" : ""}`}>
      {cover.src ? (
        <img src={cover.src} alt="" loading="lazy" decoding="async" />
      ) : null}
      <button
        type="button"
        className="accordion-hit"
        aria-expanded={open}
        aria-label={`${name} ${year} ${price}`}
        onClick={onOpen}
      />
      <div className="accordion-caption">
        <p className="font-display text-2xl leading-none">{name}</p>
        <p className="text-sm tabular-nums text-gold">{year} · {price}</p>
        <a href={`/vehicle/${car.id}`}>看這台車</a>
      </div>
    </article>
  );
}

/** Desktop: one row, the active panel grows. Mobile: the same markup snaps sideways. */
export default function FeaturedAccordion({ cars }: { cars: FeaturedCar[] }) {
  const [openId, setOpenId] = useState<number | null>(cars[0]?.id ?? null);
  const titleRef = useHomeReveal<HTMLHeadingElement>();

  useEffect(() => {
    if (openId == null && cars[0]) setOpenId(cars[0].id);
  }, [cars, openId]);

  if (cars.length === 0) return null;

  return (
    <section id="featured" className="featured" aria-labelledby="featured-title">
      <div className="container">
        <p className="section-kicker">FEATURED</p>
        <h2 ref={titleRef} id="featured-title" className="mask-heading font-display text-4xl sm:text-5xl">
          <span>先看這幾台</span>
        </h2>
        <p className="mt-3 text-muted-foreground">8891 實拍，庫存裡最新的 {cars.length} 台</p>
        <hr className="section-rule" />
        <div className="accordion">
          {cars.map((car) => (
            <Panel
              key={car.id}
              car={car}
              open={openId === car.id}
              onOpen={() => setOpenId(car.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
