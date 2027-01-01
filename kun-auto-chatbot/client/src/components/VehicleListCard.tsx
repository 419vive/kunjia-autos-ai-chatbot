/**
 * VehicleListCard — shared stock card for list pages.
 *
 * Used by:
 *   - pages/BrandPage.tsx
 *   - pages/PricePage.tsx
 *   - pages/ServiceAreaPage.tsx
 *   - pages/ModelGuide.tsx
 */

import { Car, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { StockLineCue } from "@/components/StockLineCue";
import { homePriceOf } from "@/lib/homeLineInquiry";
import { listLineInquiryText, listLineInquiryUrl } from "@/lib/listLineInquiry";
import { closeStockLineCue, closeStockLineCueOnBlur, openStockLineCue } from "@/lib/stockLineCue";
import { stockSpecLine } from "@/lib/stockSpecLine";

export function VehicleListCard({
  vehicle,
  priority = false,
}: {
  vehicle: any;
  priority?: boolean;
}) {
  const photos: string[] = vehicle.photoUrls
    ? String(vehicle.photoUrls).split("|").filter((u: string) => u.trim())
    : [];
  const [photoIndex, setPhotoIndex] = useState(0);
  const currentPhoto = photos.length ? photoIndex % photos.length : 0;
  const price = homePriceOf(vehicle);
  const lineMessage = listLineInquiryText(vehicle);
  const lineHref = listLineInquiryUrl(vehicle);
  const available = vehicle.status === "available" || vehicle.status == null;

  const go = (event: React.MouseEvent, delta: number) => {
    event.stopPropagation();
    if (photos.length < 2) return;
    setPhotoIndex((prev) => (prev + delta + photos.length) % photos.length);
  };

  return (
    <article
      className="inner-card stock-card"
      data-stock-status={vehicle.status ?? "available"}
      onPointerEnter={(event) => { if (available) openStockLineCue(event.currentTarget); }}
      onPointerLeave={(event) => closeStockLineCue(event.currentTarget)}
      onFocus={(event) => { if (available) openStockLineCue(event.currentTarget); }}
      onBlur={(event) => closeStockLineCueOnBlur(event.currentTarget, event.relatedTarget)}
    >
      <div className="photo-frame relative aspect-[4/3] overflow-hidden bg-muted">
        {photos.length > 0 ? (
          <ProgressiveImage
            src={photos[currentPhoto]}
            alt={`${vehicle.brand} ${vehicle.model}`}
            containerClassName="h-full w-full"
            aspectRatio="4/3"
            priority={priority && currentPhoto === 0}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Car className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => go(event, -1)}
              className="absolute left-2 top-1/2 z-[2] flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-black/55 text-white"
              aria-label="上一張"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(event) => go(event, 1)}
              className="absolute right-2 top-1/2 z-[2] flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-black/55 text-white"
              aria-label="下一張"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        <span className="absolute top-2 left-2 z-[2] bg-foreground px-2 py-0.5 text-xs text-primary-foreground">
          {vehicle.status === "available"
            ? "在售"
            : vehicle.status === "reserved"
              ? "已預訂"
              : "已售出"}
        </span>
        {available && <StockLineCue href={lineHref} message={lineMessage} />}
      </div>

      <div className="stock-card-body p-4 md:p-5">
        <p className="text-sm text-muted-foreground">{vehicle.brand}</p>
        <h3 className="mt-1 font-display text-xl leading-tight">
          {vehicle.model}
        </h3>
        <p className="mt-3 text-3xl font-semibold tabular-nums leading-none text-gold">
          {price}
        </p>
        <p className="stock-specs mt-3 tabular-nums">{stockSpecLine(vehicle)}</p>
        <div className="stock-actions mt-4">
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line min-h-12"
          >
            LINE 詢問這台車
          </a>
          <a href={`/vehicle/${vehicle.id}`} className="btn-detail min-h-12">
            看詳細
          </a>
        </div>
      </div>
    </article>
  );
}
