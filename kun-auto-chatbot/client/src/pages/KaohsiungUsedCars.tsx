import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import { trpc } from "@/lib/trpc";
import {
  KAOHSIUNG_USED_CARS_DIRECT_ANSWER,
  KAOHSIUNG_USED_CARS_FAQS,
  KAOHSIUNG_USED_CARS_H1,
  formatInventorySummary,
  isListedVehicle,
  summarizeInventory,
} from "@shared/kaohsiungUsedCars";
import { SHOP_NAP } from "@shared/shopConfig";

export default function KaohsiungUsedCars() {
  const { data: vehiclesData, isLoading } = trpc.vehicle.list.useQuery();
  const vehicles = (vehiclesData?.items ?? []).filter(isListedVehicle);
  const summary = summarizeInventory(vehicles);

  return (
    <PublicPageShell
      kicker="高雄二手車"
      title={KAOHSIUNG_USED_CARS_H1}
      description={KAOHSIUNG_USED_CARS_DIRECT_ANSWER}
      crumbs={[
        { label: "首頁", href: "/" },
        { label: "高雄二手車／中古車" },
      ]}
      bookingBar
    >
      <main className="container max-w-4xl py-10">
        <section className="inner-card mb-8 p-5" data-speakable>
          <h2 className="mb-3 text-2xl">門市資訊</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">地址</dt>
              <dd className="mt-1 text-foreground">{SHOP_NAP.addressPlain}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">營業時間</dt>
              <dd className="mt-1 text-foreground">{SHOP_NAP.hoursPublic}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">電話</dt>
              <dd className="mt-1 tabular-nums text-foreground">{SHOP_NAP.phone}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">LINE</dt>
              <dd className="mt-1 text-foreground">{SHOP_NAP.lineId}</dd>
            </div>
          </dl>
        </section>

        <section className="mb-10">
          <h2 className="mb-3 text-2xl">目前在售車輛</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            {isLoading ? "正在讀取在售車輛…" : formatInventorySummary(summary)}
          </p>
          {!isLoading && vehicles.length > 0 && (
            <ul className="divide-y divide-border border border-border bg-card">
              {vehicles.map((vehicle) => {
                const year = vehicle.modelYear ? `${vehicle.modelYear}年 ` : "";
                const price = vehicle.priceDisplay || (vehicle.price ? `${vehicle.price}萬` : "售價未提供");
                return (
                  <li key={vehicle.id}>
                    <a
                      href={`/vehicle/${vehicle.id}`}
                      className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-background"
                    >
                      <span>
                        {year}
                        {vehicle.brand} {vehicle.model}
                      </span>
                      <span className="tabular-nums text-gold">{price}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-sm">
            <a href="/" className="text-gold underline">
              回首頁看全部在售車
            </a>
          </p>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 text-2xl">常見問題</h2>
          <dl className="inner-card divide-y divide-border">
            {KAOHSIUNG_USED_CARS_FAQS.map((item) => (
              <div key={item.q} className="p-4">
                <dt className="font-medium text-foreground">{item.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="inner-card p-6 text-center">
          <h2 className="mb-2 text-xl">預約看車或詢問車況</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            電話 {SHOP_NAP.phone}，LINE {SHOP_NAP.lineId}，{SHOP_NAP.hoursPublic}。{SHOP_NAP.addressPlain}。
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href={`tel:${SHOP_NAP.phoneDigits}`} className="btn-detail min-h-12 px-5 tabular-nums">
              <Phone className="h-4 w-4" />
              {SHOP_NAP.phone}
            </a>
            <a href={SHOP_NAP.lineUrl} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
              LINE {SHOP_NAP.lineId}
            </a>
            <a href="/book-visit" className="btn-ghost min-h-12 px-5">
              預約看車
            </a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
