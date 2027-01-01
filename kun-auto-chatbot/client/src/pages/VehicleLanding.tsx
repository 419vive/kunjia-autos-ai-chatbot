import { useEffect, useState, useMemo, lazy, Suspense } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { addRecentlyViewed } from "@/lib/recentlyViewed";
import { homeLineInquiryUrl, SHOP_LINE_PAGE } from "@/lib/homeLineInquiry";
import { newestAvailableId, parseListingPhotos } from "@/lib/vehicleGallery";
import {
  Car,
  Phone,
  Camera,
  Video,
  RotateCw,
} from "lucide-react";
import PublicPageShell, { PublicMasthead } from "@/components/PublicPageShell";
import StickyBookingBar from "@/components/StickyBookingBar";
import ProactiveChatTrigger from "@/components/ProactiveChatTrigger";
import WishlistDrawer from "@/components/WishlistDrawer";
import SeoFooter from "@/components/SeoFooter";
import BookingPickerLazy from "@/components/BookingPickerLazy";
import VehiclePhotoGallery from "@/components/VehiclePhotoGallery";

const FullscreenGallery = lazy(() => import("@/components/FullscreenGallery"));
const Vehicle360Viewer = lazy(() => import("@/components/Vehicle360Viewer"));
const VehicleVideoPlayer = lazy(() => import("@/components/VehicleVideoPlayer"));
const VideoShowcaseNudge = lazy(() => import("@/components/VideoShowcaseNudge"));
const VehicleDesktopFx = lazy(() => import("@/effects/VehicleDesktopFx"));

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

function getYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function parsePhotos(raw: unknown): string[] {
  return parseListingPhotos(raw);
}

export default function VehicleLanding() {
  const [, params] = useRoute("/vehicle/:id");
  const vehicleId = params?.id ? parseInt(params.id, 10) : null;

  const { data: vehicle, isLoading, error } = trpc.vehicle.getById.useQuery(
    { id: vehicleId! },
    { enabled: vehicleId !== null && !isNaN(vehicleId) }
  );

  const isSold = vehicle?.status === "sold" || vehicle?.status === "reserved";
  const { data: allVehiclesData } = trpc.vehicle.list.useQuery(undefined, {
    enabled: vehicleId !== null && !isNaN(vehicleId),
  });
  const allVehicles = allVehiclesData?.items;

  const photos = useMemo(() => parsePhotos(vehicle?.photoUrls), [vehicle?.photoUrls]);
  const videoUrl = vehicle?.videoUrl as string | null | undefined;
  const hasVideo = !!videoUrl?.trim();
  const photos360 = useMemo(() => parsePhotos(vehicle?.photos360Urls), [vehicle?.photos360Urls]);
  const has360 = photos360.length > 0;

  type MediaTab = "photos" | "video" | "360" | "showcase";
  const initialTab = useMemo(() => {
    const urlTab = new URLSearchParams(window.location.search).get("tab");
    return urlTab === "showcase" ? "showcase" as MediaTab : "photos" as MediaTab;
  }, []);
  const [activeMediaTab, setActiveMediaTab] = useState<MediaTab>(initialTab);
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const deskFx = typeof window !== "undefined" && window.matchMedia("(pointer:fine) and (min-width:1024px)").matches;
  const [galleryOpen, setGalleryOpen] = useState(false);

  const similarVehicles = useMemo(() => {
    if (!allVehicles || !vehicle) return [];
    return allVehicles
      .filter((v: any) => v.id !== vehicle.id && v.brand === vehicle.brand)
      .slice(0, 3);
  }, [allVehicles, vehicle]);

  const otherVehicles = useMemo(() => {
    if (!allVehicles || !vehicle || similarVehicles.length >= 3) return [];
    const similarIds = new Set(similarVehicles.map((v: any) => v.id));
    return allVehicles
      .filter((v: any) => v.id !== vehicle.id && !similarIds.has(v.id))
      .slice(0, 3 - similarVehicles.length);
  }, [allVehicles, vehicle, similarVehicles]);

  useEffect(() => {
    if (vehicle) {
      const sold = vehicle.status === "sold" || vehicle.status === "reserved";
      document.title = sold
        ? `【已售出】${vehicle.brand} ${vehicle.model} ${vehicle.modelYear ? `${vehicle.modelYear}年` : ""}｜崑家汽車高雄二手車`.replace(/\s+/g, " ").trim()
        : `${vehicle.brand} ${vehicle.model} ${vehicle.modelYear || ""}年 ${priceOf(vehicle)} | 崑家汽車`;
      addRecentlyViewed({
        id: vehicle.id,
        brand: vehicle.brand,
        model: vehicle.model,
        price: priceOf(vehicle),
        photo: photos[0] || undefined,
      });
    }
  }, [vehicle, photos]);

  if (isLoading) {
    return (
      <div className="public-stage min-h-screen">
        <PublicMasthead />
        <div className="container py-16 text-center text-muted-foreground">載入車輛資訊中...</div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <PublicPageShell
        kicker="在售車輛"
        title="找不到這台車"
        description="這台車可能已售出或連結有誤。"
        crumbs={[{ label: "首頁", href: "/" }, { label: "找不到車輛" }]}
      >
        <div className="container py-10">
          <a href="/" className="btn-detail">瀏覽所有車輛</a>
        </div>
      </PublicPageShell>
    );
  }

  const name = `${vehicle.brand} ${vehicle.model}`;
  const year = vehicle.modelYear ? `${vehicle.modelYear}年` : "";
  const title = `${year ? `${year} ` : ""}${name}`.trim();
  const price = priceOf(vehicle);
  const lineHref = isSold
    ? `${SHOP_LINE_PAGE}?openQrCodeReader=false&msg=${encodeURIComponent(`我想了解類似 ${title} 的在售車輛。`)}`
    : homeLineInquiryUrl(vehicle);
  const recommendations = [...similarVehicles, ...otherVehicles];
  const soldLabel = vehicle.status === "reserved" ? "已預訂" : "已售出";
  const isNewest = Boolean(allVehicles && newestAvailableId(allVehicles) === vehicle.id);
  const galleryBadge = isSold ? soldLabel : isNewest ? "新到車" : null;

  const specRows: Array<[string, string]> = [
    ["年式", year || "未提供"],
    ["里程", specValue(vehicle.mileage)],
    ["外裝", specValue(vehicle.color)],
    ["排氣量", specValue(vehicle.displacement)],
    ["變速系統", specValue(vehicle.transmission)],
  ];
  if (vehicle.fuelType && String(vehicle.fuelType).trim()) {
    specRows.push(["燃料", specValue(vehicle.fuelType)]);
  }
  if (vehicle.bodyType && String(vehicle.bodyType).trim()) {
    specRows.push(["車型", specValue(vehicle.bodyType)]);
  }
  specRows.push(["所在地", specValue(vehicle.location, "高雄")]);
  if (vehicle.manufactureYear) specRows.push(["出廠年份", `${vehicle.manufactureYear}年`]);
  if (vehicle.licenseDate) specRows.push(["領牌日期", String(vehicle.licenseDate)]);

  return (
    <div className="public-stage min-h-screen">
      <PublicMasthead />
      <div className="border-b border-border">
        <div className="container py-2">
          <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <a href="/" className="hover:text-foreground">首頁</a>
            <span aria-hidden="true">/</span>
            <a href={`/brand/${encodeURIComponent(vehicle.brand)}`} className="hover:text-foreground">{vehicle.brand} 二手車</a>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{title}</span>
          </nav>
        </div>
      </div>

      <div className="vehicle-showroom-photo">
        <div className="vehicle-gallery">
          {(hasVideo || has360 || photos.length > 0) && (
            <div className="media-tabs">
              <button type="button" className="media-tab" aria-pressed={activeMediaTab === "photos"} onClick={() => setActiveMediaTab("photos")}>
                <Camera className="mr-1 inline h-3.5 w-3.5" />照片
              </button>
              {hasVideo && (
                <button type="button" className="media-tab" aria-pressed={activeMediaTab === "video"} onClick={() => setActiveMediaTab("video")}>
                  <Video className="mr-1 inline h-3.5 w-3.5" />影片
                </button>
              )}
              {has360 && (
                <button type="button" className="media-tab" aria-pressed={activeMediaTab === "360"} onClick={() => setActiveMediaTab("360")}>
                  <RotateCw className="mr-1 inline h-3.5 w-3.5" />360°
                </button>
              )}
              {photos.length >= 1 && (
                <button type="button" className="media-tab" aria-pressed={activeMediaTab === "showcase"} onClick={() => setActiveMediaTab("showcase")}>
                  <Video className="mr-1 inline h-3.5 w-3.5" />精選影片
                </button>
              )}
            </div>
          )}

          {activeMediaTab === "photos" && (
            <VehiclePhotoGallery
              photos={photos}
              modelName={name}
              badge={galleryBadge}
              wishVehicle={{ id: vehicle.id, brand: vehicle.brand, model: vehicle.model, price, photo: photos[0] }}
              onOpenFullscreen={() => setGalleryOpen(true)}
              index={currentPhoto}
              onIndexChange={setCurrentPhoto}
            />
          )}

          {activeMediaTab === "video" && hasVideo && (
            <div className="vehicle-gallery-frame bg-foreground">
              {(() => {
                const ytId = getYouTubeId(videoUrl!);
                if (ytId) {
                  return (
                    <iframe src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`} title={`${name} 影片`} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                  );
                }
                return (
                  <video src={videoUrl!} controls className="h-full w-full object-contain" preload="metadata">
                    <track kind="captions" />
                  </video>
                );
              })()}
            </div>
          )}

          {activeMediaTab === "360" && has360 && (
            <Suspense fallback={<div className="vehicle-gallery-frame flex items-center justify-center text-sm text-muted-foreground">載入 360° 照片...</div>}>
              <Vehicle360Viewer photos={photos360} alt={name} />
            </Suspense>
          )}

          {activeMediaTab === "showcase" && photos.length >= 1 && (
            <Suspense fallback={<div className="vehicle-gallery-frame flex items-center justify-center text-sm text-muted-foreground">載入精選影片...</div>}>
              <VehicleVideoPlayer vehicle={vehicle} />
            </Suspense>
          )}
          {deskFx && photos.length > 1 && (
            <Suspense fallback={null}>
              <VehicleDesktopFx photos={photos} currentPhoto={currentPhoto} onIndex={setCurrentPhoto} />
            </Suspense>
          )}
        </div>
      </div>

      <div className="container py-6 md:py-10">
        <div className="vehicle-detail-copy">
          <div>
            <p className="page-kicker">{isSold ? soldLabel : isNewest ? "新到車" : vehicle.brand}</p>
            <h1 className="font-display text-3xl leading-tight md:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground tabular-nums">
              {[year, vehicle.displacement, vehicle.location || "高雄"].filter(Boolean).join(" · ")}
            </p>
            <p className="vehicle-price mt-4">{price}</p>
            {vehicle.newCarPrice && String(vehicle.newCarPrice).trim() && (
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">新車價：<span className="line-through">{String(vehicle.newCarPrice)}</span></p>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {isSold ? "這台車已經找到新主人了。歡迎詢問類似在售車輛。" : "第三方認證 · 實車實價 · 支援貸款"}
            </p>

            <div className="cta-row mt-6">
              <a href={lineHref} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12" data-magnetic="">
                {isSold ? "LINE 詢問類似車款" : "LINE 詢問這台車"}
              </a>
              <a href="tel:0936812818" className="btn-detail min-h-12 tabular-nums">
                <Phone className="h-4 w-4" />
                0936-812-818
              </a>
            </div>
            {isSold ? (
              <a href="/" className="btn-primary mt-3 min-h-12 w-full">瀏覽所有在售車輛</a>
            ) : (
              <a href={`/book-visit?vehicleId=${vehicle.id}&vehicle=${encodeURIComponent(name)}`} className="btn-primary mt-3 min-h-12 w-full">
                預約看車
              </a>
            )}
            {!isSold && (
              <BookingPickerLazy
                vehicleLine={[name, year, price].filter(Boolean).join(" ")}
                listingUrl={`${window.location.origin}/vehicle/${vehicle.id}`}
              />
            )}

            <table className="spec-table mt-8">
              <tbody>
                {specRows.map(([label, value]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {vehicle.features && String(vehicle.features).trim() && (
          <section className="inner-card mt-8 p-5">
            <h2 className="mb-3 text-xl">亮點配備</h2>
            <div className="flex flex-wrap gap-2">
              {String(vehicle.features).split(/[、,，/]/).filter(Boolean).map((feat, i) => (
                <span key={i} className="border border-border px-2.5 py-1 text-sm">{feat.trim()}</span>
              ))}
            </div>
          </section>
        )}

        <section className="inner-card mt-6 p-5">
          <h2 className="mb-3 text-xl">車源說明</h2>
          <p className="text-sm leading-relaxed text-muted-foreground answer-summary" data-speakable>
            {vehicle.description
              ? String(vehicle.description)
              : `${year} ${name}，${vehicle.mileage ? `里程 ${vehicle.mileage}，` : ""}${vehicle.fuelType ? `${vehicle.fuelType}，` : ""}全車通過第三方認證。`}
          </p>
        </section>

        <section className="inner-card mt-6 p-5">
          <h2 className="mb-3 text-xl">崑家認證車況</h2>
          <ul className="divide-y divide-border">
            {(vehicle.guarantees && String(vehicle.guarantees).trim()
              ? String(vehicle.guarantees).split(/[、,，/]/).filter(Boolean)
              : ["無重大事故或車體銜接", "無泡水", "無計程車變造", "無引擎號碼變造", "無車身號碼變造", "引擎本體無異常", "變速箱換檔無異常", "方向機本體無異常", "車輛配備無異常", "提供保固"]
            ).map((item, i) => (
              <li key={i} className="py-2 text-sm">{item.trim()}</li>
            ))}
          </ul>
        </section>

        <section className="mt-8 grid gap-3 sm:grid-cols-2">
          <a href={`/loan-inquiry?vehicleId=${vehicle.id}&vehicle=${encodeURIComponent(name)}`} className="inner-card flex min-h-12 items-center px-4 text-sm">貸款利率怎麼算？</a>
          {isSold ? (
            <a href="/" className="inner-card flex min-h-12 items-center px-4 text-sm">看看其他在售車輛</a>
          ) : (
            <a href={`/book-visit?vehicleId=${vehicle.id}&vehicle=${encodeURIComponent(name)}`} className="inner-card flex min-h-12 items-center px-4 text-sm">我想預約看這台車</a>
          )}
        </section>

        {recommendations.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-2xl">看了這台也看看</h2>
            {recommendations.map((v: any) => {
              const vPhoto = parsePhotos(v.photoUrls)[0] || "";
              return (
                <a key={v.id} href={`/vehicle/${v.id}`} className="related-row">
                  <div className="h-14 w-20 shrink-0 overflow-hidden bg-muted">
                    {vPhoto ? <img src={vPhoto} alt={`${v.brand} ${v.model}`} className="h-full w-full object-cover" width={80} height={56} loading="lazy" decoding="async" /> : <Car className="m-auto h-6 w-6 text-muted-foreground/40" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display">{v.brand} {v.model}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">{v.modelYear ? `${v.modelYear}年` : ""} · {v.mileage || ""}</p>
                  </div>
                  <div className="shrink-0 font-semibold tabular-nums text-gold">{priceOf(v)}</div>
                </a>
              );
            })}
          </section>
        )}
      </div>

      <WishlistDrawer />
      {!isSold && <StickyBookingBar vehicleId={vehicleId ?? undefined} vehicleName={name} />}
      <ProactiveChatTrigger vehicleName={name} delay={15000} />
      {photos.length >= 1 && (
        <Suspense fallback={null}>
          <VideoShowcaseNudge vehicleName={name} delay={20000} onWatchClick={() => setActiveMediaTab("showcase")} />
        </Suspense>
      )}
      {galleryOpen && photos.length > 0 && (
        <Suspense fallback={null}>
          <FullscreenGallery photos={photos} initialIndex={currentPhoto} alt={name} onClose={() => setGalleryOpen(false)} />
        </Suspense>
      )}
      <SeoFooter reveal={false} />
    </div>
  );
}
