/**
 * Crawler HTML + sitemap paths for the nationwide tax calculator and model guides.
 */
import {
  CAR_MODELS,
  MODELS_HUB_FAQS,
  getCarModelBySlug,
  modelAnnualTaxTotal,
  vehicleMatchesModel,
} from "../shared/carModelsData";
import {
  COMMON_REFERENCE_BRACKETS,
  DISPLACEMENT_BRACKETS,
  TAX_CALCULATOR_FAQS,
  TRANSFER_FEES,
  formatTwd,
} from "../shared/taiwanCarTax";
function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function vehiclePriceText(vehicle: { priceDisplay?: string | null; price?: string | number | null }): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(vehicle.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

function vehicleListHtml(vehicles: Array<{ id: number; brand: string; model: string; modelYear?: string | null; priceDisplay?: string | null; price?: string | number | null }>): string {
  if (vehicles.length === 0) return "<p>目前沒有符合條件的在售車輛。</p>";
  const items = vehicles.map((v) => {
    const year = v.modelYear ? `${v.modelYear}年 ` : "";
    return `<li><a href="/vehicle/${v.id}">${escHtml(`${year}${v.brand} ${v.model}`)}</a>　${escHtml(vehiclePriceText(v))}</li>`;
  }).join("");
  return `<ul>${items}</ul>`;
}

export const NATIONWIDE_STATIC_PATHS = ["/tax-transfer-calculator", "/models"] as const;

export function nationwideSitemapPaths(): string[] {
  return [
    "/tax-transfer-calculator",
    "/models",
    ...CAR_MODELS.map((model) => `/models/${model.slug}`),
  ];
}

export function isKnownModelPath(path: string): boolean {
  if (path === "/models") return true;
  const match = path.match(/^\/models\/([^/]+)$/);
  return Boolean(match && getCarModelBySlug(match[1]));
}

function taxTableHtml(): string {
  const rows = DISPLACEMENT_BRACKETS.map((row) => `
            <tr>
              <td>${escHtml(row.label)}</td>
              <td>${formatTwd(row.licenseTax)}</td>
              <td>${formatTwd(row.fuelGasoline)}</td>
              <td>${formatTwd(row.fuelDiesel)}</td>
              <td>${formatTwd(row.licenseTax + row.fuelGasoline)}</td>
            </tr>`).join("");
  return `
        <table>
          <thead>
            <tr>
              <th>排氣量</th>
              <th>牌照稅</th>
              <th>汽油／油電燃料費</th>
              <th>柴油燃料費</th>
              <th>汽油合計</th>
            </tr>
          </thead>
          <tbody>${rows}
          </tbody>
        </table>`;
}

function faqHtml(faqs: Array<{ q: string; a: string }>): string {
  return faqs.map((item) => `
          <h2>${escHtml(item.q)}</h2>
          <p>${escHtml(item.a)}</p>`).join("");
}

export function taxCalculatorNoscriptInner(): string {
  const common = COMMON_REFERENCE_BRACKETS.map(
    (row) => `<li>${escHtml(row.label)}：牌照稅 ${formatTwd(row.licenseTax)} 元，汽油燃料費 ${formatTwd(row.fuelGasoline)} 元，柴油燃料費 ${formatTwd(row.fuelDiesel)} 元，汽油合計 ${formatTwd(row.licenseTax + row.fuelGasoline)} 元</li>`,
  ).join("");
  return `
        <h1>2027 汽車牌照稅、燃料稅與中古車過戶費用計算機</h1>
        <p>依自用小客車官方排氣量級距，試算全年牌照稅、燃料費，以及過戶當月按剩餘天數分攤的買賣雙方稅金與監理規費。油電車比照汽油；純電動車牌照稅得免徵至 2030 年 12 月 31 日，燃料費目前免徵。</p>
        <h2>自用小客車排氣量稅金對照表</h2>
        ${taxTableHtml()}
        <h2>常見排氣量 501–3600cc</h2>
        <ul>${common}</ul>
        <h2>中古車過戶規費</h2>
        <ul>
          <li>換發行車執照規費 ${TRANSFER_FEES.registrationCert} 元</li>
          <li>若換領新車牌，號牌費 ${TRANSFER_FEES.newPlates} 元</li>
          <li>出廠滿 10 年須臨時檢驗合格；與定期檢驗併辦時小型汽車檢驗費 ${TRANSFER_FEES.inspectionOver10Years} 元</li>
          <li>強制汽車責任保險須過戶到新車主名下，有效期間 30 日以上</li>
        </ul>
        <p>過戶當年稅金可依過戶日至 12 月 31 日的剩餘天數比例分攤，買方負擔過戶日起的部分。</p>
        ${faqHtml(TAX_CALCULATOR_FAQS)}`;
}

export function modelsHubNoscriptInner(): string {
  const items = CAR_MODELS.map((model) => `
            <li>
              <a href="/models/${escHtml(model.slug)}">${escHtml(model.displayTitle)}</a>
             　${escHtml(model.priceRangeNote)}
             　代表排氣量 ${model.displacementCc} cc，每年稅金合計 ${formatTwd(modelAnnualTaxTotal(model))} 元
            </li>`).join("");
  return `
        <h1>台灣熱門中古車款選購指南</h1>
        <p>整理 12 款台灣常見二手車的市場參考行情區間、一年牌照稅與燃料費、適合對象與看車重點。行情僅供參考，不是成交保證。</p>
        <ul>${items}
        </ul>
        <p><a href="/tax-transfer-calculator">牌照稅與過戶試算</a>　<a href="/loan-calculator">貸款試算</a></p>
        ${faqHtml(MODELS_HUB_FAQS)}`;
}

export function modelDetailNoscriptInner(
  slug: string,
  vehicles: Array<{ id: number; brand: string; model: string; modelYear?: string | null; priceDisplay?: string | null; price?: string | number | null; status?: string | null }>,
  inventoryUnavailable = false,
): string | null {
  const model = getCarModelBySlug(slug);
  if (!model) return null;
  const matching = vehicles.filter((vehicle) => vehicle.status === "available" && vehicleMatchesModel(vehicle, model));
  const fallback = vehicles.filter((vehicle) => vehicle.status === "available").slice(0, 3);
  const inventory = matching.length > 0 ? matching : fallback;
  const strengths = model.strengths.map((item) => `<li>${escHtml(item)}</li>`).join("");
  const checks = model.commonIssuesAndCheckpoints.map((item) => `<li>${escHtml(item)}</li>`).join("");
  const inventoryHeading = inventoryUnavailable
    ? "在售清單暫時無法讀取"
    : matching.length > 0
      ? `崑家目前在售的 ${escHtml(model.brand)} ${escHtml(model.modelName)}`
      : "目前沒有同款在售，先看其他第三方認證車";
  const inventoryBody = inventoryUnavailable
    ? "<p>目前無法確認在售車輛，請稍後再試，或來電 0936-812-818、LINE @825oftez 詢問。</p>"
    : vehicleListHtml(inventory);
  return `
        <h1>${escHtml(model.brand)} ${escHtml(model.modelName)} 二手車／中古車行情與通病重點</h1>
        <p>${escHtml(model.displayTitle)}</p>
        <ul>
          <li>熱門年式：${escHtml(model.popularYears)}</li>
          <li>${escHtml(model.priceRangeNote)}</li>
          <li>代表排氣量：${model.displacementCc} cc</li>
          <li>每年牌照稅：${formatTwd(model.annualLicenseTax)} 元</li>
          <li>每年燃料費：${formatTwd(model.annualFuelFee)} 元</li>
          <li>每年牌照＋燃料稅合計：${formatTwd(modelAnnualTaxTotal(model))} 元（依代表排氣量）</li>
          <li>車身型式：${escHtml(model.bodyType)}</li>
          <li>適合對象：${escHtml(model.whoItFits)}</li>
        </ul>
        <h2>優點</h2>
        <ul>${strengths}</ul>
        <h2>常見通病與看車重點</h2>
        <ul>${checks}</ul>
        <h2>${inventoryHeading}</h2>
        ${inventoryBody}
        ${faqHtml(model.faqs)}`;
}
