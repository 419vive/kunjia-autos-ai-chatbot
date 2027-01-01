import { useCallback, useEffect, useRef, useState } from "react";
import { Car, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import WishlistButton from "@/components/WishlistButton";
import { prefersReducedMotion } from "@/lib/motionPolicy";
import {
  canGalleryAutoAdvance,
  isDesktopGalleryViewport,
  photoCounterLabel,
  vehiclePhotoAlt,
  wrapPhotoIndex,
} from "@/lib/vehicleGallery";
import "@/vehicle-gallery.css";

const AUTO_MS = 5500;
const SWIPE_PX = 50;

type VehiclePhotoGalleryProps = {
  photos: string[];
  modelName: string;
  badge?: string | null;
  wishVehicle: { id: number; brand: string; model: string; price: string; photo?: string };
  onOpenFullscreen: (index: number) => void;
  index: number;
  onIndexChange: (index: number) => void;
};

export default function VehiclePhotoGallery({
  photos,
  modelName,
  badge,
  wishVehicle,
  onOpenFullscreen,
  index,
  onIndexChange,
}: VehiclePhotoGalleryProps) {
  const total = photos.length;
  const current = wrapPhotoIndex(index, total);
  const [prevIndex, setPrevIndex] = useState(current);
  const [entered, setEntered] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [thumbsReady, setThumbsReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (next: number) => {
      if (total <= 0) return;
      const wrapped = wrapPhotoIndex(next, total);
      setPrevIndex(current);
      setEntered(true);
      onIndexChange(wrapped);
    },
    [current, onIndexChange, total],
  );

  const goNext = useCallback(() => goTo(current + 1), [current, goTo]);
  const goPrev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    const desktopMq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setDesktop(isDesktopGalleryViewport(desktopMq));
      setReducedMotion(prefersReducedMotion(motionMq));
    };
    sync();
    desktopMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    return () => {
      desktopMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!heroReady) return;
    const reveal = () => setThumbsReady(true);
    const idle = window.requestIdleCallback?.(reveal, { timeout: 1200 });
    const fallback = idle == null ? window.setTimeout(reveal, 1) : 0;
    return () => {
      if (idle != null) window.cancelIdleCallback?.(idle);
      if (fallback) window.clearTimeout(fallback);
    };
  }, [heroReady]);

  useEffect(() => {
    if (total < 2 || !heroReady) return;
    const next = photos[wrapPhotoIndex(current + 1, total)];
    if (!next) return;
    const preload = new Image();
    preload.src = next;
  }, [current, heroReady, photos, total]);

  useEffect(() => {
    if (!canGalleryAutoAdvance({ photoCount: total, desktop, reducedMotion, paused })) return;
    const timer = window.setInterval(goNext, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [desktop, goNext, paused, reducedMotion, total]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      event.preventDefault();
      if (event.key === "ArrowRight") goNext();
      else goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  const pause = () => setPaused(true);
  const resume = () => setPaused(false);

  return (
    <div
      className="vehicle-photo-gallery"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) resume();
      }}
    >
      <div
        ref={stageRef}
        className="vpg-stage"
        tabIndex={0}
        role="region"
        aria-roledescription="照片瀏覽"
        aria-label={`${modelName} 實車照片`}
        onTouchStart={(event) => {
          pause();
          touchStartX.current = event.targetTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          const end = event.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start == null || end == null || total < 2) return;
          const distance = start - end;
          if (Math.abs(distance) < SWIPE_PX) return;
          if (distance > 0) goNext();
          else goPrev();
        }}
      >
        {total > 0 ? (
          <>
            {prevIndex !== current && photos[prevIndex] && (
              <img
                src={photos[prevIndex]}
                alt=""
                aria-hidden="true"
                className="vpg-slide is-under"
                width={1200}
                height={900}
                decoding="async"
              />
            )}
            <img
              src={photos[current]}
              alt={vehiclePhotoAlt(modelName, current)}
              className={`vpg-slide is-active${entered && !reducedMotion ? " is-entering" : ""}`}
              width={1200}
              height={900}
              decoding="async"
              loading={current === 0 ? "eager" : "lazy"}
              fetchPriority={current === 0 ? "high" : "auto"}
              onLoad={() => setHeroReady(true)}
              onError={() => setHeroReady(true)}
            />
          </>
        ) : (
          <div className="vpg-empty">
            <Car className="h-16 w-16 text-muted-foreground/40" />
          </div>
        )}

        {badge ? <div className="vpg-badge">{badge}</div> : null}

        {total > 1 && (
          <>
            <button type="button" className="vpg-nav vpg-nav-prev" onClick={goPrev} aria-label="上一張">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className="vpg-nav vpg-nav-next" onClick={goNext} aria-label="下一張">
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="vpg-counter" aria-live="polite" aria-atomic="true">
              {photoCounterLabel(current, total)}
            </div>
          </>
        )}

        <div className="vpg-wish">
          <WishlistButton vehicle={wishVehicle} size="md" />
        </div>
        {total > 0 && (
          <button type="button" className="vpg-expand" onClick={() => onOpenFullscreen(current)} aria-label="全螢幕瀏覽照片">
            <Expand className="h-4 w-4" />
          </button>
        )}
      </div>

      {total > 1 && (
        <div className="vpg-thumbs" role="tablist" aria-label="照片縮圖">
          {thumbsReady && photos.map((src, photoIndex) => (
            <button
              key={`${src}-${photoIndex}`}
              type="button"
              className="vpg-thumb"
              role="tab"
              aria-current={photoIndex === current ? "true" : undefined}
              aria-label={vehiclePhotoAlt(modelName, photoIndex)}
              onClick={() => goTo(photoIndex)}
            >
              <img
                src={src}
                alt=""
                width={72}
                height={54}
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
