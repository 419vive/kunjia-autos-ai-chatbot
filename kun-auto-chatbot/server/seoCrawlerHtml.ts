/**
 * Server-rendered crawler HTML for inner pages.
 * Injected into <noscript> so non-JS bots can read page-specific copy
 * without affecting React hydration (noscript is ignored when JS runs).
 */
import * as db from "./db";
import { blogPosts } from "../client/src/data/blogPosts";
import { getFaqPageItems } from "../shared/faqPageData";
import { SERVICE_AREAS } from "../client/src/data/serviceAreas";
import {
  SHOP_ADDRESS_PLAIN,
  SHOP_LINE_ID,
  SHOP_NAP,
  SHOP_PHONE,
  yearsInBusiness,
} from "../shared/shopConfig";
import {
  KAOHSIUNG_USED_CARS_DIRECT_ANSWER,
  KAOHSIUNG_USED_CARS_FAQS,
  KAOHSIUNG_USED_CARS_H1,
  KAOHSIUNG_USED_CARS_PATH,
  formatInventorySummary,
  isListedVehicle,
  summarizeInventory,
} from "../shared/kaohsiungUsedCars";
import {
  isKnownModelPath,
  modelDetailNoscriptInner,
  modelsHubNoscriptInner,
  taxCalculatorNoscriptInner,
} from "./seoNationwideHtml";
import {
  INSPECTION_COST_H1,
  INSPECTION_COST_SLUG,
  LOAN_CALCULATOR_FAQS,
  LOAN_CALCULATOR_H1,
  LOAN_GSC_ANSWER,
  LOAN_GSC_QUESTION,
} from "../shared/rankingAttackSeo";

const LINE_OA_URL = SHOP_NAP.lineUrl;
const SHOP_HOURS_PUBLIC = SHOP_NAP.hoursPublic;

export const PRICE_RANGES: Record<string, { label: string; h1: string; description: string; filter: (price: number) => boolean }> = {
  "under-30": {
    label: "30萬以下",
    h1: "30萬以下二手車推薦｜崑家汽車",
    description: "預算有限也能找到好車。崑家汽車精選30萬以下優質二手車，每台車況透明、第三方認證。",
    filter: (p) => p < 30,
  },
  "30-50": {
    label: "30-50萬",
    h1: "30-50萬二手車推薦｜崑家汽車",
    description: "30至50萬預算，是二手車市場最熱門的區間。崑家汽車提供各式車款，品質保證、車況透明。",
    filter: (p) => p >= 30 && p < 50,
  },
  "50-80": {
    label: "50-80萬",
    h1: "50-80萬二手車推薦｜崑家汽車",
    description: "中高價位區間，進口車款、SUV 皆有。崑家汽車嚴選50至80萬二手車，品牌多元、車況優良。",
    filter: (p) => p >= 50 && p < 80,
  },
  "over-80": {
    label: "80萬以上",
    h1: "80萬以上二手車推薦｜崑家汽車",
    description: "崑家汽車提供80萬以上精選二手車，每台皆經過嚴格車況檢驗。",
    filter: (p) => p >= 80,
  },
};

export const AREA_SLUGS = Object.keys(SERVICE_AREAS);

/** Brands the site already links to from footer / blog chrome. */
export const KNOWN_BRANDS = [
  "Toyota", "Honda", "BMW", "Benz", "Mazda", "Nissan",
  "Ford", "Volkswagen", "Mitsubishi", "Lexus", "Hyundai", "Kia",
  "Suzuki",
];

export function isKnownBrandName(brand: string): boolean {
  const normalized = brand.trim().toLowerCase();
  return KNOWN_BRANDS.some((item) => item.toLowerCase() === normalized);
}

export async function isRecognizedBrandSlug(brand: string): Promise<boolean> {
  const normalized = brand.trim();
  if (!normalized) return false;
  if (isKnownBrandName(normalized)) return true;
  try {
    const vehicles = await db.getAllVehicles();
    return vehicles.some((v: { brand?: string }) => String(v.brand || "").toLowerCase() === normalized.toLowerCase());
  } catch {
    return false;
  }
}

export const STATIC_PUBLIC_PATHS = new Set([
  "/",
  "/about",
  "/car-valuation",
  "/media",
  "/chat",
  "/loan-inquiry",
  "/book-visit",
  "/faq",
  "/blog",
  "/loan-calculator",
  "/tax-transfer-calculator",
  "/models",
  "/sell-car-kaohsiung",
  KAOHSIUNG_USED_CARS_PATH,
  "/guarantee",
  "/line",
  "/contact",
  "/404",
]);

export function normalizeSeoPath(url: string): string {
  let path = (url.split("?")[0] || "/").trim() || "/";
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path;
}

export function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function vehiclePriceText(vehicle: { priceDisplay?: string | null; price?: string | number | null }): string {
  const display = (vehicle.priceDisplay ?? "").trim();
  if (display) return display;
  const amount = Number(vehicle.price);
  if (!Number.isFinite(amount) || amount <= 0) return "售價未提供";
  return `${amount}萬`;
}

export function isSoldOrReserved(status: string | null | undefined): boolean {
  return status === "sold" || status === "reserved";
}

export function vehicleCrawlerTitle(vehicle: {
  brand: string;
  model: string;
  modelYear?: string | null;
  status?: string | null;
}): string {
  const name = `${vehicle.brand} ${vehicle.model}`.trim();
  const year = vehicle.modelYear ? `${vehicle.modelYear}年` : "";
  const core = `${year ? `${year} ` : ""}${name}`.trim();
  return isSoldOrReserved(vehicle.status) ? `【已售出】${core}` : core;
}

function specLine(label: string, value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value).trim();
  return `<li>${escHtml(label)}：${escHtml(text || "未提供")}</li>`;
}

function contactBlock(): string {
  return `
        <h2>聯絡崑家汽車</h2>
        <p>電話：<a href="tel:+886${SHOP_NAP.phoneDigits.slice(1)}">${SHOP_PHONE}</a></p>
        <p>營業時間：${SHOP_HOURS_PUBLIC}</p>
        <p>LINE：<a href="${LINE_OA_URL}">${SHOP_LINE_ID}</a></p>
        <p>地址：${escHtml(SHOP_ADDRESS_PLAIN)}</p>`;
}

export function wrapNoscript(inner: string): string {
  return `    <noscript>
      <div style="max-width:800px;margin:2rem auto;padding:1rem;font-family:system-ui,sans-serif;color:#1A1917;background:#F8F6F1;">
        ${inner}
        ${contactBlock()}
        <p>本網站需要 JavaScript 才能正常使用。如需諮詢，請撥打 ${SHOP_PHONE} 或加入 <a href="${LINE_OA_URL}">LINE 官方帳號</a>。</p>
      </div>
    </noscript>`;
}

export function vehicleListHtml(vehicles: Array<{ id: number; brand: string; model: string; modelYear?: string | null; priceDisplay?: string | null; price?: string | number | null }>): string {
  if (vehicles.length === 0) return "<p>目前沒有符合條件的在售車輛。</p>";
  const items = vehicles.map((v) => {
    const year = v.modelYear ? `${v.modelYear}年 ` : "";
    return `<li><a href="/vehicle/${v.id}">${escHtml(`${year}${v.brand} ${v.model}`)}</a>　${escHtml(vehiclePriceText(v))}</li>`;
  }).join("");
  return `<ul>${items}</ul>`;
}

async function availableVehicles(): Promise<any[]> {
  try {
    return await db.getAllVehicles();
  } catch {
    return [];
  }
}

export async function generateKaohsiungUsedCarsHtml(): Promise<string> {
  const vehicles = (await availableVehicles()).filter(isListedVehicle);
  const summary = summarizeInventory(vehicles);
  const inventoryItems = vehicles.map((vehicle) => {
    const year = vehicle.modelYear ? `${vehicle.modelYear}年 ` : "";
    return `<li><a href="/vehicle/${vehicle.id}">${escHtml(`${year}${vehicle.brand} ${vehicle.model}`)}</a>　${escHtml(vehiclePriceText(vehicle))}</li>`;
  }).join("");
  const faqItems = KAOHSIUNG_USED_CARS_FAQS.map((item) => `
          <h2>${escHtml(item.q)}</h2>
          <p>${escHtml(item.a)}</p>`).join("");
  return `
        <h1>${escHtml(KAOHSIUNG_USED_CARS_H1)}</h1>
        <p>${escHtml(KAOHSIUNG_USED_CARS_DIRECT_ANSWER)}</p>
        <h2>門市資訊</h2>
        <p>地址：${escHtml(SHOP_ADDRESS_PLAIN)}</p>
        <p>營業時間：${SHOP_HOURS_PUBLIC}</p>
        <p>電話：<a href="tel:+886${SHOP_NAP.phoneDigits.slice(1)}">${SHOP_PHONE}</a></p>
        <p>LINE：<a href="${LINE_OA_URL}">${SHOP_LINE_ID}</a></p>
        <h2>目前在售車輛</h2>
        <p>${escHtml(formatInventorySummary(summary))}</p>
        ${vehicles.length > 0 ? `<ul>${inventoryItems}</ul>` : ""}
        <h2>常見問題</h2>
        ${faqItems}
        <p><a href="/">回首頁看全部在售車</a>　<a href="/book-visit">預約看車</a></p>`;
}

export async function generateCrawlerNoscript(path: string, notFound: boolean): Promise<string | null> {
  if (path === "/") return null;

  const vehicleMatch = path.match(/^\/vehicle\/(\d+)$/);
  if (vehicleMatch) {
    const vehicle = await db.getVehicleById(parseInt(vehicleMatch[1], 10));
    if (!vehicle) {
      return wrapNoscript(`
        <h1>找不到這台車</h1>
        <p>這台車可能已售出或連結有誤。</p>
        <p><a href="/">瀏覽所有車輛</a></p>`);
    }
    const title = vehicleCrawlerTitle(vehicle);
    const price = vehiclePriceText(vehicle);
    const sold = isSoldOrReserved(vehicle.status);
    const description = vehicle.description ? stripHtml(String(vehicle.description)) : "";
    const features = vehicle.features ? stripHtml(String(vehicle.features)) : "";
    return wrapNoscript(`
        <h1>${escHtml(title)}</h1>
        <p>售價：${escHtml(price)}</p>
        ${sold ? "<p>此車輛已售出。歡迎瀏覽其他在售車款，或來電／LINE 詢問類似車輛。</p>" : ""}
        <h2>車輛規格</h2>
        <ul>
          ${specLine("年式", vehicle.modelYear ? `${vehicle.modelYear}年` : "")}
          ${specLine("里程", vehicle.mileage)}
          ${specLine("外裝", vehicle.color)}
          ${specLine("排氣量", vehicle.displacement)}
          ${specLine("變速系統", vehicle.transmission)}
          ${specLine("燃料", vehicle.fuelType)}
          ${specLine("所在地", vehicle.location || "高雄")}
        </ul>
        ${description ? `<h2>車源說明</h2><p>${escHtml(description)}</p>` : ""}
        ${features ? `<h2>亮點配備</h2><p>${escHtml(features)}</p>` : ""}`);
  }

  if (path.startsWith("/blog/")) {
    const slug = path.replace("/blog/", "");
    const post = blogPosts.find((p) => p.slug === slug);
    if (!post) {
      return wrapNoscript(`
        <h1>找不到這篇文章</h1>
        <p>文章可能已移除或連結有誤。</p>
        <p><a href="/blog">回到購車攻略</a></p>`);
    }
    // Inspection-cost article keeps real <a href> tags so crawlers see the
    // in-article links. Other posts still emit stripped text. FAQ lives in
    // post.content only — do not append INSPECTION_COST_FAQS again.
    if (slug === INSPECTION_COST_SLUG) {
      return wrapNoscript(`
        <h1>${escHtml(INSPECTION_COST_H1)}</h1>
        <p>發佈日期：${escHtml(post.publishedAt)}</p>
        <p>${escHtml(post.description)}</p>
        <div>${post.content}</div>`);
    }
    const body = stripHtml(post.content);
    return wrapNoscript(`
        <h1>${escHtml(post.title)}</h1>
        <p>發佈日期：${escHtml(post.publishedAt)}</p>
        <p>${escHtml(post.description)}</p>
        <div>${escHtml(body)}</div>`);
  }

  if (path === KAOHSIUNG_USED_CARS_PATH) {
    return wrapNoscript(await generateKaohsiungUsedCarsHtml());
  }

  if (path === "/faq") {
    const faqs = getFaqPageItems();
    const items = faqs.map((item) => `
          <h2>${escHtml(item.question)}</h2>
          <p>${escHtml(item.answer)}</p>`).join("");
    return wrapNoscript(`
        <h1>常見問題 FAQ｜崑家汽車</h1>
        <p>買二手車常見問題一次解答：購車、貸款、認證、過戶、高雄二手車市場資訊。</p>
        ${items}`);
  }

  if (path === "/about") {
    const years = yearsInBusiness();
    return wrapNoscript(`
        <h1>關於崑家汽車</h1>
        <p>高雄在地${years}年二手車經銷商，以正派經營、透明定價、專業服務聞名於高雄及南部。</p>
        <h2>崑家汽車的故事</h2>
        <p>崑家汽車成立於1986年，至今已在高雄扎根${years}年。我們從最初的小規模二手車買賣，逐步成長為高雄三民區大順二路上的知名車行。</p>
        <p>${years}年的經營中，我們見證了台灣汽車市場的演變，也承諾始終如一地提供正派、透明的服務。崑家汽車以實在價格和誠心待客闖出口碑，成為許多高雄人、甚至台南、屏東、嘉義、台中客人的信任選擇。</p>
        <h2>我們的核心價值</h2>
        <ul>
          <li>正派經營：不誇大不隱瞞，每台車的里程、車況、歷史完全透明。</li>
          <li>全車第三方認證：每台車都有書面認證報告。</li>
          <li>實車實價：標價就是成交價，無隱藏費用。</li>
          <li>高效交車：最快3小時即可完成過戶及交車手續。</li>
        </ul>`);
  }

  if (path === "/book-visit") {
    return wrapNoscript(`
        <h1>預約看車</h1>
        <p>預約到店看車，核實車輛在店。每日 09:30–20:00。</p>
        <p>線上預約到崑家汽車看車，外縣市免費接駁、台中以南皆可到府接送。看車完全免費無壓力。</p>`);
  }

  if (path === "/tax-transfer-calculator") {
    return wrapNoscript(taxCalculatorNoscriptInner());
  }

  if (path === "/models") {
    return wrapNoscript(modelsHubNoscriptInner());
  }

  if (path.startsWith("/models/")) {
    const slug = path.replace("/models/", "");
    const vehicles = await availableVehicles();
    const inner = modelDetailNoscriptInner(slug, vehicles);
    if (!inner) {
      return wrapNoscript(`
        <h1>找不到這個頁面</h1>
        <p>這個網址不存在，或車輛／文章已下架。歡迎回到首頁瀏覽崑家汽車目前在售的二手車。</p>
        <p><a href="/">回到首頁看全部車款</a></p>`);
    }
    return wrapNoscript(inner);
  }

  if (path === "/car-valuation") {
    return wrapNoscript(`
        <h1>二手車線上估價</h1>
        <p>輸入您的愛車資訊，立即取得行情價格。估價基於市場行情，實際收購價格會依據車況而異。</p>
        <p>本估價基於台灣二手車市場平均行情。實際收購價格會依據車況、事故紀錄、里程數、內裝品質等因素進行調整。如欲取得最準確的估價，建議與我們聯繫進行現場鑑定。</p>
        <p>崑家汽車提供免費舊車估價、高價收購、以舊換新服務。</p>`);
  }

  if (path === "/media") {
    return wrapNoscript(`
        <h1>媒體報導與合作夥伴</h1>
        <p>崑家汽車歡迎媒體報導、新聞媒體合作與商業夥伴洽詢。</p>
        <p>高雄在地${yearsInBusiness()}年二手車商，全車第三方認證，深獲媒體與消費者信賴。</p>`);
  }

  if (path === "/blog") {
    const posts = blogPosts.filter((p, i, arr) => arr.findIndex((x) => x.slug === p.slug) === i);
    const items = posts.map((p) => `<li><a href="/blog/${escHtml(p.slug)}">${escHtml(p.title)}</a>　${escHtml(p.publishedAt)}</li>`).join("");
    return wrapNoscript(`
        <h1>二手車攻略｜崑家汽車購車指南</h1>
        <p>完整購車指南：買車注意事項、貸款攻略、過戶流程、高雄二手車市場資訊。</p>
        <ul>${items}</ul>`);
  }

  if (path.startsWith("/brand/")) {
    const brand = decodeURIComponent(path.replace("/brand/", "")).trim();
    if (!(await isRecognizedBrandSlug(brand))) {
      return wrapNoscript(`
        <h1>找不到這個頁面</h1>
        <p>這個網址不存在，或車輛／文章已下架。歡迎回到首頁瀏覽崑家汽車目前在售的二手車。</p>
        <p><a href="/">回到首頁看全部車款</a></p>`);
    }
    const vehicles = (await availableVehicles()).filter((v: any) => String(v.brand).toLowerCase() === brand.toLowerCase());
    return wrapNoscript(`
        <h1>${escHtml(brand)} 二手車推薦｜崑家汽車 高雄</h1>
        <p>崑家汽車提供精選${escHtml(brand)}二手車，每台車況透明、第三方認證。</p>
        <p>共找到 ${vehicles.length} 台 ${escHtml(brand)} 二手車</p>
        ${vehicleListHtml(vehicles)}`);
  }

  if (path.startsWith("/price/")) {
    const rangeSlug = path.replace("/price/", "");
    const range = PRICE_RANGES[rangeSlug];
    if (!range) return null;
    const vehicles = (await availableVehicles()).filter((v: any) => range.filter(Number(v.price) || 0));
    return wrapNoscript(`
        <h1>${escHtml(range.h1)}</h1>
        <p>${escHtml(range.description)}</p>
        <p>共找到 ${vehicles.length} 台${escHtml(range.label)}二手車</p>
        ${vehicleListHtml(vehicles)}`);
  }

  if (path.startsWith("/area/")) {
    const slug = path.replace("/area/", "");
    const area = SERVICE_AREAS[slug];
    if (!area) return null;
    const vehicles = await availableVehicles();
    return wrapNoscript(`
        <h1>${escHtml(area.name)}二手車推薦｜崑家汽車 高雄</h1>
        <p>${escHtml(area.description)}</p>
        <p>${escHtml(area.distance)}　車程${escHtml(area.driveTime)}。${escHtml(area.shuttleNote)}</p>
        <h2>在售車輛</h2>
        ${vehicleListHtml(vehicles)}`);
  }

  if (path === "/loan-calculator") {
    const faqs = LOAN_CALCULATOR_FAQS.map((item) => `
          <h2>${escHtml(item.q)}</h2>
          <p>${escHtml(item.a)}</p>`).join("");
    return wrapNoscript(`
        <h1>${escHtml(LOAN_CALCULATOR_H1)}</h1>
        <h2>${escHtml(LOAN_GSC_QUESTION)}</h2>
        <p>${escHtml(LOAN_GSC_ANSWER)}</p>
        <p><a href="#loan-amount">貸款金額</a>　<a href="#loan-months">分期期數</a>　<a href="#loan-rate">年利率</a>　<a href="/loan-inquiry">貸款諮詢</a>　<a href="${LINE_OA_URL}">LINE ${SHOP_NAP.lineId}</a></p>
        <p id="loan-amount">貸款金額：在這一頁輸入要貸的金額。</p>
        <p id="loan-months">分期期數：常見 12～60 期。</p>
        <p id="loan-rate">年利率：以銀行審核為準。</p>
        <p>二手車可以貸幾期？一般常見 12～60 期，視車齡、車價與個人信用條件而定。最高可貸期數與貸款成數以銀行審核為準。</p>
        <p>輸入車價、期數與利率，可立即試算月付金額。崑家汽車提供高雄免費貸款評估。</p>
        ${faqs}`);
  }

  const staticCopy: Record<string, { h1: string; body: string }> = {
    "/chat": { h1: "線上諮詢｜崑家汽車", body: "崑家汽車AI智慧客服，線上為你解答二手車相關問題。即時諮詢車況、價格、貸款方案。" },
    "/loan-inquiry": { h1: "二手車貸款諮詢｜崑家汽車", body: "崑家汽車提供專業二手車貸款服務，合作多家銀行、最快一天核准、貸款成數50%-80%。" },
    "/loan-calculator": { h1: LOAN_CALCULATOR_H1, body: "二手車可以貸幾期？一般常見 12～60 期，視車齡、車價與個人信用條件而定。本頁可立即試算貸款成數、利率與月付金額。崑家汽車提供高雄免費貸款評估。" },
    "/sell-car-kaohsiung": { h1: "高雄二手車收購｜崑家汽車", body: `想賣車？崑家汽車高雄在地${yearsInBusiness()}年，提供免費估價、高價收購服務。` },
    "/guarantee": { h1: "購車保障｜崑家汽車", body: "崑家汽車購車保障：全車第三方認證、實車實價、保證里程、1年保固。" },
    "/line": { h1: "LINE 聯絡崑家汽車", body: "加入 LINE 官方帳號 @825oftez 詢問車況與預約看車。" },
    "/contact": { h1: "聯絡崑家汽車", body: "電話 0936-812-818，LINE @825oftez，高雄市三民區大順二路269號。" },
  };
  const copy = staticCopy[path];
  if (copy) {
    return wrapNoscript(`
        <h1>${escHtml(copy.h1)}</h1>
        <p>${escHtml(copy.body)}</p>`);
  }

  if (notFound || path === "/404") {
    return wrapNoscript(`
        <h1>找不到這個頁面</h1>
        <p>這個網址不存在，或車輛／文章已下架。歡迎回到首頁瀏覽崑家汽車目前在售的二手車。</p>
        <p><a href="/">回到首頁看全部車款</a></p>`);
  }

  return wrapNoscript(`
        <h1>崑家汽車</h1>
        <p>高雄在地二手車行，全車第三方認證、實車實價。</p>`);
}

export async function resolveSeoHttpStatus(path: string): Promise<number> {
  if (path.startsWith("/admin")) return 200;
  if (STATIC_PUBLIC_PATHS.has(path)) return path === "/404" ? 404 : 200;

  const vehicleMatch = path.match(/^\/vehicle\/(\d+)$/);
  if (vehicleMatch) {
    try {
      const vehicle = await db.getVehicleById(parseInt(vehicleMatch[1], 10));
      return vehicle ? 200 : 404;
    } catch {
      return 404;
    }
  }

  if (path.startsWith("/blog/")) {
    const slug = path.replace("/blog/", "");
    return blogPosts.some((p) => p.slug === slug) ? 200 : 404;
  }

  if (path.startsWith("/brand/")) {
    const brand = decodeURIComponent(path.replace("/brand/", "")).trim();
    return (await isRecognizedBrandSlug(brand)) ? 200 : 404;
  }

  if (path.startsWith("/price/")) {
    return PRICE_RANGES[path.replace("/price/", "")] ? 200 : 404;
  }

  if (path.startsWith("/area/")) {
    return SERVICE_AREAS[path.replace("/area/", "")] ? 200 : 404;
  }

  if (path === "/models" || path.startsWith("/models/")) {
    return isKnownModelPath(path) ? 200 : 404;
  }

  return 404;
}
