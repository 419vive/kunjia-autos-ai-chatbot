import { lazy, Suspense, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { ChevronDown } from "lucide-react";
const HOURS_PILL_FALLBACK = "每天 09:30–20:00";
const HOURS_PILL_CLOSED = "現在休息 · 明天 09:30 開";

const HoursPill = lazy(() => import("./HoursPill"));

function HoursFallback() {
  return (
    <p className="hours-pill is-fallback">
      <span className="hours-pill-dot" aria-hidden="true" />
      <span className="hours-pill-copy">
        <span className="hours-pill-sizer" aria-hidden="true">{HOURS_PILL_CLOSED}</span>
        <span>{HOURS_PILL_FALLBACK}</span>
      </span>
    </p>
  );
}

function DeferredHoursPill() {
  const [desk, setDesk] = useState(false);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const sync = () => setDesk(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!desk) return;
    const start = () => setLive(true);
    window.addEventListener("pointerdown", start, { once: true, passive: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, [desk]);
  if (!desk) return null;
  if (!live) return <HoursFallback />;
  return (
    <Suspense fallback={<HoursFallback />}>
      <HoursPill />
    </Suspense>
  );
}

type FeaturedCar = {
  id: number;
  externalId?: string | null;
  brand: string;
  model: string;
  modelYear?: string | null;
  price?: string | number | null;
  priceDisplay?: string | null;
  mileage?: string | null;
  color?: string | null;
  displacement?: string | null;
  engineDisplacement?: string | null;
  photoUrls?: string | null;
};

function priceOf(car: FeaturedCar): string {
  const display = (car.priceDisplay ?? "").trim();
  if (display) return display.replace(/萬+$/, "").trim();
  const amount = Number(car.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}`;
}

function formatMileage(raw?: string | number | null): string {
  if (raw == null) return "未提供";
  const str = String(raw).trim();
  if (!str) return "未提供";
  const cleaned = str.replace(/,/g, "");
  const num = Number(cleaned);
  if (Number.isFinite(num) && num >= 0) {
    return `${num.toLocaleString()} 公里`;
  }
  return str;
}

const STEPS = [
  { id: "entrance", label: "店門口" },
  { id: "inside", label: "走進店內" },
  { id: "vehicle", label: "近看車輛" },
] as const;

type Step = (typeof STEPS)[number]["id"];

function getScrollRoot(from: HTMLElement): Window | HTMLElement {
  let node: HTMLElement | null = from.parentElement;
  while (node) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

interface WalkInShowroomProps {
  car?: FeaturedCar | null;
  count: number;
  onSkipToInventory?: () => void;
}

export default function WalkInShowroom({ car, count, onSkipToInventory }: WalkInShowroomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState<Step>("entrance");
  const [reduceMotion, setReduceMotion] = useState(false);
  const programmaticScrollRef = useRef(false);

  const photos = useMemo(
    () => (car?.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car?.photoUrls],
  );
  const cover = useListingCover(
    photos,
    [String(car?.id ?? ""), String(car?.externalId ?? "")].filter(Boolean),
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const stage = containerRef.current?.querySelector<HTMLElement>(".stage");
    const card = containerRef.current?.querySelector<HTMLElement>(".final");
    if (!stage || !card) return;

    const applyCardHeight = () => {
      stage.style.setProperty("--final-h", `${Math.ceil(card.getBoundingClientRect().height)}px`);
    };

    applyCardHeight();
    const observer = new ResizeObserver(applyCardHeight);
    observer.observe(card);
    return () => observer.disconnect();
  }, [car]);

  useEffect(() => {
    if (reduceMotion) {
      setCurrentStep("vehicle");
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const scrollRoot = getScrollRoot(container);

    const onScroll = () => {
      if (programmaticScrollRef.current) return;

      const rect = container.getBoundingClientRect();
      const viewportHeight = scrollRoot instanceof HTMLElement ? scrollRoot.clientHeight : window.innerHeight;
      const scrolled = scrollRoot instanceof HTMLElement
        ? scrollRoot.getBoundingClientRect().top - rect.top
        : -rect.top;
      const totalScroll = container.offsetHeight - viewportHeight;

      if (totalScroll <= 0) {
        setCurrentStep("vehicle");
        return;
      }

      const progress = Math.max(0, Math.min(1, scrolled / totalScroll));

      if (progress < 0.33) {
        setCurrentStep("entrance");
      } else if (progress < 0.66) {
        setCurrentStep("inside");
      } else {
        setCurrentStep("vehicle");
      }
    };

    scrollRoot.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => scrollRoot.removeEventListener("scroll", onScroll);
  }, [reduceMotion]);

  const goToStep = useCallback((step: Step, stepIndex: number) => {
    setCurrentStep(step);

    const container = containerRef.current;
    if (!container || reduceMotion) return;

    const progressMap = [0, 0.5, 0.95];
    const targetProgress = progressMap[stepIndex] ?? 0;
    const scrollRoot = getScrollRoot(container);
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

    programmaticScrollRef.current = true;

    if (scrollRoot instanceof HTMLElement) {
      const viewportHeight = scrollRoot.clientHeight;
      const totalScroll = container.offsetHeight - viewportHeight;
      const containerTop =
        container.getBoundingClientRect().top - scrollRoot.getBoundingClientRect().top + scrollRoot.scrollTop;
      const targetY = containerTop + totalScroll * targetProgress;
      scrollRoot.scrollTo({ top: Math.max(0, targetY), behavior });
    } else {
      const viewportHeight = window.innerHeight;
      const totalScroll = container.offsetHeight - viewportHeight;
      const containerTop = container.getBoundingClientRect().top + window.scrollY;
      const targetY = containerTop + totalScroll * targetProgress;
      window.scrollTo({ top: targetY, behavior });
    }

    setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 700);
  }, [reduceMotion]);

  const handleSkip = useCallback(() => {
    onSkipToInventory?.();
    const stockSection = document.getElementById("stock");
    if (stockSection) {
      stockSection.scrollIntoView({ behavior: "smooth" });
    }
  }, [onSkipToInventory]);

  const name = car ? `${car.brand} ${car.model}`.trim() : "";
  const year = car?.modelYear ? `${car.modelYear}年` : "";
  const price = car ? priceOf(car) : "";
  const mileage = formatMileage(car?.mileage);
  const displacement = car?.displacement || car?.engineDisplacement || "未提供";
  const color = car?.color || "未提供";

  const lineMsg = car
    ? encodeURIComponent(`我想了解這台 ${car.brand} ${car.model} ${car.modelYear}年款 ${price}萬`)
    : "";

  return (
    <section
      ref={containerRef}
      className={`walk ${reduceMotion ? "reduce-motion" : ""}`}
      aria-label="崑家汽車展示間體驗"
      data-step={currentStep}
    >
      <div className="stage">
        {/* Interior showroom background */}
        <div className="interior" aria-hidden="true">
          <svg className="svg-desktop" viewBox="0 0 1440 810" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f0ece4" />
                <stop offset="100%" stopColor="#e8e4dc" />
              </linearGradient>
              <linearGradient id="flr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ebe7df" />
                <stop offset="100%" stopColor="#e4dfd6" />
              </linearGradient>
              <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f8f5ef" />
                <stop offset="100%" stopColor="#f0ece4" />
              </linearGradient>
              <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c4bfb4" />
                <stop offset="50%" stopColor="#d8d3c8" />
                <stop offset="100%" stopColor="#c4bfb4" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="1440" height="120" fill="url(#ceil)" />
            <rect x="0" y="120" width="180" height="540" fill="url(#wall)" />
            <rect x="1260" y="120" width="180" height="540" fill="url(#wall)" />
            <rect x="0" y="660" width="1440" height="150" fill="url(#flr)" />
            <line x1="0" y1="120" x2="1440" y2="120" stroke="#d5ccb9" strokeWidth="2" />
            <line x1="0" y1="660" x2="1440" y2="660" stroke="#d5ccb9" strokeWidth="2" />
            <line x1="180" y1="120" x2="180" y2="660" stroke="#d5ccb9" strokeWidth="2" />
            <line x1="1260" y1="120" x2="1260" y2="660" stroke="#d5ccb9" strokeWidth="2" />
            <rect x="280" y="120" width="60" height="540" fill="url(#pillar)" />
            <rect x="1100" y="120" width="60" height="540" fill="url(#pillar)" />
            <rect x="680" y="0" width="80" height="120" fill="#e4dfd6" />
            <rect x="680" y="660" width="80" height="150" fill="#d8d3c8" />
          </svg>
          <svg className="svg-mobile" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ceil-m" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f0ece4" />
                <stop offset="100%" stopColor="#e8e4dc" />
              </linearGradient>
              <linearGradient id="flr-m" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ebe7df" />
                <stop offset="100%" stopColor="#e4dfd6" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="390" height="80" fill="url(#ceil-m)" />
            <rect x="0" y="80" width="30" height="600" fill="#f0ece4" />
            <rect x="360" y="80" width="30" height="600" fill="#f0ece4" />
            <rect x="0" y="680" width="390" height="164" fill="url(#flr-m)" />
            <line x1="0" y1="80" x2="390" y2="80" stroke="#d5ccb9" strokeWidth="1" />
            <line x1="0" y1="680" x2="390" y2="680" stroke="#d5ccb9" strokeWidth="1" />
          </svg>
        </div>

        {/* Storefront facade (steps 1 & 2) */}
        <div className="facade" aria-hidden="true">
          <div className="wall wall-top" />
          <div className="wall wall-bottom" />
          <div className="wall wall-left" />
          <div className="wall wall-right" />
          <div className="doorway">
            <div className="door door-l">
              <span className="handle" />
            </div>
            <div className="door door-r">
              <span className="handle" />
            </div>
          </div>
          <div className="shopboard">
            <strong>崑家汽車</strong>
            <span>1986 年創立</span>
          </div>
          <div className="facade-side" />
        </div>

        {/* Car display */}
        <div className="car-place car-main">
          {cover.src && (
            <img
              src={cover.src}
              alt={`${year} ${name}`}
              loading="eager"
              fetchPriority="high"
            />
          )}
          <div className="car-shadow" />
        </div>

        {/* Hero content (step 1) */}
        <div className="intro">
          <p className="location">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            高雄市三民區大順二路 269 號
          </p>
          <DeferredHoursPill />
          <h2 className="font-display">
            高雄二手車／中古車<br />
            來大順二路看<span className="accent-pop-keyword">實車</span>
          </h2>
          <p className="lead">
            1986 年創立，在地經營超過 40 年。<br />
            全車第三方認證，實車實價不二價。
          </p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => goToStep("inside", 1)}>
              走進展示間 →
            </button>
            <a href="#stock" className="btn secondary" onClick={(e) => { e.preventDefault(); handleSkip(); }}>
              看全部 {count} 台在售車
            </a>
          </div>
          <p className="intro-note">每日 09:30-20:00　肯德基斜對面</p>
        </div>

        {/* Vehicle specs card (steps 2 & 3) */}
        {car && (
          <article className="final">
            <p className="brandline">{year && `${year} · `}{car.brand}</p>
            <h2 className="font-display">{car.model}</h2>
            <p className="price text-gold tabular-nums">
              {price}{price !== "售價未提供" && <small>萬</small>}
            </p>
            <dl className="specs">
              <div>
                <dt>年式</dt>
                <dd>{year || "未提供"}</dd>
              </div>
              <div>
                <dt>里程</dt>
                <dd className="tabular-nums">{mileage}</dd>
              </div>
              <div>
                <dt>外觀顏色</dt>
                <dd>{color}</dd>
              </div>
              <div>
                <dt>排氣量</dt>
                <dd>{displacement}</dd>
              </div>
            </dl>
            <div className="actions">
              <a
                href={`https://page.line.me/825oftez?openQrCodeReader=false&msg=${lineMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn primary"
              >
                <svg className="icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                </svg>
                LINE 詢問這台
              </a>
              <a href="#stock" className="btn secondary">
                看全部在售車輛 →
              </a>
            </div>
          </article>
        )}

        {/* Bottom navigation bar */}
        <nav className="walkbar" aria-label="展示間進度">
          <div className="stops" role="tablist">
            {STEPS.map((step, index) => (
              <button
                key={step.id}
                role="tab"
                aria-selected={currentStep === step.id}
                aria-current={currentStep === step.id ? "step" : undefined}
                className="stop"
                onClick={() => goToStep(step.id, index)}
              >
                <span className="num">{index + 1}</span>
                {step.label}
              </button>
            ))}
          </div>
          <span className="walk-note">展示間為設計示意，車輛取自崑家實際庫存</span>
          <button type="button" onClick={handleSkip} className="walk-skip">
            直接看車 <ChevronDown className="icon" />
          </button>
        </nav>
      </div>
    </section>
  );
}
