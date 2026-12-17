/**
 * 展車跑道 — cars from the same vehicle.list query as the homepage grid.
 * The stage is a light gray floor with a soft shadow. A wide title card
 * steps aside when a later listing photo exists. A transparent PNG
 * (RUNWAY_CUTOUTS) is shown as-is.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { useRunwayFloatClearance } from "./useRunwayFloatClearance";
import { Car, ChevronLeft, ChevronRight } from "lucide-react";
import {
  SHOP_LINE_PAGE,
  lineInquiryUrl,
  resolveRunwayCars,
  type RunwaySourceVehicle,
} from "../../../shared/carRunway";

type Props = {
  vehicles: readonly RunwaySourceVehicle[] | undefined;
  isLoading: boolean;
  isError: boolean;
};

function useMediaMatch(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const apply = () => setMatches(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [query]);
  return matches;
}

function LineMark() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

function StagePhoto({ src, alt, className, fallbackSrc, onLoad }: { src: string; alt: string; className: string; fallbackSrc: string; onLoad?: (img: HTMLImageElement) => void }) {
  const [current, setCurrent] = useState(src);
  useEffect(() => setCurrent(src), [src]);

  if (!current) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
        <Car className="h-16 w-16" />
        <span className="text-base">照片載入不到</span>
      </div>
    );
  }

  return (
    <img
      src={current}
      alt={alt}
      draggable={false}
      decoding="async"
      loading="lazy"
      onLoad={(event) => onLoad?.(event.currentTarget)}
      onError={() => setCurrent(fallbackSrc && fallbackSrc !== current ? fallbackSrc : "")}
      className={className}
    />
  );
}

export default function CarRunway({ vehicles, isLoading, isError }: Props) {
  const reduced = useMediaMatch("(prefers-reduced-motion: reduce)");
  const xrayOk = useMediaMatch("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const lensFrame = useRef(0);
  const cars = useMemo(() => (isLoading ? [] : resolveRunwayCars(vehicles)), [isLoading, vehicles]);
  const [index, setIndex] = useState(0);
  const coverCar = cars[Math.min(index, Math.max(cars.length - 1, 0))];
  const cover = useListingCover(
    coverCar && !coverCar.cutout ? coverCar.photos : [],
    coverCar ? [coverCar.id, coverCar.externalId ?? ""].filter(Boolean) : [],
  );
  const [motion, setMotion] = useState<{ from: number; dir: 1 | -1 } | null>(null);
  const indexRef = useRef(0);
  const carsRef = useRef(cars);
  const reducedRef = useRef(reduced);
  const pauseUntil = useRef(0);
  const lockUntil = useRef(0);
  const pointerInside = useRef(false);
  const focusInside = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLElement | null>(null);
  const [near, setNear] = useState(false);
  carsRef.current = cars;
  reducedRef.current = reduced;

  const syncPause = () => {
    pauseUntil.current = pointerInside.current || focusInside.current
      ? Number.POSITIVE_INFINITY
      : Date.now() + 10000;
  };

  const carKey = cars.map((car) => car.id).join("|");
  useEffect(() => {
    indexRef.current = 0;
    setIndex(0);
    setMotion(null);
    setLens(null);
  }, [carKey]);

  const goTo = useCallback((next: number, dir: 1 | -1) => {
    const count = carsRef.current.length;
    if (count < 2) return;
    const now = Date.now();
    if (now < lockUntil.current) return;
    const current = indexRef.current;
    const wrapped = (next + count) % count;
    if (wrapped === current) return;
    lockUntil.current = now + 800;
    if (pauseUntil.current !== Number.POSITIVE_INFINITY) pauseUntil.current = now + 10000;
    if (!reducedRef.current) setMotion({ from: current, dir });
    indexRef.current = wrapped;
    setIndex(wrapped);
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const count = carsRef.current.length;
    if (count < 2) return;
    goTo(indexRef.current + dir, dir);
  }, [goTo]);

  useEffect(() => {
    if (!motion) return;
    const timer = window.setTimeout(() => setMotion(null), 720);
    return () => window.clearTimeout(timer);
  }, [motion]);

  useEffect(() => {
    if (reduced || cars.length < 2) return;
    let timer = 0;
    let stopped = false;
    const arm = () => {
      window.clearTimeout(timer);
      const held = pointerInside.current || focusInside.current || document.hidden || Date.now() < pauseUntil.current;
      const wait = held ? Math.max(500, pauseUntil.current - Date.now() || 500) : 6400;
      timer = window.setTimeout(() => {
        if (stopped) return;
        if (pointerInside.current || focusInside.current || document.hidden || Date.now() < pauseUntil.current || Date.now() < lockUntil.current) {
          arm();
          return;
        }
        const count = carsRef.current.length;
        if (count < 2) return;
        const current = indexRef.current;
        lockUntil.current = Date.now() + 800;
        if (!reducedRef.current) setMotion({ from: current, dir: 1 });
        indexRef.current = (current + 1) % count;
        setIndex(indexRef.current);
        arm();
      }, Number.isFinite(wait) ? wait : 6400);
    };
    arm();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [reduced, cars.length, carKey]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: "240px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [carKey, isLoading]);

  useEffect(() => {
    if (!near || cars.length === 0) return;
    const next = cars[(index + 1) % cars.length];
    if (next?.photo) {
      const preload = new Image();
      preload.src = next.photo;
    }
    const detail = xrayOk && !reduced ? cars[index]?.detailPhoto : "";
    if (detail) {
      const preloadDetail = new Image();
      preloadDetail.src = detail;
    }
  }, [cars, index, near, reduced, xrayOk]);

  useEffect(() => () => cancelAnimationFrame(lensFrame.current), []);
  useRunwayFloatClearance(rootRef, carKey, isLoading);

  if (isLoading) {
    return (
      <section id="car-runway" aria-label="展車跑道" className="border-b bg-background text-foreground">
        <div className="container py-8 md:py-12">
          <div className="h-8 w-40 rounded-lg bg-muted" />
          <div className="mt-4 h-72 rounded-lg bg-muted sm:h-96" />
        </div>
      </section>
    );
  }

  if (cars.length === 0) {
    return (
      <section id="car-runway" aria-label="展車跑道" className="border-b bg-background text-foreground">
        <div className="container py-10 md:py-14">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">展車跑道</h2>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {isError
              ? "在售車輛暫時讀不到。請稍後再看，或直接 LINE 問我們。"
              : "目前沒有在售車輛。庫存同步進來後，會自動排上這座舞台。"}
          </p>
          <a
            href={SHOP_LINE_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#06C755] px-5 text-lg font-medium text-white hover:bg-[#05b04c]"
          >
            <LineMark />
            LINE 官方帳號
          </a>
        </div>
      </section>
    );
  }

  const activeIndex = Math.min(index, cars.length - 1);
  if (index !== activeIndex) {
    indexRef.current = activeIndex;
    setIndex(activeIndex);
  }
  const car = cars[activeIndex];
  const leaving = motion && cars[motion.from] ? cars[motion.from] : null;
  const lineHref = lineInquiryUrl(car);

  const motionClass = (phase: "in" | "out") => {
    if (!motion) return "";
    if (phase === "in") return motion.dir > 0 ? "runway-enter-right" : "runway-enter-left";
    return motion.dir > 0 ? "runway-exit-left" : "runway-exit-right";
  };
  const stageSrc = car.cutout ? car.photo : (cover.src || car.photo);
  const lensSrc = (car.detailPhoto && car.detailPhoto !== stageSrc)
    ? car.detailPhoto
    : (car.photos.slice(Math.max(car.photos.indexOf(stageSrc), 0) + 1).find((url) => url && url !== stageSrc) ?? "");
  const frameClass = "h-full w-full object-cover object-center";

  return (
    <section
      id="car-runway"
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="展車跑道"
      className="scroll-mt-24 border-b bg-background pb-24 text-foreground lg:pb-16"
      onPointerEnter={() => { pointerInside.current = true; syncPause(); }}
      onPointerLeave={() => { pointerInside.current = false; syncPause(); }}
      onPointerDown={() => { pointerInside.current = true; syncPause(); }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch") {
          pointerInside.current = false;
          syncPause();
        }
      }}
      onPointerCancel={() => { pointerInside.current = false; syncPause(); }}
      onFocusCapture={() => { focusInside.current = true; syncPause(); }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          focusInside.current = false;
          syncPause();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="container py-8 md:py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">展車跑道</h2>
            <p className="mt-2 text-base text-muted-foreground sm:text-lg">一台一台看，規格在旁邊</p>
          </div>
          <p className="shrink-0 text-lg font-medium tabular-nums text-muted-foreground">
            {activeIndex + 1} / {cars.length}
          </p>
        </div>

        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(17rem,0.7fr)] md:gap-12">
          <div
            className="relative overflow-hidden rounded-[10px] bg-secondary"
            onTouchStart={(event) => {
              const touch = event.changedTouches[0];
              swipe.current = { x: touch.clientX, y: touch.clientY };
            }}
            onTouchEnd={(event) => {
              const start = swipe.current;
              swipe.current = null;
              if (!start) return;
              const touch = event.changedTouches[0];
              const dx = touch.clientX - start.x;
              const dy = touch.clientY - start.y;
              if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
              step(dx < 0 ? 1 : -1);
            }}
          >
            <div className="runway-stage relative h-72 sm:h-96 md:h-[32rem]">
              <div className="runway-floor pointer-events-none" />
              {leaving && (
                <div className={`pointer-events-none absolute inset-0 ${motionClass("out")}`}>
                  <StagePhoto src={leaving.photo} alt="" fallbackSrc="" className={frameClass} />
                </div>
              )}
              <div
                key={car.id}
                className="runway-camera absolute inset-0"
                onMouseMove={(event) => {
                  if (!xrayOk || reduced || !lensSrc) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  const x = event.clientX - rect.left;
                  const y = event.clientY - rect.top;
                  cancelAnimationFrame(lensFrame.current);
                  lensFrame.current = requestAnimationFrame(() => setLens({ x, y }));
                }}
                onMouseLeave={() => setLens(null)}
              >
                <div className={`pointer-events-none absolute inset-0 ${motionClass("in")}`}>
                  <StagePhoto
                    src={stageSrc}
                    alt={`${car.name} ${car.year}`}
                    fallbackSrc={car.cutout ? car.detailPhoto : ""}
                    onLoad={car.cutout ? undefined : cover.onLoad}
                    className={`${frameClass}${car.cutout || cover.settled ? "" : " opacity-0"}`}
                  />
                </div>
                {xrayOk && !reduced && lens && lensSrc && (
                  <>
                    <img
                      src={lensSrc}
                      alt=""
                      loading="lazy"
                      className="pointer-events-none absolute inset-0 z-20 h-full w-full object-cover object-center"
                      style={{ clipPath: `circle(4.75rem at ${lens.x}px ${lens.y}px)` }}
                    />
                    <div
                      className="pointer-events-none absolute z-20 h-[9.5rem] w-[9.5rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/80 shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
                      style={{ left: lens.x, top: lens.y }}
                    />
                  </>
                )}
              </div>
            </div>
            {cars.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm hover:bg-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
                  aria-label="上一台"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm hover:bg-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
                  aria-label="下一台"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          <div data-runway-specs className="flex flex-col justify-center py-2 md:py-6">
            <p aria-live="polite" className="text-3xl font-semibold leading-tight sm:text-4xl">
              {car.name}
            </p>
            <dl className="mt-6 space-y-3 text-lg">
              <div className="flex items-baseline justify-between gap-6">
                <dt className="text-muted-foreground">年份</dt>
                <dd className="font-medium tabular-nums">{car.year}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6">
                <dt className="text-muted-foreground">里程</dt>
                <dd className="font-medium tabular-nums">{car.mileage}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-t border-border pt-4">
                <dt className="text-muted-foreground">售價</dt>
                <dd className="text-4xl font-bold tabular-nums leading-none">{car.price}</dd>
              </div>
            </dl>
            {car.points.length > 0 && (
              <ul className="order-3 mt-4 space-y-1.5 text-base leading-relaxed sm:text-lg md:order-none">
                {car.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span aria-hidden="true" className="text-muted-foreground">·</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
            <a
              href={lineHref}
              target="_blank"
              rel="noopener noreferrer"
              className="order-1 mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#06C755] px-4 text-lg font-medium text-white hover:bg-[#05b04c] active:bg-[#049a43] md:order-none md:mt-5"
            >
              <LineMark />
              LINE 詢問這台車
            </a>
            <a
              href={car.href}
              className="order-2 mt-3 inline-flex min-h-11 items-center justify-center text-base font-medium text-foreground underline-offset-4 hover:underline md:order-none"
            >
              看這台車的詳情
            </a>
          </div>
        </div>

        {cars.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="選擇車輛">
            {cars.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={itemIndex === activeIndex}
                aria-label={`${item.name}，第 ${itemIndex + 1} 台`}
                className="flex h-11 items-center px-1"
                onClick={() => {
                  if (itemIndex === activeIndex) return;
                  goTo(itemIndex, itemIndex > activeIndex ? 1 : -1);
                }}
              >
                <span className={`block h-2.5 rounded-full ${itemIndex === activeIndex ? "w-8 bg-foreground" : "w-2.5 bg-foreground/25"}`} />
              </button>
            ))}
          </div>
        )}
        <p className="mt-6 text-center text-sm text-muted-foreground">左右滑動或按箭頭換下一台</p>
        {xrayOk && !reduced && lensSrc && (
          <p className="mt-1 text-center text-sm text-muted-foreground">把滑鼠移到車上，圓窗會顯示這台車的另一張實拍</p>
        )}
      </div>
    </section>
  );
}
