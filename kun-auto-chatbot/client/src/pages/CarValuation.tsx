import { useState } from "react";
import PublicPageShell from "@/components/PublicPageShell";
import SubmitStatusButton, { type SubmitPhase } from "@/components/SubmitStatusButton";
import { allowUiMotion } from "@/lib/motionPolicy";

const BRANDS = [
  "Toyota", "Honda", "BMW", "Benz", "Mazda", "Nissan",
  "Lexus", "Ford", "Volkswagen", "Mitsubishi", "Hyundai",
  "Kia", "Subaru", "Volvo", "Audi", "Porsche"
];

const YEARS = Array.from({ length: 16 }, (_, i) => 2010 + i);

const BASE_PRICES: Record<string, number> = {
  "Toyota": 800000,
  "Honda": 750000,
  "BMW": 1500000,
  "Benz": 1600000,
  "Mazda": 700000,
  "Nissan": 700000,
  "Lexus": 1400000,
  "Ford": 600000,
  "Volkswagen": 900000,
  "Mitsubishi": 600000,
  "Hyundai": 550000,
  "Kia": 500000,
  "Subaru": 750000,
  "Volvo": 1200000,
  "Audi": 1400000,
  "Porsche": 2500000
};

interface ValuationResult {
  estimatedPrice: number;
  minPrice: number;
  maxPrice: number;
  depreciation: number;
}

export default function CarValuation() {
  const [brand, setBrand] = useState("Toyota");
  const [year, setYear] = useState(2020);
  const [model, setModel] = useState("");
  const [mileage, setMileage] = useState(50000);
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [formError, setFormError] = useState("");

  const calculateValuation = () => {
    if (!model.trim()) {
      setFormError("請輸入車型");
      setPhase("idle");
      setResult(null);
      return;
    }
    setFormError("");

    const basePrice = BASE_PRICES[brand] || 800000;
    const age = new Date().getFullYear() - year;

    let depreciationRate = 0;
    if (age === 0) depreciationRate = 0.15;
    else if (age === 1) depreciationRate = 0.25;
    else if (age <= 3) depreciationRate = 0.35 + (age - 2) * 0.08;
    else if (age <= 6) depreciationRate = 0.50 + (age - 3) * 0.08;
    else if (age <= 10) depreciationRate = 0.74 + (age - 6) * 0.04;
    else depreciationRate = 0.90;

    depreciationRate = Math.min(depreciationRate, 0.95);

    const standardMileage = (age + 1) * 15000;
    const mileageFactor = 1 - (Math.abs(mileage - standardMileage) / standardMileage) * 0.15;

    const estimatedPrice = Math.round(
      basePrice * (1 - depreciationRate) * Math.max(0.5, mileageFactor)
    );

    const minPrice = Math.round(estimatedPrice * 0.9);
    const maxPrice = Math.round(estimatedPrice * 1.1);

    setResult({
      estimatedPrice,
      minPrice,
      maxPrice,
      depreciation: depreciationRate
    });

    if (!allowUiMotion()) {
      setPhase("sent");
      return;
    }
    setPhase("sending");
    window.setTimeout(() => setPhase("sent"), 180);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      calculateValuation();
    }
  };

  return (
    <PublicPageShell
      kicker="線上估價"
      title="二手車線上估價"
      description="輸入您的愛車資訊，立即取得行情價格。估價基於市場行情，實際收購價格會依據車況而異。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "二手車估價" }]}
    >
      <main className="container max-w-4xl py-10">
        <div className="inner-card p-6 md:p-8">
          <h2 className="mb-6 text-2xl">車輛資訊</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                車型品牌 <span className="text-destructive">*</span>
              </label>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className="inner-field">
                {BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">
                出廠年份 <span className="text-destructive">*</span>
              </label>
              <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="inner-field tabular-nums">
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}年</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">
                車型 (如: RAV4, 3系列) <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="例如: RAV4"
                className="inner-field"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">里程數 (km)</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(parseInt(e.target.value) || 0)}
                onKeyPress={handleKeyPress}
                min="0"
                className="inner-field tabular-nums"
              />
            </div>
          </div>
          <SubmitStatusButton
            type="button"
            idleLabel="立即估價"
            sendingLabel="計算中…"
            sentLabel="已完成"
            phase={phase}
            onClick={calculateValuation}
            className="mt-8"
          />
          {formError && (
            <p className="mt-3 text-sm text-destructive" role="alert">{formError}</p>
          )}
        </div>

        {result && (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">預估收購價</h3>
              <p className="text-3xl font-semibold tabular-nums text-gold">
                {result.estimatedPrice.toLocaleString("zh-TW")}
              </p>
              <p className="text-xs text-muted-foreground">新台幣</p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">價格區間</h3>
              <p className="text-sm tabular-nums text-muted-foreground">
                {result.minPrice.toLocaleString("zh-TW")} ~
              </p>
              <p className="text-xl font-semibold tabular-nums">
                {result.maxPrice.toLocaleString("zh-TW")}
              </p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">車齡折舊</h3>
              <p className="text-3xl font-semibold tabular-nums">
                {(result.depreciation * 100).toFixed(0)}%
              </p>
              <p className="text-xs text-muted-foreground">距離出廠年份</p>
            </div>
          </div>
        )}

        <div className="inner-card mt-8 p-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            本估價基於台灣二手車市場平均行情。實際收購價格會依據車況、事故紀錄、里程數、內裝品質等因素進行調整。如欲取得最準確的估價，建議與我們聯繫進行現場鑑定。
          </p>
        </div>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl">常見問題</h2>
          <div className="space-y-6">
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">二手車估價的準確度有多高？</h3>
              <p className="text-sm text-muted-foreground">
                我們的線上估價是基於市場平均行情。實際收購價格可能上下浮動 5-15%，主要取決於車況、事故紀錄、保養狀況、內裝品質等因素。建議現場鑑定以取得最精準的估價。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">估價包含哪些因素？</h3>
              <p className="text-sm text-muted-foreground">
                估價考慮品牌、年份、里程數、折舊率等基本因素。不含：事故紀錄、泡水狀況、維修紀錄、內裝品質等。這些因素會在現場鑑定時詳細評估。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">如何取得準確的估價？</h3>
              <p className="text-sm text-muted-foreground">
                歡迎致電 0936-812-818 或 LINE 聯繫（@825oftez），我們的專業鑑定師會為您提供詳細的現場估價。高雄地區可免費上門鑑定，外縣市亦提供估價服務。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">賣車流程需要多久？</h3>
              <p className="text-sm text-muted-foreground">
                從估價、簽約到完成過戶，最快可在 1-3 個工作天內完成。
              </p>
            </div>
            <div className="border-l-2 border-gold pl-4">
              <h3 className="mb-2 text-base">換車時可以直接折扣嗎？</h3>
              <p className="text-sm text-muted-foreground">
                可以。我們提供舊車折扣方案。您可以在購車時，將舊車作為折扣抵用。
              </p>
            </div>
          </div>
        </section>

        <section className="inner-card mt-12 p-6 text-center">
          <h2 className="mb-2 text-xl">還想深入了解二手車？</h2>
          <p className="mb-6 text-sm text-muted-foreground">瀏覽購車攻略，或直接預約看車。</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="/blog" className="btn-primary min-h-12 px-5">購車攻略</a>
            <a href="/loan-inquiry" className="btn-detail min-h-12 px-5">貸款評估</a>
            <a href="/book-visit" className="btn-detail min-h-12 px-5">預約看車</a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
