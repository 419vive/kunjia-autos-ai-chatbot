import { useMemo, useState } from "react";
import PublicPageShell from "@/components/PublicPageShell";
import {
  CAR_MODEL_BRANDS,
  CAR_MODELS,
  MODELS_HUB_FAQS,
  modelAnnualTaxTotal,
  modelPriceRangeShort,
} from "@shared/carModelsData";
import { formatTwd } from "@shared/taiwanCarTax";

export default function ModelsHub() {
  const [brand, setBrand] = useState("全部");
  const models = useMemo(
    () => (brand === "全部" ? CAR_MODELS : CAR_MODELS.filter((item) => item.brand === brand)),
    [brand],
  );

  return (
    <PublicPageShell
      kicker="車款攻略"
      title="台灣熱門中古車款選購指南"
      description="整理 12 款台灣常見二手車的市場參考行情區間、一年牌照稅與燃料費、適合對象與看車重點。行情僅供參考，不是成交保證。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "熱門車款" }]}
    >
      <main className="container py-10">
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="依品牌篩選">
          {["全部", ...CAR_MODEL_BRANDS].map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-chip ${brand === item ? "is-active" : ""}`}
              aria-pressed={brand === item}
              onClick={() => setBrand(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {models.map((model) => (
            <article key={model.slug} className="inner-card flex flex-col p-6">
              <p className="page-kicker">{model.brand}</p>
              <h2 className="text-2xl">{model.modelName}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{model.whoItFits}</p>
              <dl className="mt-4 grid gap-2 text-sm">
                <div className="flex justify-between gap-4 border-b border-border py-2">
                  <dt className="text-muted-foreground">市場參考區間</dt>
                  <dd className="text-right tabular-nums text-gold">{modelPriceRangeShort(model)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border py-2">
                  <dt className="text-muted-foreground">每年牌照＋燃料稅</dt>
                  <dd className="text-right tabular-nums">{formatTwd(modelAnnualTaxTotal(model))} 元<br /><span className="text-xs text-muted-foreground">代表 {formatTwd(model.displacementCc)} cc</span></dd>
                </div>
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-muted-foreground">熱門年式</dt>
                  <dd className="tabular-nums">{model.popularYears}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">台灣市場參考行情區間，非成交保證。</p>
              <a href={`/models/${model.slug}`} className="btn-primary mt-6 min-h-12 px-4">
                閱讀 {model.modelName} 攻略
              </a>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href="/tax-transfer-calculator" className="btn-detail min-h-12 px-5">牌照稅與過戶試算</a>
          <a href="/loan-calculator" className="btn-ghost min-h-12 px-5">貸款試算</a>
        </div>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl">車款攻略常見問題</h2>
          <div className="space-y-6">
            {MODELS_HUB_FAQS.map((item) => (
              <div key={item.q} className="border-l-2 border-gold pl-4">
                <h3 className="mb-2 text-base">{item.q}</h3>
                <p className="text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
