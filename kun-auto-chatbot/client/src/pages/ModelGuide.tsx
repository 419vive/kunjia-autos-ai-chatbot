import { useMemo, useState } from "react";
import { Phone } from "lucide-react";
import { useRoute } from "wouter";
import PublicPageShell from "@/components/PublicPageShell";
import { VehicleListCard } from "@/components/VehicleListCard";
import { trpc } from "@/lib/trpc";
import { getCarModelBySlug, modelAnnualTaxTotal, modelPriceRangeShort, vehicleMatchesModel } from "@shared/carModelsData";
import { formatTwd } from "@shared/taiwanCarTax";
import NotFound from "./NotFound";

const LINE_OA_URL = "https://page.line.me/825oftez";

export default function ModelGuide() {
  const [, params] = useRoute("/models/:slug");
  const slug = params?.slug ?? "";
  const model = getCarModelBySlug(slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { data: vehiclesData, isLoading, isError } = trpc.vehicle.list.useQuery(undefined, { retry: 1 });
  const vehicles = vehiclesData?.items ?? [];

  const matching = useMemo(() => {
    if (!model) return [];
    return vehicles.filter((vehicle) => vehicleMatchesModel(vehicle, model) && vehicle.status !== "sold" && vehicle.status !== "reserved");
  }, [model, vehicles]);

  const fallback = useMemo(
    () => vehicles.filter((vehicle) => vehicle.status !== "sold" && vehicle.status !== "reserved").slice(0, 3),
    [vehicles],
  );

  if (!model) return <NotFound />;

  const inventory = matching.length > 0 ? matching : fallback;
  const inventoryTitle = isLoading
    ? "正在讀取崑家在售車輛"
    : isError || inventory.length === 0
      ? "崑家在售車輛"
      : matching.length > 0
        ? `崑家目前在售的 ${model.brand} ${model.modelName}`
        : "目前沒有同款在售，先看其他第三方認證車";

  return (
    <PublicPageShell
      kicker={`${model.brand} 選購攻略`}
      title={`${model.brand} ${model.modelName} 二手車／中古車行情與通病重點`}
      description={`${model.displayTitle}。${model.priceRangeNote}。`}
      crumbs={[
        { label: "首頁", href: "/" },
        { label: "熱門車款", href: "/models" },
        { label: model.modelName },
      ]}
    >
      <main className="container max-w-4xl py-10">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="inner-card p-5">
            <p className="text-sm text-muted-foreground">市場參考區間</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-gold">{modelPriceRangeShort(model)}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{model.priceRangeNote}</p>
          </div>
          <div className="inner-card p-5">
            <p className="text-sm text-muted-foreground">排氣量</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{formatTwd(model.displacementCc)} cc</p>
            <p className="text-xs text-muted-foreground">{model.bodyType}　{model.popularYears}</p>
          </div>
          <div className="inner-card p-5">
            <p className="text-sm text-muted-foreground">每年牌照＋燃料稅合計</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{formatTwd(modelAnnualTaxTotal(model))} 元</p>
            <p className="text-xs text-muted-foreground">
              依代表排氣量 {formatTwd(model.displacementCc)} cc：牌照稅 {formatTwd(model.annualLicenseTax)}＋燃料費 {formatTwd(model.annualFuelFee)}。其他動力請用試算頁核對。
            </p>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="mb-3 text-2xl">適合對象</h2>
          <p className="text-muted-foreground">{model.whoItFits}</p>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-2xl">這款車的優點</h2>
          <ul className="space-y-3">
            {model.strengths.map((item) => (
              <li key={item} className="border-l-2 border-gold pl-4 text-sm leading-relaxed">{item}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-2xl">常見通病與看車重點</h2>
          <ol className="space-y-3">
            {model.commonIssuesAndCheckpoints.map((item, index) => (
              <li key={item} className="inner-card p-4 text-sm leading-relaxed">
                <span className="mr-2 tabular-nums text-gold">{index + 1}.</span>
                {item}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-2xl">常見問題</h2>
          <div className="inner-card divide-y divide-border">
            {model.faqs.map((item, index) => {
              const open = openFaq === index;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-start justify-between gap-3 px-4 py-4 text-left"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : index)}
                  >
                    <span className="faq-question font-medium">{item.q}</span>
                    <span className="text-muted-foreground">{open ? "−" : "+"}</span>
                  </button>
                  {open && <p className="faq-answer px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-2xl">{inventoryTitle}</h2>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">正在讀取在售車輛…</p>
          ) : isError || inventory.length === 0 ? (
            <p className="text-sm text-muted-foreground">目前沒有可顯示的在售車輛，歡迎來電 0936-812-818 或 LINE @825oftez 詢問。</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {inventory.map((vehicle) => (
                <VehicleListCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href={`/tax-transfer-calculator?cc=${model.displacementCc}&fuel=${model.fuel}`} className="btn-detail min-h-12 px-5">試算這款車的稅金</a>
          <a href="/loan-calculator" className="btn-ghost min-h-12 px-5">貸款試算</a>
        </div>

        <div className="inner-card mt-8 p-6 text-center">
          <h3 className="mb-2 text-xl">想看實車或確認車況？</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            電話 <a href="tel:0936812818" className="tabular-nums text-foreground underline-offset-2 hover:underline">0936-812-818</a>，LINE @825oftez，每日 09:30–20:00。高雄市三民區大順二路269號。
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">
              <Phone className="h-4 w-4" />
              0936-812-818
            </a>
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
              LINE @825oftez
            </a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
