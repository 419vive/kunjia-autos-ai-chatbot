import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useListingCover } from "@/lib/useListingCover";
import { ChevronDown, Phone } from "lucide-react";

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
  if (display) return display;
  const amount = Number(car.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

const STEPS = [
  { id: "entrance", label: "店門口" },
  { id: "inside", label: "走進店內" },
  { id: "vehicle", label: "近看車輛" },
] as const;

type Step = typeof STEPS[number]["id"];

interface WalkInShowroomProps {
  car?: FeaturedCar | null;
  count: number;
  onSkipToInventory?: () => void;
}

function ShowroomBackdrop({ step }: { step: Step }) {
  return (
    <div className="walkin-backdrop" aria-hidden="true" data-step={step}>
      {/* Storefront exterior frame */}
      <div className="walkin-storefront">
        <div className="walkin-signboard">
          <span className="walkin-signboard-logo">崑</span>
          <div className="walkin-signboard-text">
            <span className="font-display text-2xl sm:text-3xl">崑家汽車</span>
            <span className="walkin-signboard-year">1986 年創立</span>
          </div>
        </div>
        <div className="walkin-door walkin-door-left" />
        <div className="walkin-door walkin-door-right" />
      </div>

      {/* Interior showroom */}
      <div className="walkin-interior">
        <div className="walkin-ceiling" />
        <div className="walkin-wall walkin-wall-left" />
        <div className="walkin-wall walkin-wall-right" />
        <div className="walkin-floor" />
        <div className="walkin-pillar walkin-pillar-left" />
        <div className="walkin-pillar walkin-pillar-right" />
      </div>
    </div>
  );
}

function VehicleCard({ car, isActive }: { car: FeaturedCar; isActive: boolean }) {
  const photos = useMemo(
    () => (car.photoUrls || "").split("|").map((url) => url.trim()).filter(Boolean),
    [car.photoUrls],
  );
  const cover = useListingCover(
    photos,
    [String(car.id), String(car.externalId ?? "")].filter(Boolean),
  );

  const name = `${car.brand} ${car.model}`.trim();
  const year = car.modelYear ? `${car.modelYear}年` : "";
  const price = priceOf(car);
  const mileage = car.mileage ? `${car.mileage}` : "未提供";
  const displacement = car.displacement || car.engineDisplacement || "未提供";
  const color = car.color || "未提供";

  const lineMsg = encodeURIComponent(
    `我想了解這台 ${car.brand} ${car.model} ${car.modelYear}年款 ${price}`,
  );

  return (
    <article className={`walkin-vehicle-card ${isActive ? "is-active" : ""}`}>
      <div className="walkin-vehicle-photo">
        {cover.src ? (
          <img
            src={cover.src}
            alt={`${year} ${name}`}
            loading="eager"
            fetchPriority="high"
          />
        ) : null}
      </div>
      <div className="walkin-vehicle-info">
        <p className="walkin-vehicle-meta">
          {year && <span>{year}</span>}
          {year && <span className="mx-2">·</span>}
          <span>{car.brand}</span>
        </p>
        <h2 className="walkin-vehicle-name font-display">{car.model}</h2>
        <p className="walkin-vehicle-price text-gold tabular-nums">{price}</p>

        <dl className="walkin-vehicle-specs">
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

        <div className="walkin-vehicle-actions">
          <a
            href={`https://page.line.me/825oftez?openQrCodeReader=false&msg=${lineMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="walkin-btn-line"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
            </svg>
            LINE 詢問這台
          </a>
          <a href="#stock" className="walkin-btn-secondary">
            看全部在售車輛 →
          </a>
        </div>
      </div>
    </article>
  );
}

export default function WalkInShowroom({ car, count, onSkipToInventory }: WalkInShowroomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState<Step>("entrance");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setCurrentStep("vehicle");
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const scrolled = -rect.top;
      const totalScroll = container.offsetHeight - viewportHeight;

      if (totalScroll <= 0) {
        setCurrentStep("vehicle");
        setScrollProgress(1);
        return;
      }

      const progress = Math.max(0, Math.min(1, scrolled / totalScroll));
      setScrollProgress(progress);

      if (progress < 0.33) {
        setCurrentStep("entrance");
      } else if (progress < 0.66) {
        setCurrentStep("inside");
      } else {
        setCurrentStep("vehicle");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduceMotion]);

  const handleSkip = useCallback(() => {
    onSkipToInventory?.();
    const stockSection = document.getElementById("stock");
    if (stockSection) {
      stockSection.scrollIntoView({ behavior: "smooth" });
    }
  }, [onSkipToInventory]);

  const stepIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <section
      ref={containerRef}
      className={`walkin-showroom ${reduceMotion ? "reduce-motion" : ""}`}
      aria-label="崑家汽車展示間體驗"
      data-step={currentStep}
    >
      <div className="walkin-sticky">
        {/* Hero content on the left */}
        <div className="walkin-hero-content">
          <p className="walkin-address">
            <svg className="h-4 w-4 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            高雄市三民區大順二路 269 號
          </p>

          <h1 className="walkin-headline font-display">
            來大順二路，<br />
            看崑家的實車
          </h1>

          <p className="walkin-sub">
            1986 年創立，在地經營超過 40 年。<br />
            全車第三方認證，實車實價不二價。
          </p>

          <div className="walkin-hero-actions">
            <a href="#featured" className="walkin-btn-primary">
              走進展示間 →
            </a>
            <a href="#stock" className="walkin-btn-outline" onClick={(e) => { e.preventDefault(); handleSkip(); }}>
              看全部 {count} 台在售車
            </a>
          </div>

          <div className="walkin-hours">
            <span>每日 09:30-20:00</span>
            <span className="ml-4 text-muted-foreground">肯德基斜對面</span>
          </div>
        </div>

        {/* Showroom visual on the right */}
        <div className="walkin-visual">
          <ShowroomBackdrop step={currentStep} />
          {car && <VehicleCard car={car} isActive={currentStep === "vehicle"} />}
        </div>

        {/* Step progress indicator */}
        <div className="walkin-progress" role="tablist" aria-label="展示間進度">
          {STEPS.map((step, index) => (
            <button
              key={step.id}
              role="tab"
              aria-selected={currentStep === step.id}
              className={`walkin-step ${currentStep === step.id ? "is-active" : ""}`}
              onClick={() => {
                const container = containerRef.current;
                if (!container || reduceMotion) {
                  setCurrentStep(step.id);
                  return;
                }
                const targetProgress = index / (STEPS.length - 1);
                const totalScroll = container.offsetHeight - window.innerHeight;
                window.scrollTo({
                  top: container.offsetTop + totalScroll * targetProgress,
                  behavior: "smooth",
                });
              }}
            >
              <span className="walkin-step-number">{index + 1}</span>
              <span className="walkin-step-label">{step.label}</span>
            </button>
          ))}
        </div>

        {/* Skip to inventory link */}
        <div className="walkin-skip">
          <span className="walkin-caption">展示間為設計示意，車輛取自崑家實際庫存</span>
          <button
            type="button"
            onClick={handleSkip}
            className="walkin-skip-btn"
          >
            直接看車 <ChevronDown className="h-4 w-4 inline-block" />
          </button>
        </div>
      </div>
    </section>
  );
}
