import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Car, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { useListingCover } from "@/lib/useListingCover";
import WishlistButton from "@/components/WishlistButton";
import { useHomeReveal } from "@/components/home/useHomeReveal";

function priceOf(vehicle: { priceDisplay?: string | null; price?: string | number | null }): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(vehicle.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

function specValue(value: string | number | null | undefined, fallback = "未提供"): string {
  if (value == null) return fallback;
  const text = String(value).trim();
  return text || fallback;
}

export default function HomeVehicleCard({
  vehicle,
  index = 0,
  isComparing,
  onToggleCompare,
  onOpenGallery,
}: {
  vehicle: any;
  index?: number;
  isComparing: boolean;
  onToggleCompare: () => void;
  onOpenGallery?: (photos: string[], index: number, alt: string) => void;
}) {
  const revealRef = useHomeReveal<HTMLDivElement>();
  const photos = useMemo(() => {
    if (!vehicle.photoUrls) return [];
    return vehicle.photoUrls.split("|").filter((url: string) => url.trim());
  }, [vehicle.photoUrls]);

  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const totalPhotos = photos.length;
  const cover = useListingCover(photos, [String(vehicle.id ?? ""), String(vehicle.externalId ?? "")].filter(Boolean));
  const [manualPhoto, setManualPhoto] = useState<number | null>(null);
  useEffect(() => setManualPhoto(null), [vehicle.id]);
  const currentPhoto = manualPhoto ?? cover.index;
  const showPhoto = (update: number | ((prev: number) => number)) => {
    setManualPhoto((prev) => {
      const base = prev ?? cover.index;
      return typeof update === "function" ? update(base) : update;
    });
  };

  const goNext = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (totalPhotos > 1) showPhoto((prev) => (prev + 1) % totalPhotos);
  }, [totalPhotos, cover.index]);

  const goPrev = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (totalPhotos > 1) showPhoto((prev) => (prev - 1 + totalPhotos) % totalPhotos);
  }, [totalPhotos, cover.index]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipe = 50;
    if (Math.abs(distance) >= minSwipe) {
      if (distance > 0 && totalPhotos > 1) {
        showPhoto((prev) => (prev + 1) % totalPhotos);
      } else if (distance < 0 && totalPhotos > 1) {
        showPhoto((prev) => (prev - 1 + totalPhotos) % totalPhotos);
      }
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  const lineMsg = encodeURIComponent(
    `我想了解這台 ${vehicle.brand} ${vehicle.model} ${vehicle.modelYear}年款 ${priceOf(vehicle)}`,
  );

  return (
    <Card ref={revealRef} data-flip-id={String(vehicle.id)} data-hover-photo={photos[currentPhoto] || photos[0] || ""} className="stock-card group overflow-hidden py-0 gap-0" style={{ ["--i" as string]: index }}>
      <div className="card-lift">
        <div
          className="photo-frame relative aspect-[4/3] overflow-hidden bg-muted"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {photos.length > 0 ? (
            <>
              <ProgressiveImage
                src={photos[currentPhoto]}
                alt={`${vehicle.modelYear ? vehicle.modelYear + "年 " : ""}${vehicle.brand} ${vehicle.model}${vehicle.color ? " " + vehicle.color : ""} 崑家汽車高雄 - 照片 ${currentPhoto + 1}`}
                containerClassName="h-full w-full"
                className="card-photo"
                aspectRatio="4/3"
                reveal={manualPhoto != null || cover.settled}
                onLoad={manualPhoto == null ? cover.onLoad : undefined}
              />
              {totalPhotos > 1 && (
                <>
                  <button
                    onClick={goPrev}
                    className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-black/55 text-white"
                    aria-label="上一張"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={goNext}
                    className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-black/55 text-white"
                    aria-label="下一張"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center">
              <Car className="h-12 w-12 text-muted-foreground/40" />
            </div>
          )}
          {vehicle.status !== "available" && (
            <Badge className="absolute top-3 left-3 bg-foreground text-background text-xs">
              {vehicle.status === "reserved" ? "已預訂" : "已售出"}
            </Badge>
          )}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            {vehicle.status === "available" && (
              <WishlistButton
                vehicle={{
                  id: vehicle.id,
                  brand: vehicle.brand,
                  model: vehicle.model,
                  price: priceOf(vehicle),
                  photo: photos[currentPhoto] || photos[0],
                }}
                size="sm"
              />
            )}
            {photos.length > 0 && onOpenGallery && (
              <button
                onClick={(e) => { e.stopPropagation(); onOpenGallery(photos, currentPhoto, `${vehicle.brand} ${vehicle.model}`); }}
                className="flex h-11 w-11 items-center justify-center bg-black/55 text-white"
                aria-label="全螢幕瀏覽"
              >
                <Expand className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <CardContent className="space-y-3 p-4 md:p-5">
          <div className="min-w-0">
            <p className="text-sm tracking-wide text-muted-foreground">{vehicle.brand}</p>
            <h3 className="mt-1 font-display text-xl leading-tight text-foreground">
              {vehicle.model}
            </h3>
            <p className="mt-3 text-3xl font-semibold tabular-nums leading-none text-gold">
              {priceOf(vehicle)}
            </p>
          </div>
          <dl className="spec-rows">
            <div>
              <dt>年式</dt>
              <dd>{vehicle.modelYear ? `${vehicle.modelYear}年` : "未提供"}</dd>
            </div>
            <div>
              <dt>里程</dt>
              <dd>{specValue(vehicle.mileage)}</dd>
            </div>
            <div>
              <dt>外裝</dt>
              <dd>{specValue(vehicle.color)}</dd>
            </div>
            {(vehicle.displacement || vehicle.engineDisplacement) && (
              <div>
                <dt>排氣量</dt>
                <dd>{specValue(vehicle.displacement || vehicle.engineDisplacement)}</dd>
              </div>
            )}
          </dl>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleCompare(); }}
            className={`text-sm font-medium ${isComparing ? "text-gold" : "text-muted-foreground"}`}
          >
            {isComparing ? "已加入比較" : "加入比較"}
          </button>
          <div className="stock-actions">
            <a
              href={`https://page.line.me/825oftez?openQrCodeReader=false&msg=${lineMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="btn-line"
            >
              LINE 詢問這台
            </a>
            <a
              href={`/vehicle/${vehicle.id}`}
              onClick={(e) => e.stopPropagation()}
              className="btn-detail"
            >
              看詳細
            </a>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
