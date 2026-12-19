/**
 * VehicleListCard — shared simple vehicle card for list pages.
 *
 * Used by:
 *   - pages/BrandPage.tsx
 *   - pages/PricePage.tsx
 *   - pages/ServiceAreaPage.tsx
 */

import { Car, Gauge, Fuel, Calendar } from "lucide-react";
import { ProgressiveImage } from "@/components/ProgressiveImage";

const LINE_OA_URL = "https://page.line.me/825oftez";

function priceOf(vehicle: { priceDisplay?: string | null; price?: string | number | null }): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(vehicle.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

export function VehicleListCard({ vehicle }: { vehicle: any }) {
  const photos: string[] = vehicle.photoUrls
    ? String(vehicle.photoUrls).split("|").filter((u: string) => u.trim())
    : [];
  const price = priceOf(vehicle);
  const lineMsg = encodeURIComponent(
    `我想了解這台 ${vehicle.brand} ${vehicle.model} ${vehicle.modelYear || ""}年 ${price}`
  );

  return (
    <article className="inner-card overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {photos.length > 0 ? (
          <ProgressiveImage
            src={photos[0]}
            alt={`${vehicle.brand} ${vehicle.model}`}
            containerClassName="h-full w-full"
            aspectRatio="4/3"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Car className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        <span className="absolute top-2 left-2 bg-foreground px-2 py-0.5 text-xs text-primary-foreground">
          {vehicle.status === "available"
            ? "在售"
            : vehicle.status === "reserved"
              ? "已預訂"
              : "已售出"}
        </span>
        {photos.length > 1 && (
          <span className="absolute top-2 right-2 bg-foreground/70 px-1.5 py-0.5 text-xs tabular-nums text-card">
            {photos.length} 張
          </span>
        )}
      </div>

      <div className="p-4 md:p-5">
        <p className="text-sm text-muted-foreground">{vehicle.brand}</p>
        <div className="mt-1 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl leading-tight">
              {vehicle.brand} {vehicle.model}
            </h3>
            <p className="text-sm text-muted-foreground tabular-nums">
              {vehicle.modelYear ? `${vehicle.modelYear}年` : "年份未提供"}
            </p>
          </div>
          <span className="shrink-0 text-2xl font-semibold tabular-nums text-gold leading-none">
            {price}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-y-1.5 border-t border-border pt-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5 tabular-nums">
            <Gauge className="h-3.5 w-3.5" /> {vehicle.mileage || "里程未提供"}
          </span>
          <span className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5" /> {vehicle.fuelType || "燃料未提供"}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> {vehicle.color || "外裝未提供"}
          </span>
          <span className="flex items-center gap-1.5">
            <Car className="h-3.5 w-3.5" /> {vehicle.transmission || "變速未提供"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`/vehicle/${vehicle.id}`} className="btn-detail min-h-12">
            看詳細
          </a>
          <a
            href={`${LINE_OA_URL}?openQrCodeReader=false&msg=${lineMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line min-h-12"
          >
            LINE 詢問這台
          </a>
        </div>
      </div>
    </article>
  );
}
