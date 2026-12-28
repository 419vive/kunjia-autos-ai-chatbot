import { useMemo, useState } from "react";
import { Phone } from "lucide-react";
import PublicPageShell from "@/components/PublicPageShell";
import {
  COMMON_REFERENCE_BRACKETS,
  DISPLACEMENT_BRACKETS,
  TAX_CALCULATOR_FAQS,
  TRANSFER_FEES,
  calculateTransferCost,
  clampTaxYear,
  clampVehicleAge,
  formatTwd,
  type FuelKind,
} from "@shared/taiwanCarTax";

const LINE_OA_URL = "https://page.line.me/825oftez";

const FUEL_OPTIONS: Array<{ id: FuelKind; label: string }> = [
  { id: "gasoline", label: "汽油" },
  { id: "hybrid", label: "油電" },
  { id: "diesel", label: "柴油" },
  { id: "electric", label: "純電動" },
];

function isFuelKind(value: string | null): value is FuelKind {
  return value === "gasoline" || value === "hybrid" || value === "diesel" || value === "electric";
}

function readCalculatorQuery(): { cc: number; fuel: FuelKind } {
  if (typeof window === "undefined") return { cc: 1798, fuel: "gasoline" };
  const params = new URLSearchParams(window.location.search);
  const parsedCc = parseInt(params.get("cc") || "", 10);
  const fuelParam = params.get("fuel");
  return {
    cc: Number.isFinite(parsedCc) && parsedCc > 0 && parsedCc <= 9000 ? parsedCc : 1798,
    fuel: isFuelKind(fuelParam) ? fuelParam : "gasoline",
  };
}

function initialTransferDate(): { year: number; month: number; day: number } {
  const today = new Date();
  if (today.getFullYear() === 2027) {
    return { year: 2027, month: today.getMonth() + 1, day: today.getDate() };
  }
  return { year: 2027, month: 1, day: 1 };
}

export default function TaxTransferCalculator() {
  const query = readCalculatorQuery();
  const initialDate = initialTransferDate();
  const [fuel, setFuel] = useState<FuelKind>(query.fuel);
  const [cc, setCc] = useState(query.cc);
  const [year, setYear] = useState(initialDate.year);
  const [month, setMonth] = useState(initialDate.month);
  const [day, setDay] = useState(initialDate.day);
  const [age, setAge] = useState(6);
  const [replacePlates, setReplacePlates] = useState(false);
  const [chargeInspection, setChargeInspection] = useState(false);

  const result = useMemo(
    () =>
      calculateTransferCost({
        displacementCc: cc,
        fuel,
        year,
        month,
        day,
        replacePlates,
        vehicleAgeYears: age,
        chargeInspectionFee: chargeInspection,
      }),
    [cc, fuel, year, month, day, replacePlates, age, chargeInspection],
  );

  return (
    <PublicPageShell
      kicker="稅費試算"
      title="2027 汽車牌照稅、燃料稅與中古車過戶費用計算機"
      description="依自用小客車官方排氣量級距，試算全年牌照稅、燃料費，以及過戶當月按剩餘天數分攤的買賣雙方稅金與監理規費。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "稅費與過戶試算" }]}
    >
      <main className="container max-w-4xl py-10">
        <div className="inner-card p-6 md:p-8">
          <h2 className="mb-6 text-2xl">試算條件</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">燃料種類</legend>
              <div className="flex flex-wrap gap-2">
                {FUEL_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`filter-chip ${fuel === option.id ? "is-active" : ""}`}
                    aria-pressed={fuel === option.id}
                    onClick={() => setFuel(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">油電車依排氣量比照汽油課徵；純電動車目前免徵牌照稅與燃料費。</p>
            </fieldset>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="tax-cc">排氣量（cc）</label>
              <input
                id="tax-cc"
                type="number"
                min={1}
                max={9000}
                value={cc}
                onChange={(e) => setCc(parseInt(e.target.value, 10) || 0)}
                className="inner-field tabular-nums"
                disabled={fuel === "electric"}
              />
              <p className="mt-1 text-xs text-muted-foreground">請以行照汽缸總排氣量為準，例如 1798、1998。</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="tax-year">過戶年份</label>
              <input
                id="tax-year"
                type="number"
                min={2026}
                max={2030}
                value={year}
                onChange={(e) => setYear(clampTaxYear(parseInt(e.target.value, 10)))}
                className="inner-field tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="tax-month">過戶月份</label>
                <select
                  id="tax-month"
                  value={month}
                  onChange={(e) => setMonth(parseInt(e.target.value, 10))}
                  className="inner-field"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>{m} 月</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="tax-day">過戶日期</label>
                <input
                  id="tax-day"
                  type="number"
                  min={1}
                  max={31}
                  value={day}
                  onChange={(e) => setDay(parseInt(e.target.value, 10) || 1)}
                  className="inner-field tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="tax-age">車齡（出廠年數）</label>
              <input
                id="tax-age"
                type="number"
                min={0}
                max={40}
                value={age}
                onChange={(e) => setAge(clampVehicleAge(parseInt(e.target.value, 10)))}
                className="inner-field tabular-nums"
              />
              <p className="mt-1 text-xs text-muted-foreground">出廠滿 10 年過戶前須臨時檢驗合格。</p>
            </div>
            <div className="space-y-3">
              <label className="flex min-h-11 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={replacePlates}
                  onChange={(e) => setReplacePlates(e.target.checked)}
                  className="h-5 w-5"
                />
                同時換領新車牌（號牌費 {TRANSFER_FEES.newPlates} 元）
              </label>
              <label className="flex min-h-11 items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={chargeInspection}
                  onChange={(e) => setChargeInspection(e.target.checked)}
                  className="h-5 w-5"
                />
                10 年以上且需繳檢驗費（小型汽車 {TRANSFER_FEES.inspectionOver10Years} 元）
              </label>
            </div>
          </div>
        </div>

        {result ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">全年牌照稅＋燃料費</h3>
              <p className="text-3xl font-semibold tabular-nums text-gold">{formatTwd(result.annualTotal)}</p>
              <p className="text-xs text-muted-foreground">{result.bracketLabel}　新台幣／年</p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">買方分攤稅金</h3>
              <p className="text-2xl font-semibold tabular-nums">
                {formatTwd(result.buyerLicenseShare + result.buyerFuelShare)}
              </p>
              <p className="text-xs text-muted-foreground">
                剩餘 {result.remainingDays}／{result.daysInYear} 天
              </p>
            </div>
            <div className="inner-card p-6">
              <h3 className="mb-2 text-sm text-muted-foreground">買方過戶當下現金</h3>
              <p className="text-2xl font-semibold tabular-nums">{formatTwd(result.buyerCashAtTransfer)}</p>
              <p className="text-xs text-muted-foreground">含稅金分攤、行照規費與勾選項目</p>
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">請輸入有效的排氣量與過戶日期。</p>
        )}

        {result && (
          <div className="inner-card mt-8 overflow-x-auto p-6">
            <h2 className="mb-4 text-2xl">費用明細</h2>
            <table className="spec-table">
              <tbody>
                <tr><th>牌照稅（全年）</th><td>{formatTwd(result.licenseTax)} 元</td></tr>
                <tr><th>燃料費（全年）</th><td>{formatTwd(result.fuelFee)} 元</td></tr>
                <tr><th>賣方牌照稅分攤</th><td>{formatTwd(result.sellerLicenseShare)} 元</td></tr>
                <tr><th>買方牌照稅分攤</th><td>{formatTwd(result.buyerLicenseShare)} 元</td></tr>
                <tr><th>賣方燃料費分攤</th><td>{formatTwd(result.sellerFuelShare)} 元</td></tr>
                <tr><th>買方燃料費分攤</th><td>{formatTwd(result.buyerFuelShare)} 元</td></tr>
                <tr><th>行照規費</th><td>{formatTwd(result.registrationCert)} 元</td></tr>
                <tr><th>換領新車牌</th><td>{formatTwd(result.plateFee)} 元</td></tr>
                <tr><th>臨時／定期檢驗</th><td>{result.needsInspection ? `${formatTwd(result.inspectionFee)} 元` : "未滿 10 年，過戶免臨時檢驗"}</td></tr>
              </tbody>
            </table>
            {result.electricExempt && (
              <p className="mt-4 text-sm text-muted-foreground">
                完全以電能為動力的電動小客車，牌照稅地方政府得免徵至 2030 年 12 月 31 日；燃料費目前免徵。實際以車籍所在地公告為準。
              </p>
            )}
            {result.needsInspection && (
              <p className="mt-4 text-sm text-muted-foreground">
                出廠滿 10 年須先臨時檢驗合格。過戶日前 3 個月內已定檢或臨檢合格可免再驗。單純過戶臨時檢驗依監理所規定可能免收檢驗費；與定期檢驗併辦時小型汽車為 450 元。
              </p>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              強制汽車責任保險須過戶到新車主名下，有效期間應在 30 日以上，否則不得辦理過戶。強制險保費另向保險公司繳納，不列入上表。
            </p>
          </div>
        )}

        <section className="mt-12">
          <h2 className="mb-4 text-2xl">常見排氣量對照表（501–3600cc）</h2>
          <p className="mb-4 text-sm text-muted-foreground">自用小客車全年金額，單位新台幣元。油電比照汽油。</p>
          <div className="space-y-3 md:hidden">
            {COMMON_REFERENCE_BRACKETS.map((row) => (
              <div key={row.id} className="inner-card p-4">
                <p className="font-medium tabular-nums">{row.label}</p>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div><dt className="text-muted-foreground">牌照稅</dt><dd className="tabular-nums">{formatTwd(row.licenseTax)}</dd></div>
                  <div><dt className="text-muted-foreground">汽油／油電燃料費</dt><dd className="tabular-nums">{formatTwd(row.fuelGasoline)}</dd></div>
                  <div><dt className="text-muted-foreground">柴油燃料費</dt><dd className="tabular-nums">{formatTwd(row.fuelDiesel)}</dd></div>
                  <div><dt className="text-muted-foreground">汽油合計</dt><dd className="tabular-nums text-gold">{formatTwd(row.licenseTax + row.fuelGasoline)}</dd></div>
                </dl>
              </div>
            ))}
          </div>
          <div className="inner-card hidden overflow-x-auto p-4 md:block md:p-6">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-3 pr-3 font-medium">排氣量</th>
                  <th className="py-3 pr-3 font-medium">牌照稅</th>
                  <th className="py-3 pr-3 font-medium">汽油／油電燃料費</th>
                  <th className="py-3 pr-3 font-medium">柴油燃料費</th>
                  <th className="py-3 font-medium">汽油合計</th>
                </tr>
              </thead>
              <tbody>
                {COMMON_REFERENCE_BRACKETS.map((row) => (
                  <tr key={row.id} className="border-b border-border last:border-b-0">
                    <td className="py-3 pr-3 tabular-nums">{row.label}</td>
                    <td className="py-3 pr-3 tabular-nums">{formatTwd(row.licenseTax)}</td>
                    <td className="py-3 pr-3 tabular-nums">{formatTwd(row.fuelGasoline)}</td>
                    <td className="py-3 pr-3 tabular-nums">{formatTwd(row.fuelDiesel)}</td>
                    <td className="py-3 tabular-nums text-gold">{formatTwd(row.licenseTax + row.fuelGasoline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            完整官方級距含 500cc 以下至 7801cc 以上，共 {DISPLACEMENT_BRACKETS.length} 級。本試算僅供參考，實際稅費以稅捐處與公路監理機關核定為準。
          </p>
        </section>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl">過戶與稅金常見問題</h2>
          <div className="space-y-6">
            {TAX_CALCULATOR_FAQS.map((item) => (
              <div key={item.q} className="border-l-2 border-gold pl-4">
                <h3 className="mb-2 text-base">{item.q}</h3>
                <p className="text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="inner-card mt-8 p-6 text-center">
          <h3 className="mb-2 text-xl">需要協助過戶或看車？</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            崑家汽車可協助代辦過戶。電話 <a href="tel:0936812818" className="tabular-nums text-foreground underline-offset-2 hover:underline">0936-812-818</a>，LINE @825oftez，每日 09:30–20:00。
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:0936812818" className="btn-detail min-h-12 px-5 tabular-nums">
              <Phone className="h-4 w-4" />
              0936-812-818
            </a>
            <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" className="btn-line min-h-12 px-5">
              LINE 諮詢
            </a>
            <a href="/models" className="btn-ghost min-h-12 px-5">熱門車款攻略</a>
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
