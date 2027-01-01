import { useEffect, useRef } from "react";
import { SHOP_NAP } from "@shared/shopConfig";
import {
  HERO_CHAPTER_PHOTOS,
  HERO_CHAPTER_SEE,
  heroChapterVisit,
  heroChapterVisitDetail,
} from "@/lib/cineChapters";
import {
  canScrubHeroDrive,
  HERO_MOBILE_SIZE,
  HERO_MOBILE_SRC,
  HERO_POSTER_SIZE,
  HERO_POSTER_SRC,
  heroDriveHeadline,
  heroDriveSubline,
  readHeroDriveEnv,
} from "@/lib/heroDrive";

/** Full-bleed night-drive hero. The scrub chunk loads only after first paint. */
export default function DriveHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const boot = () => {
      const env = readHeroDriveEnv();
      if (env.saveData) {
        const img = section.querySelector("img");
        if (img) {
          img.src = HERO_MOBILE_SRC;
          img.width = HERO_MOBILE_SIZE.width;
          img.height = HERO_MOBILE_SIZE.height;
        }
        return;
      }
      if (!canScrubHeroDrive(env)) return;
      void import("@/heroDriveScrub")
        .then((mod) => {
          if (!cancelled) dispose = mod.mountHeroDrive(section);
        })
        .catch(() => {});
    };
    const first = requestAnimationFrame(() => {
      requestAnimationFrame(boot);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(first);
      dispose?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className="drive-hero" aria-labelledby="drive-hero-title">
      <div className="drive-hero-pin">
        <picture>
          <source
            media="(max-width: 767px), (prefers-reduced-motion: reduce), (pointer: coarse)"
            srcSet={HERO_MOBILE_SRC}
            width={HERO_MOBILE_SIZE.width}
            height={HERO_MOBILE_SIZE.height}
          />
          <img
            className="drive-hero-media"
            src={HERO_POSTER_SRC}
            alt=""
            width={HERO_POSTER_SIZE.width}
            height={HERO_POSTER_SIZE.height}
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
        <div className="drive-hero-scrim" aria-hidden="true" />
        <div className="drive-hero-copy">
          <h1 id="drive-hero-title" className="drive-hero-title font-display">
            {heroDriveHeadline()}
          </h1>
          <p className="drive-hero-sub">{heroDriveSubline()}</p>
          <p className="drive-hero-chapter font-display" data-hero-beat="see">
            {HERO_CHAPTER_SEE}
          </p>
          <p className="drive-hero-chapter font-display" data-hero-beat="photos">
            {HERO_CHAPTER_PHOTOS}
          </p>
          <div className="drive-hero-chapter drive-hero-visit" data-hero-beat="visit">
            <p className="font-display">{heroChapterVisit()}</p>
            <p className="drive-hero-sub">{heroChapterVisitDetail()}</p>
          </div>
          <div className="drive-hero-actions">
            <a href={SHOP_NAP.lineUrl} target="_blank" rel="noopener noreferrer" className="btn-line">
              LINE 詢問這台車
            </a>
            <a href="#stock" className="drive-hero-stock">
              看在售車輛
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
