import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, ChevronDown, MapPin, Clock, Train, Navigation } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import PublicPageShell from "@/components/PublicPageShell";
import { SERVICE_AREAS, LOCAL_AREAS, OUT_OF_CITY_AREAS } from "@/data/serviceAreas";
import { VehicleListCard } from "@/components/VehicleListCard";
import { yearsInBusiness } from "../../../shared/shopConfig";

const LINE_OA_URL = "https://page.line.me/825oftez";

function FaqAccordion({ faq }: { faq: { q: string; a: string } }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-foreground"
      >
        <span>{faq.q}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <p className="pb-4 text-sm leading-relaxed text-muted-foreground">
          {faq.a}
        </p>
      )}
    </div>
  );
}

export default function ServiceAreaPage() {
  const [, params] = useRoute("/area/:city");
  const [, setLocation] = useLocation();

  const citySlug = params?.city ?? "";
  const area = SERVICE_AREAS[citySlug];

  const { data: vehiclesData, isLoading } = trpc.vehicle.list.useQuery();
  const vehicles = vehiclesData?.items;

  if (!area) {
    setLocation("/");
    return null;
  }

  const isLocal = area.type === "local";
  const years = yearsInBusiness();

  return (
    <PublicPageShell
      kicker="服務地區"
      title={`${area.name}二手車推薦｜崑家汽車 高雄`}
      description={area.description}
      crumbs={[
        { label: "首頁", href: "/" },
        { label: "服務地區" },
        { label: `${area.name} 二手車` },
      ]}
      bookingBar
    >
      <main className="container py-8">
        <section
          className="inner-card mb-8 p-4"
          data-ai-summary="true"
          itemScope
          itemType="https://schema.org/AutoDealer"
        >
          <h2 className="mb-3 text-sm text-muted-foreground">崑家汽車快速資訊</h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">負責人</dt>
              <dd className="font-medium text-foreground" itemProp="name">賴崑家</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">成立年份</dt>
              <dd className="font-medium tabular-nums text-foreground" itemProp="foundingDate">1986年</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">地址</dt>
              <dd className="font-medium text-foreground" itemProp="address">高雄市三民區大順二路269號</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">電話</dt>
              <dd className="font-medium tabular-nums text-foreground">
                <a href="tel:0936812818" itemProp="telephone">0936-812-818</a>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">營業時間</dt>
              <dd className="font-medium text-foreground">每日 09:30–20:00</dd>
            </div>
            {!isLocal && (
              <div className="col-span-2 sm:col-span-3">
                <dt className="text-muted-foreground">外縣市接駁</dt>
                <dd className="font-medium text-foreground">免費 · 高鐵左營站接送</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 text-xl">
            {isLocal ? `崑家汽車距${area.name}交通資訊` : `${area.name}到崑家汽車交通資訊`}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="inner-card flex items-start gap-3 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm text-muted-foreground">距離</p>
                <p className="text-sm font-medium text-foreground">{area.distance}</p>
              </div>
            </div>
            <div className="inner-card flex items-start gap-3 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm text-muted-foreground">車程</p>
                <p className="text-sm font-medium text-foreground">{area.driveTime}</p>
              </div>
            </div>
            <div className="inner-card flex items-start gap-3 p-4">
              {isLocal
                ? <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                : <Train className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              }
              <div>
                <p className="text-sm text-muted-foreground">{isLocal ? "到店方式" : "高鐵接送"}</p>
                <p className="text-sm font-medium text-foreground">
                  {isLocal ? "歡迎直接到店" : "免費，專人接送"}
                </p>
              </div>
            </div>
            <div className="inner-card flex items-start gap-3 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm text-muted-foreground">{isLocal ? "停車資訊" : "接駁說明"}</p>
                <p className="text-sm font-medium text-foreground">{area.shuttleNote}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 text-xl">為什麼{area.name}鄉親選擇崑家汽車？</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="inner-card p-5">
              <h3 className="mb-2 text-base">第三方認證</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                全車通過第三方專業鑑定，車況透明無隱瞞。
              </p>
            </div>
            <div className="inner-card p-5">
              <h3 className="mb-2 text-base">在地{years}年老字號</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                高雄在地經營超過{years}年，正派誠信，口碑深受{area.name}客人信賴。
              </p>
            </div>
            <div className="inner-card p-5">
              <h3 className="mb-2 text-base">實車實價</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                價格公開透明，不灌水不加價。
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl">崑家汽車在售車款</h2>
              {!isLoading && vehicles && (
                <p className="mt-1 text-sm text-muted-foreground">
                  共 <span className="font-semibold tabular-nums text-foreground">{vehicles.length}</span> 台在售二手車
                </p>
              )}
            </div>
            <a href="/" className="btn-detail min-h-11 px-3 text-sm">回到全部車款</a>
          </div>

          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="inner-card overflow-hidden">
                  <Skeleton className="aspect-[4/3]" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : !vehicles || vehicles.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Car className="mx-auto mb-3 h-12 w-12 opacity-30" />
              <p className="text-base font-medium text-foreground">目前暫無在售車款</p>
              <p className="mt-1 text-sm">請稍後再來，或聯繫我們了解最新車況</p>
              <div className="mt-6">
                <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-4">
                  LINE 詢問最新車況
                </a>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v, index) => (
                <VehicleListCard key={v.id} vehicle={v} priority={index === 0} />
              ))}
            </div>
          )}
        </section>

        <section className="mb-8">
          <h2 className="mb-4 text-xl">{area.name}買二手車常見問題</h2>
          <div className="inner-card p-4 sm:p-6">
            {area.faqs.map((faq, i) => (
              <FaqAccordion key={i} faq={faq} />
            ))}
          </div>
        </section>

        <section className="inner-card mb-8 p-6 text-center">
          <h2 className="text-xl">
            {isLocal ? `${area.name}鄉親，歡迎來店看車` : `${area.name}鄉親，歡迎預約看車`}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {isLocal
              ? "第三方認證、貸款方案、最快3小時交車，歡迎直接到店或 LINE 預約。"
              : "免費高鐵接送、第三方認證、貸款方案，歡迎預約看車。"
            }
          </p>
          <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line mt-5 min-h-12 px-5">
            LINE 立即預約看車
          </a>
        </section>

        <div className="inner-card p-6">
          <h2 className="mb-4 text-base">其他服務地區</h2>
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">高雄在地</p>
              {LOCAL_AREAS.filter(a => a.slug !== citySlug).map(a => (
                <a key={a.slug} href={`/area/${a.slug}`} className="mb-1 block text-sm text-foreground hover:text-gold">
                  {a.name}二手車推薦
                </a>
              ))}
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">外縣市服務</p>
              {OUT_OF_CITY_AREAS.filter(a => a.slug !== citySlug).map(a => (
                <a key={a.slug} href={`/area/${a.slug}`} className="mb-1 block text-sm text-foreground hover:text-gold">
                  {a.name}二手車推薦
                </a>
              ))}
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">依預算找車</p>
              <a href="/price/under-30" className="mb-1 block text-sm text-foreground hover:text-gold">30萬以下二手車</a>
              <a href="/price/30-50" className="mb-1 block text-sm text-foreground hover:text-gold">30-50萬二手車</a>
              <a href="/price/50-80" className="mb-1 block text-sm text-foreground hover:text-gold">50-80萬二手車</a>
              <a href="/price/over-80" className="mb-1 block text-sm text-foreground hover:text-gold">80萬以上二手車</a>
              <a href="/blog" className="mb-1 block text-sm text-foreground hover:text-gold">購車攻略文章</a>
              <a href="/faq" className="mb-1 block text-sm text-foreground hover:text-gold">常見問題 FAQ</a>
            </div>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
