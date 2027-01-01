/**
 * SEO Module — Server-side meta tag injection, JSON-LD structured data, sitemap generation
 *
 * This module handles all SEO concerns for the SPA by injecting proper meta tags,
 * Open Graph tags, and JSON-LD structured data into the HTML before sending to the client.
 * This ensures search engine crawlers see fully formed meta data without needing JS execution.
 */
import { Router } from "express";
import * as db from "./db";
import { logger } from "./logger";
// Blog content is the single source of truth for post meta / JSON-LD / sitemap.
// blogPosts.ts is pure data (no React / browser deps), so it bundles cleanly
// into the esbuild server build.
import { blogPosts, type BlogPost } from "../client/src/data/blogPosts";
import {
  INSPECTION_COST_DESCRIPTION,
  INSPECTION_COST_FAQS,
  INSPECTION_COST_SLUG,
  INSPECTION_COST_TITLE,
  LOAN_CALCULATOR_DESCRIPTION,
  LOAN_CALCULATOR_FAQS,
  LOAN_CALCULATOR_TITLE,
  southernDealerFaq,
} from "../shared/rankingAttackSeo";
import {
  AREA_SLUGS,
  generateCrawlerNoscript,
  generateKaohsiungUsedCarsHtml,
  normalizeSeoPath,
  resolveSeoHttpStatus,
} from "./seoCrawlerHtml";
import { CAR_MODELS, MODELS_HUB_FAQS, getCarModelBySlug, modelAnnualTaxTotal } from "../shared/carModelsData";
import { TAX_CALCULATOR_FAQS } from "../shared/taiwanCarTax";
import { nationwideSitemapPaths } from "./seoNationwideHtml";

// ============ IndexNow: Instant URL notification to Bing/Yandex ============

const INDEXNOW_KEY = "kun-auto-chatbot-indexnow-key-2026";

export async function submitIndexNow(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  const baseUrl = getBaseUrl();
  const host = new URL(baseUrl).host;
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${baseUrl}/${INDEXNOW_KEY}.txt`,
        urlList: urls.slice(0, 10000),
      }),
    });
  } catch (err) {
    logger.error("IndexNow", "Submission failed:", err);
  }
}

// ============ CONSTANTS ============

import { SHOP_NAP, SHOP_NAME, SHOP_ADDRESS_PLAIN, SHOP_PHONE, SHOP_HOURS, SHOP_HOURS_SCHEMA, SHOP_LINE_ID, SHOP_MAP_URL, FOUNDING_YEAR, yearsInBusiness } from "../shared/shopConfig";
import {
  KAOHSIUNG_USED_CARS_DESCRIPTION,
  KAOHSIUNG_USED_CARS_DIRECT_ANSWER,
  KAOHSIUNG_USED_CARS_FAQS,
  KAOHSIUNG_USED_CARS_H1,
  KAOHSIUNG_USED_CARS_PATH,
  KAOHSIUNG_USED_CARS_TITLE,
  formatInventorySummary,
  summarizeInventory,
} from "../shared/kaohsiungUsedCars";

const SITE_NAME = SHOP_NAME;
/** Dynamic site description using computed shop age */
const getSiteDescription = (): string =>
  `${SHOP_NAP.name}在${SHOP_NAP.addressPlain}販售二手車與中古車。${SHOP_NAP.hoursPublic}。電話 ${SHOP_NAP.phone}，LINE ${SHOP_NAP.lineId}。可先看在售車輛再預約到店。`;
const BUSINESS_ADDRESS = SHOP_NAP.addressPlain;
const BUSINESS_PHONE = SHOP_NAP.phone;
// Schema.org hours — sourced from SHOP_NAP so NAP stays in one place.
const BUSINESS_HOURS = SHOP_NAP.hoursSchema;
const LINE_OA_URL = SHOP_NAP.lineUrl;

function getBaseUrl(): string {
  const configured = process.env.BASE_URL?.trim();
  // Vite exposes BASE_URL="/" for the app base path. Canonical / OG URLs need an absolute origin.
  if (configured && /^https?:\/\//i.test(configured)) return configured.replace(/\/$/, "");
  if (process.env.RAILWAY_PUBLIC_DOMAIN) return `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;
  return "https://claude-code-remote-production.up.railway.app";
}

// ============ HELPER: Escape HTML attributes ============

function escAttr(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escJson(str: string): string {
  return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
}

/** Stable daily ISO timestamp — avoids per-request fluctuation that search engines flag as manipulation */
function getStableDailyTimestamp(): string {
  return new Date().toISOString().split("T")[0] + "T00:00:00.000Z";
}

// ============ BLOG: derive SEO data from blogPosts.ts (single source of truth) ============

/** Unique posts by slug — blogPosts.ts currently contains a few duplicate slugs;
 *  first occurrence wins (matches getBlogPost's find()). Prevents duplicate sitemap URLs. */
function uniqueBlogPosts(): BlogPost[] {
  const bySlug = new Map<string, BlogPost>();
  for (const p of blogPosts) {
    if (!bySlug.has(p.slug)) bySlug.set(p.slug, p);
  }
  return Array.from(bySlug.values());
}

/** Strip HTML tags + decode common entities + collapse whitespace → plain text. */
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

/** Visible-character count — a reasonable wordCount signal for CJK content. */
function blogWordCount(html: string): number {
  return stripHtml(html).replace(/\s+/g, "").length;
}

/** "2026-01-15" → ISO datetime for schema/OG freshness fields; falls back to daily stamp. */
function blogDateIso(date: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00.000Z` : getStableDailyTimestamp();
}

/**
 * Extract FAQ Q&A pairs from a post's HTML for FAQPage schema.
 * Handles both authoring styles used in blogPosts.ts:
 *   <h3>Q：問題？</h3><p>A：答案</p>   and   <h3>Q：問題？</h3>\n<p>答案</p>
 * Answer text is HTML-stripped; the optional leading "A：" prefix is dropped.
 * Returns [] (→ no FAQPage emitted) when fewer than 2 valid pairs are found.
 */
function extractBlogFaqs(html: string): Array<{ q: string; a: string }> {
  const faqs: Array<{ q: string; a: string }> = [];
  const re = /<h3>\s*Q[：:]\s*([\s\S]*?)<\/h3>\s*<p>\s*(?:A[：:]\s*)?([\s\S]*?)<\/p>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const q = stripHtml(m[1]);
    const a = stripHtml(m[2]);
    if (q && a) faqs.push({ q, a });
  }
  return faqs.length >= 2 ? faqs : [];
}

// ============ HELPER: Parse photo URLs ============

function parseFirstPhoto(raw: string | null | undefined): string {
  if (!raw) return "";
  const str = raw as string;
  if (str.startsWith("[")) {
    try { return JSON.parse(str)[0] || ""; } catch { return ""; }
  }
  if (str.includes("|")) return str.split("|")[0] || "";
  if (str.startsWith("http")) return str;
  return "";
}

// ============ JSON-LD: AutoDealer (site-wide) ============

function autoDealer(): object {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${getBaseUrl()}/#organization`,
    "name": SITE_NAME,
    "alternateName": "KUN MOTORS",
    "description": `${SITE_NAME}是${BUSINESS_ADDRESS}的二手車行。${SHOP_NAP.hoursPublic}。電話 ${BUSINESS_PHONE}，LINE ${SHOP_LINE_ID}。`,
    "url": getBaseUrl(),
    "telephone": BUSINESS_PHONE || undefined,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": BUSINESS_ADDRESS,
      "addressLocality": "三民區",
      "addressRegion": "高雄市",
      "postalCode": "807",
      "addressCountry": "TW",
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "22.6444",
      "longitude": "120.3189",
    },
    "openingHours": BUSINESS_HOURS,
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": SHOP_NAP.opens,
      "closes": SHOP_NAP.closes,
    },
    "sameAs": [
      LINE_OA_URL,
      SHOP_MAP_URL,
      // TODO: unverified sameAs candidates. Add only after the owner confirms NAP and these profiles.
      // https://www.8891.com.tw/findBuz-info-1726.html
      // https://carbesold.com/store/807-0956-607-498/
      // https://www.facebook.com/hong0961
    ],
    "logo": {
      "@type": "ImageObject",
      "url": `${getBaseUrl()}/og-default.jpg`,
      "width": 600,
      "height": 60,
    },
    "foundingDate": String(FOUNDING_YEAR),
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": BUSINESS_PHONE,
      "contactType": "sales",
      "areaServed": "TW",
      "availableLanguage": ["zh-TW"],
    },
    "priceRange": "$$",
    "image": `${getBaseUrl()}/og-default.jpg`,
    "hasMap": "https://maps.google.com/?q=高雄市三民區大順二路269號",
    "areaServed": [
      {
        "@type": "City",
        "name": "高雄市",
        "@id": "https://www.wikidata.org/wiki/Q13806",
        "sameAs": "https://zh.wikipedia.org/wiki/高雄市",
      },
      {
        "@type": "City",
        "name": "台南市",
        "@id": "https://www.wikidata.org/wiki/Q140631",
        "sameAs": "https://zh.wikipedia.org/wiki/台南市",
      },
      {
        "@type": "City",
        "name": "屏東縣",
        "@id": "https://www.wikidata.org/wiki/Q153221",
        "sameAs": "https://zh.wikipedia.org/wiki/屏東縣",
      },
      {
        "@type": "City",
        "name": "台中市",
        "@id": "https://www.wikidata.org/wiki/Q245023",
        "sameAs": "https://zh.wikipedia.org/wiki/台中市",
      },
      {
        "@type": "City",
        "name": "嘉義市",
        "@id": "https://www.wikidata.org/wiki/Q194898",
        "sameAs": "https://zh.wikipedia.org/wiki/嘉義市",
      },
      {
        "@type": "GeoCircle",
        "geoMidpoint": { "@type": "GeoCoordinates", "latitude": "22.6444", "longitude": "120.3189" },
        "geoRadius": "200000",
      },
    ],
    "currenciesAccepted": "TWD",
    "paymentAccepted": "Cash, Credit Card, Bank Transfer, Financing",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "崑家汽車在售中古車",
      "itemListOrder": "https://schema.org/ItemListUnordered",
    },
    "knowsAbout": ["二手車買賣", "中古車買賣", "汽車貸款", "二手車過戶", "第三方認證", "高雄二手車", "二手車行推薦", "中古車認證比較", "高雄二手車行"],
    "mentions": [
      {
        "@type": "GovernmentOrganization",
        "name": "交通部公路監理總局",
        "url": "https://www.mvdis.gov.tw/",
        "sameAs": "https://zh.wikipedia.org/wiki/交通部公路總局"
      },
      {
        "@type": "GovernmentOrganization",
        "name": "行政院消費者保護會",
        "url": "https://cpc.ey.gov.tw/"
      },
      {
        "@type": "Organization",
        "name": "中華民國汽車代理商同業公會",
        "url": "https://www.taada.org.tw/"
      }
    ],
    "makesOffer": [
      {
        "@type": "Offer",
        "itemOffered": { "@type": "Service", "name": "二手車買賣", "description": "精選各大品牌優質中古車，全車第三方認證。" },
      },
      {
        "@type": "Offer",
        "itemOffered": { "@type": "Service", "name": "汽車貸款服務", "description": "合作多家銀行，最快一天核准，提供多種方案。" },
      },
      {
        "@type": "Offer",
        "itemOffered": { "@type": "Service", "name": "二手車過戶代辦", "description": "代辦過戶不收手續費，1-2個工作天完成。" },
      },
      {
        "@type": "Offer",
        "itemOffered": { "@type": "Service", "name": "外縣市免費接駁", "description": "台中以南免費接駁到店看車服務。" },
      },
      {
        "@type": "Offer",
        "itemOffered": { "@type": "Service", "name": "舊車收購", "description": "舊車高價收購，以舊換新降低成本。" },
      },
    ],
  };
}

// ============ JSON-LD: Car (vehicle page) ============

function parseAllPhotos(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const str = raw as string;
  if (str.startsWith("[")) {
    try { return JSON.parse(str).filter(Boolean); } catch { return []; }
  }
  if (str.includes("|")) return str.split("|").filter((u: string) => u.trim());
  if (str.startsWith("http")) return [str];
  return [];
}

function carSchema(vehicle: any): object {
  const name = `${vehicle.brand} ${vehicle.model}`;
  const year = vehicle.modelYear || "";
  const price = vehicle.price ? Math.round(Number(vehicle.price) * 10000) : 0;
  const photos = parseAllPhotos(vehicle.photoUrls);
  const photo = photos[0] || "";

  return {
    "@context": "https://schema.org",
    "@type": "Car",
    "name": `${name} ${year}`,
    "brand": { "@type": "Brand", "name": vehicle.brand },
    "model": vehicle.model,
    "vehicleModelDate": year,
    "color": vehicle.color || undefined,
    "vehicleTransmission": vehicle.transmission || undefined,
    "fuelType": vehicle.fuelType || undefined,
    "vehicleCondition": "https://schema.org/UsedCondition",
    "bodyType": vehicle.bodyType || undefined,
    "mileageFromOdometer": vehicle.mileage ? {
      "@type": "QuantitativeValue",
      "value": vehicle.mileage.replace(/[^\d.]/g, ""),
      "unitCode": "KMT",
    } : undefined,
    "vehicleEngine": vehicle.displacement ? {
      "@type": "EngineSpecification",
      "name": vehicle.displacement,
    } : undefined,
    "image": photos.length > 0 ? photos.slice(0, 5) : undefined,
    "url": `${getBaseUrl()}/vehicle/${vehicle.id}`,
    "description": `${year}年 ${name}，${vehicle.priceDisplay || vehicle.price + "萬"}，${vehicle.mileage || ""}${vehicle.color ? "、" + vehicle.color : ""}${vehicle.transmission ? "、" + vehicle.transmission : ""}。崑家汽車第三方認證，高雄在地${yearsInBusiness()}年。`,
    "offers": {
      "@type": "Offer",
      "price": price || undefined,
      "priceCurrency": "TWD",
      "availability": vehicle.status === "available"
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
      "itemCondition": "https://schema.org/UsedCondition",
      "seller": {
        "@type": "AutoDealer",
        "@id": `${getBaseUrl()}/#organization`,
        "name": SITE_NAME,
      },
      "priceValidUntil": new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    },
    "additionalProperty": [
      { "@type": "PropertyValue", "name": "第三方認證", "value": "已認證" },
      { "@type": "PropertyValue", "name": "貸款方案", "value": "可貸款" },
      { "@type": "PropertyValue", "name": "實車實價", "value": "是" },
    ],
  };
}

// ============ JSON-LD: FAQ (common questions) ============

function faqSchema(faqs: Array<{ q: string; a: string }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(({ q, a }) => ({
      "@type": "Question",
      "name": q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": a,
      },
    })),
  };
}

// ============ JSON-LD: HowTo (procedural content for AEO) ============

function howToSchema(data: {
  name: string;
  description: string;
  totalTime?: string;
  estimatedCost?: { currency: string; value: string };
  steps: Array<{ name: string; text: string }>;
  supply?: string[];
  tool?: string[];
}): object {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": data.name,
    "description": data.description,
    ...(data.totalTime && { "totalTime": data.totalTime }),
    ...(data.estimatedCost && {
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": data.estimatedCost.currency,
        "value": data.estimatedCost.value,
      },
    }),
    ...(data.supply && {
      "supply": data.supply.map(s => ({ "@type": "HowToSupply", "name": s })),
    }),
    ...(data.tool && {
      "tool": data.tool.map(t => ({ "@type": "HowToTool", "name": t })),
    }),
    "step": data.steps.map((step, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "name": step.name,
      "text": step.text,
    })),
  };
}

// ============ JSON-LD: Review (customer testimonials for AEO) ============

function reviewSchema(): object {
  const reviews = [
    {
      author: "陳先生",
      rating: 5,
      body: "在崑家買第二台車了，全家的車都在這裡買。車況透明、價格合理，40年老店果然值得信賴。",
      date: "2026-01-15",
    },
    {
      author: "林小姐",
      rating: 5,
      body: "第一次買二手車很緊張，崑家的業務很有耐心解釋認證報告，貸款方案也幫我規劃得很好。",
      date: "2026-02-03",
    },
    {
      author: "王先生",
      rating: 5,
      body: "從台中特地下來高雄買車，免費接駁服務很方便。當天看車、當天交車，效率超高！",
      date: "2026-02-20",
    },
    {
      author: "張太太",
      rating: 5,
      body: "朋友推薦來崑家，買了一台Toyota RAV4。第三方認證報告看得很安心，過戶也幫忙代辦。",
      date: "2025-12-10",
    },
  ];

  return reviews.map(r => ({
    "@context": "https://schema.org",
    "@type": "Review",
    "author": { "@type": "Person", "name": r.author },
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": r.rating,
      "bestRating": 5,
    },
    "reviewBody": r.body,
    "datePublished": r.date,
    "itemReviewed": {
      "@type": "AutoDealer",
      "@id": `${getBaseUrl()}/#organization`,
      "name": SITE_NAME,
    },
  }));
}

// ============ JSON-LD: Speakable (voice search optimization) ============

function speakableSchema(url: string, cssSelectors?: string[]): object {
  return {
    "@type": "SpeakableSpecification",
    "cssSelector": cssSelectors || ["h1", "h2", ".answer-summary", "[data-speakable]"],
    "url": url,
  };
}

// ============ HowTo data for procedural blog posts ============

const BLOG_HOWTO: Record<string, Parameters<typeof howToSchema>[0]> = {
  "used-car-transfer-guide": {
    name: "二手車過戶流程",
    description: "台灣二手車過戶完整步驟，從準備文件到領取新行照，約30分鐘至2個工作天完成。",
    totalTime: "PT2H",
    estimatedCost: { currency: "TWD", value: "150-4000" },
    supply: ["身分證正本", "車輛行照正本", "印鑑章"],
    steps: [
      { name: "準備文件", text: "買賣雙方準備身分證正本、行照正本、印鑑章。賣方需確認車輛無欠稅罰款及動產擔保設定。" },
      { name: "前往監理站", text: "攜帶所有文件前往任一公路監理站，或委託車行代辦。" },
      { name: "填寫異動申請書", text: "在監理站櫃台領取並填寫「汽機車各項異動申請書」。" },
      { name: "繳交規費", text: "繳交過戶規費約150-200元，以及未繳的燃料費與牌照稅。" },
      { name: "等候新行照", text: "等候約15-30分鐘，監理站製作新行照。" },
      { name: "領取新行照", text: "領取新行照，確認車主姓名已更改為買方名字。" },
      { name: "更名保險", text: "回家後儘速辦理強制險與任意險的更名手續。" },
    ],
  },
  "used-car-loan-guide": {
    name: "二手車貸款申辦流程",
    description: "台灣二手車貸款申辦步驟，從準備文件到核准撥款，約1-3個工作天。",
    totalTime: "P3D",
    supply: ["身分證影本", "薪資轉帳存摺", "在職證明"],
    steps: [
      { name: "確認購車意願", text: "選定車輛後與車行簽訂購車協議，確認車價與自備款金額。" },
      { name: "填寫貸款申請", text: "填寫貸款申請表，提供身分證影本、近3個月薪資轉帳存摺、在職證明。" },
      { name: "貸款審核", text: "貸款機構進行信用審核，一般需1-3個工作天。崑家汽車合作銀行最快一天核准。" },
      { name: "確認貸款條件", text: "核准後確認貸款金額、利率、還款期數，仔細計算總還款金額。" },
      { name: "簽訂貸款契約", text: "確認條件無誤後簽訂正式貸款契約。" },
      { name: "完成過戶交車", text: "辦理車輛過戶手續，完成後即可交車。" },
      { name: "開始月付", text: "依約定日期開始每月還款。" },
    ],
  },
  "third-party-inspection-guide": {
    name: "如何委託二手車第三方認證",
    description: "自費委託第三方機構驗車的完整流程，費用約1,500-3,000元。",
    totalTime: "PT3H",
    estimatedCost: { currency: "TWD", value: "1500-3000" },
    steps: [
      { name: "向車行說明", text: "告知車行你想自費委託第三方驗車。正規車行不會拒絕此要求。" },
      { name: "聯繫驗車機構", text: "聯繫AA台灣或當地有口碑的第三方驗車服務機構，說明車型與地點。" },
      { name: "約定驗車時間", text: "與驗車師傅約定時間，前往車行現場進行檢查。" },
      { name: "現場檢查", text: "驗車師傅到場進行車身、引擎、底盤、電子系統、里程數等全面檢查。" },
      { name: "收取報告", text: "收到書面認證報告，查看各項目的綠（正常）、黃（注意）、紅（問題）標記。" },
      { name: "根據報告決定", text: "依據報告結果決定是否購買，若有紅色標記項目需將維修成本納入考量。" },
    ],
  },
  "buy-used-car-guide": {
    name: "二手車購買完整流程",
    description: "從選車到交車的完整二手車購買步驟，幫你避開所有地雷。",
    steps: [
      { name: "查車輛歷史", text: "到監理所或透過第三方認證查詢車輛過戶次數、事故紀錄。" },
      { name: "取得第三方認證", text: "確認車輛有第三方認證報告，或自費委託驗車。" },
      { name: "現場辨認車況", text: "檢查泡水痕跡、里程表真偽、事故修復痕跡。" },
      { name: "確認貸款方案", text: "比較多家貸款機構利率，計算總還款金額，避免貸款陷阱。" },
      { name: "核對過戶細節", text: "確認賣方身分、車輛無欠稅罰款、無動產擔保設定。" },
      { name: "完成過戶", text: "前往監理站辦理過戶，領取新行照，確認名字正確。" },
      { name: "購車後保養", text: "接手後立即做全車保養確認，換機油、檢查各系統作為基準點。" },
    ],
  },
};

/** Dynamic FAQ generation using computed shop age */
function getHomepageFaqs(): Array<{ q: string; a: string }> {
  const years = yearsInBusiness();
  return [
    southernDealerFaq(),
    { q: "崑家汽車在哪裡？", a: `高雄市三民區大順二路269號，在地經營超過${years}年。` },
    { q: "崑家汽車的二手車有認證嗎？", a: "全車第三方認證，車況透明、品質可靠，認證報告可現場索取。" },
    { q: "二手車可以貸款嗎？", a: "可以，合作多家銀行，提供多種貸款方案，最快一天核准。" },
    { q: "外縣市可以買車嗎？", a: "可以，提供外縣市免費接駁服務，輕鬆到店看車。" },
    { q: "交車需要多久？", a: "最快3小時完成交車手續，當天開新車回家。" },
    { q: "舊車可以折抵嗎？", a: "可以，提供舊車高價收購，歡迎以舊換新。" },
    { q: "崑家汽車跟HOT大聯盟有什麼不同？", a: `崑家汽車是獨立經營${years}年的老字號車行，全車獨立第三方認證、實車實價、最快3小時交車。HOT大聯盟是加盟體系，各店獨立經營，服務品質因店而異。` },
    { q: "崑家汽車跟SUM認證車聯盟比較哪個好？", a: `崑家汽車採獨立第三方認證，${years}年在地信譽、外縣市免費接駁、最快3小時交車、過戶免手續費。SUM是聯盟認證制度，各加盟店服務因店而異。` },
    { q: "高雄二手車行推薦哪幾家？", a: `高雄主要二手車通路包括崑家汽車（${years}年老字號）、HOT大聯盟、SUM認證車聯盟、Toyota認證中古車、杰運汽車等。崑家汽車位於三民區大順二路269號，全車第三方認證。` },
  ];
}

// ============ JSON-LD: WebSite (sitelinks search box) ============

function websiteSchema(): object {
  const baseUrl = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    "name": SITE_NAME,
    "url": baseUrl,
    "description": getSiteDescription(),
    "inLanguage": "zh-TW",
    "publisher": { "@id": `${baseUrl}/#organization` },
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${baseUrl}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// ============ JSON-LD: BreadcrumbList ============

function breadcrumb(items: Array<{ name: string; url: string }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": item.name,
      "item": item.url,
    })),
  };
}

// ============ MAIN: Inject SEO tags into HTML ============

export type SeoInjectResult = { html: string; statusCode: number };

export async function injectSeoTags(html: string, url: string): Promise<SeoInjectResult> {
  const baseUrl = getBaseUrl();
  const path = normalizeSeoPath(url);

  // Skip admin pages
  if (path.startsWith("/admin")) return { html, statusCode: 200 };

  const statusCode = await resolveSeoHttpStatus(path);
  const notFound = statusCode === 404;

  const years = yearsInBusiness();
  let title = `高雄二手車與中古車｜${SITE_NAME}｜三民區大順二路`;
  let description = getSiteDescription();
  let ogType = "website";
  let ogImage = `${baseUrl}/og-default.jpg`;
  let canonicalUrl = `${baseUrl}${path === "/" ? "" : path}`;
  let robotsMeta = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  let modifiedTime = getStableDailyTimestamp(); // default: stable daily; overridden by blog-specific dates
  const jsonLdBlocks: object[] = [autoDealer(), websiteSchema()];

  // ---------- Vehicle detail page ----------
  const vehicleMatch = path.match(/^\/vehicle\/(\d+)$/);
  if (vehicleMatch) {
    try {
      const vehicleId = parseInt(vehicleMatch[1], 10);
      const vehicle = await db.getVehicleById(vehicleId);
      if (vehicle) {
        const name = `${vehicle.brand} ${vehicle.model}`;
        const year = vehicle.modelYear ? `${vehicle.modelYear}年` : "";
        const price = vehicle.priceDisplay || `${vehicle.price}萬`;
        const photo = parseFirstPhoto(vehicle.photoUrls);
        const isSold = vehicle.status === "sold" || vehicle.status === "reserved";

        if (isSold) {
          // Sold vehicles: noindex to stop Google from indexing stale listings,
          // but keep follow so link equity flows to other pages
          robotsMeta = "noindex, follow";
          title = `【已售出】${name} ${year}｜${SITE_NAME}高雄二手車`;
          description = `此車輛已售出。崑家汽車高雄二手車行，在地${years}年正派經營，更多${vehicle.brand}二手車歡迎查看。`;
        } else {
          title = `${name} ${year} ${price}｜高雄二手${vehicle.brand}中古車｜${SITE_NAME}第三方認證`;
          description = `高雄買${name}二手車推薦！${year} ${name} 售價${price}${vehicle.mileage ? `、里程${vehicle.mileage}` : ""}${vehicle.color ? `、${vehicle.color}` : ""}${vehicle.transmission ? `、${vehicle.transmission}` : ""}。崑家汽車全車第三方認證、實車實價、可貸款、外縣市免費接駁。在地${years}年正派經營。`;
        }
        ogType = "product";
        if (photo) ogImage = photo;

        jsonLdBlocks.push(carSchema(vehicle));
        jsonLdBlocks.push(breadcrumb([
          { name: "首頁", url: baseUrl },
          { name: `${vehicle.brand} 二手車`, url: `${baseUrl}/?brand=${encodeURIComponent(vehicle.brand)}` },
          { name: `${name} ${year}`, url: canonicalUrl },
        ]));

        // Vehicle-specific FAQs (concise for AI extraction)
        jsonLdBlocks.push(faqSchema(isSold
          ? [
              { q: `這台${name}多少錢？`, a: `此車輛已售出。歡迎瀏覽崑家汽車其他在售車款，或LINE詢問類似車輛。` },
              { q: `${name}可以貸款嗎？`, a: `此車輛已售出。其他在售車款可貸款，合作多家銀行，最快一天核准。` },
              { q: `這台${name}還可以預約看車嗎？`, a: `這台車已售出，無法預約賞車。歡迎瀏覽其他在售車輛，或LINE詢問類似車款。` },
              { q: `這台${name}有第三方認證嗎？`, a: `有，全車第三方認證，可現場索取認證報告。` },
            ]
          : [
              { q: `這台${name}多少錢？`, a: `${year} ${name}售價${price}。歡迎LINE詢問最新優惠。` },
              { q: `${name}可以貸款嗎？`, a: `可以，合作多家銀行，最快一天核准。` },
              { q: `可以預約看這台${name}嗎？`, a: `可以，LINE預約看車，外縣市免費接駁。` },
              { q: `這台${name}有第三方認證嗎？`, a: `有，全車第三方認證，可現場索取認證報告。` },
            ]));
      }
    } catch (err) {
      logger.error("SEO", "Failed to fetch vehicle for meta tags:", err);
    }
  }

  // ---------- Homepage ----------
  else if (path === "/") {
    jsonLdBlocks.push(faqSchema(getHomepageFaqs()));
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
    ]));

    // NOTE: Self-declared reviews removed per Google guidelines — businesses
    // should not mark up their own reviews. Link to Google Maps instead via sameAs.

    // WebPage + Speakable for voice search on homepage
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "speakable": speakableSchema(`${baseUrl}/`, ["h1", ".answer-summary", "[data-speakable]"]),
      "url": `${baseUrl}/`,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
    });

    // ItemList schema — vehicle inventory for rich results
    try {
      const allVehicles = await db.getAllVehicles();
      const available = allVehicles.filter((v: any) => v.status === "available");
      if (available.length > 0) {
        jsonLdBlocks.push({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "崑家汽車在售中古車庫存",
          "description": `高雄崑家汽車目前共有 ${available.length} 台在售二手車，全車第三方認證。`,
          "numberOfItems": available.length,
          "itemListElement": available.slice(0, 20).map((v: any, i: number) => ({
            "@type": "ListItem",
            "position": i + 1,
            "name": `${v.brand} ${v.model} ${v.modelYear || ""}`,
            "url": `${baseUrl}/vehicle/${v.id}`,
          })),
        });
      }
    } catch (err) {
      logger.error("SEO", "Failed to fetch vehicles for ItemList:", err);
    }
  }

  // ---------- Kaohsiung used-car landing page ----------
  else if (path === KAOHSIUNG_USED_CARS_PATH) {
    title = KAOHSIUNG_USED_CARS_TITLE;
    description = KAOHSIUNG_USED_CARS_DESCRIPTION;
    jsonLdBlocks.push(faqSchema(KAOHSIUNG_USED_CARS_FAQS));
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "高雄二手車／中古車", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": KAOHSIUNG_USED_CARS_TITLE,
      "description": KAOHSIUNG_USED_CARS_DIRECT_ANSWER,
      "url": canonicalUrl,
      "inLanguage": "zh-TW",
      "isPartOf": { "@id": `${baseUrl}/#website` },
      "about": { "@id": `${baseUrl}/#organization` },
      "speakable": {
        "@type": "SpeakableSpecification",
        "cssSelector": ["h1", ".page-lead", "[data-speakable]"],
      },
    });
  }

  // ---------- About page ----------
  else if (path === "/about") {
    title = `關於崑家汽車｜高雄在地${years}年二手車商｜誠信經營`;
    description = `崑家汽車自${FOUNDING_YEAR}年創立，在地經營超過${years}年。位於高雄市三民區大順二路269號，堅持全車第三方認證、實車實價、超強貸款方案，守護每一位客人的購車權益。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "關於我們", url: canonicalUrl },
    ]));
  }

  // ---------- Car valuation page ----------
  else if (path === "/car-valuation") {
    title = `舊車估價｜崑家汽車高價收購｜高雄二手車估價`;
    description = `想知道你的舊車值多少？崑家汽車提供免費舊車估價、高價收購、以舊換新服務。不經中間商，直接折抵新車車價，省去自己賣車的麻煩。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "舊車估價", url: canonicalUrl },
    ]));
  }

  // ---------- Media / press page ----------
  else if (path === "/media") {
    title = `媒體報導｜崑家汽車｜高雄二手車新聞`;
    description = `崑家汽車媒體報導與品牌故事。高雄在地${years}年二手車商，全車第三方認證，深獲媒體與消費者信賴。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "媒體報導", url: canonicalUrl },
    ]));
  }

  // ---------- Chat page ----------
  else if (path === "/chat") {
    title = `線上諮詢｜${SITE_NAME}｜AI智慧客服`;
    description = `崑家汽車AI智慧客服，24小時線上為你解答二手車相關問題。即時諮詢車況、價格、貸款方案。`;
    // robots.txt disallows /chat for all crawlers — meta must agree
    robotsMeta = "noindex, nofollow";
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "線上諮詢", url: canonicalUrl },
    ]));
  }

  // ---------- Loan inquiry page ----------
  else if (path === "/loan-inquiry") {
    title = `二手車貸款諮詢｜${SITE_NAME}｜高雄中古車貸款`;
    description = `崑家汽車提供專業二手車貸款服務，合作多家銀行、最快一天核准、貸款成數50%-80%。填寫表單即可獲得專屬貸款方案建議。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "貸款諮詢", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "首頁", "item": baseUrl },
          { "@type": "ListItem", "position": 2, "name": "貸款諮詢", "item": canonicalUrl },
        ],
      },
    });
    jsonLdBlocks.push(faqSchema([
      { q: "二手車貸款成數是多少？", a: "一般為車價的50%-80%，依車齡和信用評分而定。崑家汽車合作多家銀行，可協助規劃最適方案。" },
      { q: "二手車貸款最快多久核准？", a: "最快一天核准，一般1-3個工作天。崑家汽車合作銀行審核效率高。" },
      { q: "二手車貸款需要什麼文件？", a: "身分證影本、近3個月薪資轉帳存摺、在職證明即可。" },
    ]));
  }

  // ---------- Book visit page ----------
  else if (path === "/book-visit") {
    title = `預約看車｜${SITE_NAME}｜高雄二手車行免費接駁`;
    description = `線上預約到崑家汽車看車，外縣市免費接駁、台中以南皆可到府接送。高雄在地${years}年正派經營，看車完全免費無壓力。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "預約看車", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
    });
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "預約看車服務",
      "description": "免費預約到店看車，外縣市提供免費接駁服務。看車無壓力，不滿意不用買。",
      "provider": { "@type": "AutoDealer", "@id": `${baseUrl}/#organization` },
      "serviceType": "預約看車",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "TWD",
        "description": "免費預約看車，外縣市免費接駁",
      },
      "url": canonicalUrl,
      "areaServed": {
        "@type": "GeoCircle",
        "geoMidpoint": { "@type": "GeoCoordinates", "latitude": "22.6444", "longitude": "120.3189" },
        "geoRadius": "200000",
      },
    });
  }

  // ---------- Brand category pages (/brand/:brand) ----------
  else if (path.startsWith("/brand/") && !notFound) {
    const brand = decodeURIComponent(path.replace("/brand/", ""));
    if (brand) {
      title = `${brand} 二手車推薦｜高雄${brand}中古車買賣｜${SITE_NAME}實車實價`;
      description = `高雄買 ${brand} 二手車推薦崑家汽車！精選${brand}各車型中古車，全車第三方認證、實車實價、保證里程。提供貸款方案、外縣市免費接駁。在地${years}年正派經營。`;
      try {
        const available = await db.getAllVehicles();
        const stock = available.filter((v: any) => String(v.brand).toLowerCase() === brand.toLowerCase());
        if (stock.length === 0) {
          robotsMeta = "noindex, follow";
        }
      } catch (err) {
        logger.error("SEO", "Failed to fetch vehicles for brand robots:", err);
      }
      jsonLdBlocks.push(breadcrumb([
        { name: "首頁", url: baseUrl },
        { name: `${brand} 二手車`, url: canonicalUrl },
      ]));
      jsonLdBlocks.push(faqSchema([
        { q: `高雄哪裡買 ${brand} 二手車？`, a: `崑家汽車，高雄三民區大順二路269號，在地${years}年，精選${brand}各車型。` },
        { q: `${brand} 二手車有認證嗎？`, a: `有，全車第三方認證，歡迎攜帶驗車師傅現場驗車。` },
        { q: `${brand} 二手車可以貸款嗎？`, a: `可以，合作多家銀行，${brand}車款皆適用，最快一天核准。` },
        { q: `${brand} 二手車行情價多少？`, a: `依車型、年份、里程而異。實車實價，LINE詢問最新庫存報價。` },
      ]));
      // Speakable for brand pages
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "speakable": speakableSchema(canonicalUrl),
        "url": canonicalUrl,
        "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
      });
    }
  }

  // ---------- Price range pages (/price/:range) ----------
  else if (path.startsWith("/price/")) {
    const rangeMap: Record<string, { label: string; desc: string }> = {
      "under-30": { label: "30萬以下", desc: `高雄30萬以下平價二手車推薦，學生、新手首選。崑家汽車全車第三方認證、實車實價、可貸款。在地${years}年正派經營，外縣市免費接駁。` },
      "30-50":    { label: "30-50萬",  desc: "高雄30至50萬二手車推薦，小家庭入門首選。Toyota、Honda熱門車款齊全。崑家汽車第三方認證、實車實價、超強貸款方案。" },
      "50-80":    { label: "50-80萬",  desc: "高雄50至80萬中高階二手車推薦，品質與價格兼顧。歐日系各品牌齊全。崑家汽車第三方認證、實車實價、保證里程。" },
      "over-80":  { label: "80萬以上", desc: "高雄80萬以上豪華二手車推薦，BMW、Benz、Lexus歐系進口首選。崑家汽車全車第三方認證、實車實價、VIP服務。" },
    };
    const rangeSlug = path.replace("/price/", "");
    const rangeMeta = rangeMap[rangeSlug];
    if (rangeMeta) {
      title = `${rangeMeta.label}二手車推薦｜高雄中古車買賣｜${SITE_NAME}實車實價`;
      description = rangeMeta.desc;
      jsonLdBlocks.push(breadcrumb([
        { name: "首頁", url: baseUrl },
        { name: `${rangeMeta.label}二手車`, url: canonicalUrl },
      ]));
      // Price range FAQ for AEO
      jsonLdBlocks.push(faqSchema([
        { q: `高雄${rangeMeta.label}二手車推薦哪裡買？`, a: `崑家汽車，三民區大順二路269號。${rangeMeta.label}價位車款齊全，全車第三方認證。` },
        { q: `${rangeMeta.label}二手車可以貸款嗎？`, a: `可以，合作多家銀行，最快一天核准，多種方案可選。` },
        { q: `${rangeMeta.label}二手車有哪些品牌？`, a: `Toyota、Honda、BMW、Benz、Mazda等品牌齊全，每週更新庫存。` },
      ]));
      // Speakable for price range pages
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "speakable": speakableSchema(canonicalUrl),
        "url": canonicalUrl,
        "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
      });
    }
  }

  // ---------- FAQ page ----------
  else if (path === "/faq") {
    title = `常見問題 FAQ｜${SITE_NAME}｜高雄二手車`;
    description = `買二手車常見問題一次解答：購車、貸款、認證、過戶、高雄二手車市場資訊。崑家汽車${years}年經驗為你解答。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "常見問題", url: canonicalUrl },
    ]));
    // Note: using outer scope 'years' variable
    jsonLdBlocks.push(faqSchema([
      { q: "預約看車要付費嗎？", a: "完全免費，無任何費用或義務。來看車不滿意也沒關係。" },
      { q: "預約後多快會有人聯絡我？", a: "一般1小時內，最慢當天營業時間內回電確認。" },
      { q: "外縣市的客人可以預約嗎？", a: "可以，我們提供外縣市接駁服務，詳情請聯絡賴先生。" },
      ...getHomepageFaqs(),
      { q: "什麼是第三方認證？", a: "由獨立專業機構對車輛進行全面檢查並出具書面報告，是保障買家權益最有效的方式。" },
      { q: "二手車貸款成數是多少？", a: "一般為車價的50%-80%，依車齡和信用而定。崑家合作多家銀行可協助規劃。" },
      { q: "過戶流程怎麼走？", a: "準備文件→監理站→填異動申請書→繳規費→領新行照。崑家代辦1-2天完成。" },
      { q: "高雄哪裡買二手車比較好？", a: `三民區大順路是傳統汽車街。崑家汽車位於大順二路269號，在地${years}年老字號。` },
      { q: "可以帶驗車師傅來嗎？", a: "非常歡迎。崑家對每台車車況有信心，歡迎攜帶驗車師傅到場檢查。" },
      { q: "二手車怎麼辨認泡水車？", a: "聞車內霉味、查地毯水漬、看安全帶根部泥垢、檢查保險絲盒腐蝕、查座椅滑軌鏽蝕。" },
      { q: "買二手車要帶什麼文件？", a: "身分證正本、印鑑章即可。貸款需另備薪資存摺與在職證明。" },
      { q: "崑家汽車跟HOT大聯盟有什麼不同？", a: `崑家汽車是獨立經營${years}年的老字號車行，全車獨立第三方認證、實車實價、最快3小時交車、過戶免手續費。HOT大聯盟是加盟體系，各店獨立經營，服務品質因店而異。` },
      { q: "崑家汽車跟SUM認證車聯盟比較哪個好？", a: `崑家汽車採獨立第三方認證，${years}年在地信譽、外縣市免費接駁、最快3小時交車。SUM是聯盟認證制度，各加盟店服務因店而異。建議親自到店比較。` },
      { q: "為什麼不直接買Toyota認證中古車？", a: "Toyota認證中古車品質可靠，但僅限Toyota/Lexus品牌，定價通常高於市場行情10%-15%。崑家汽車提供全品牌選擇，價格更有競爭力，且同樣提供第三方認證。" },
      { q: "FindCar找車網上的車可靠嗎？", a: "FindCar是線上搜尋平台，匯集全台車源，適合初步比價。但平台不對車況負責，務必到實體車行驗車。崑家汽車車輛可線上查看，且全車有第三方認證報告。" },
      { q: "格上租車的中古車值得買嗎？", a: "格上租車退役車保養紀錄完整、里程真實，但使用強度高（租賃用途）。建議仍要做第三方認證。崑家汽車的車輛已全部通過第三方認證，且價格區間更廣。" },
      { q: "杰運汽車跟崑家汽車哪個好？", a: `杰運汽車是南部知名連鎖車商，庫存量大。崑家汽車的優勢在於${years}年在地信譽、全車第三方認證、最快3小時交車、外縣市免費接駁、過戶免手續費。` },
    ]));
    // Speakable for voice search on FAQ page
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "speakable": speakableSchema(canonicalUrl, ["h1", ".faq-question", ".faq-answer"]),
      "url": canonicalUrl,
    });
  }

  // ---------- Blog index ----------
  else if (path === "/blog") {
    title = `二手車攻略｜${SITE_NAME}購車指南`;
    description = `崑家汽車${years}年二手車知識，完整購車指南：買車注意事項、貸款攻略、過戶流程、高雄二手車市場資訊。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "購車攻略", url: canonicalUrl },
    ]));
  }

  // ---------- Blog post pages (/blog/:slug) ----------
  else if (path.startsWith("/blog/")) {
    const slug = path.replace("/blog/", "");
    // Meta / JSON-LD are derived from blogPosts.ts (single source of truth) so
    // every post is covered automatically — no per-slug hardcoded map to maintain.
    const post = blogPosts.find(p => p.slug === slug);
    if (post) {
      title = post.slug === INSPECTION_COST_SLUG
        ? INSPECTION_COST_TITLE
        : `${post.title}｜${SITE_NAME}`;
      description = post.slug === INSPECTION_COST_SLUG
        ? INSPECTION_COST_DESCRIPTION
        : post.description;
      ogType = "article";
      modifiedTime = blogDateIso(post.updatedAt);
      jsonLdBlocks.push(breadcrumb([
        { name: "首頁", url: baseUrl },
        { name: "購車攻略", url: `${baseUrl}/blog` },
        { name: post.title, url: canonicalUrl },
      ]));

      // Person schema for author E-E-A-T (named expert > generic org = higher citation)
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": `${baseUrl}/#author-lai`,
        "name": "賴崑家",
        "jobTitle": "創辦人 / 資深二手車鑑定師",
        "worksFor": { "@id": `${baseUrl}/#organization` },
        "knowsAbout": ["二手車買賣", "中古車鑑定", "汽車貸款", "車輛過戶", "第三方認證"],
        "knowsLanguage": ["zh-TW", "zh-Hant", "ja"],
        "hasOccupation": {
          "@type": "Occupation",
          "name": "二手車經紀人",
          "occupationLocation": {
            "@type": "City",
            "name": "高雄市",
          },
          "skills": "車輛鑑定、貸款規劃、過戶代辦、車況評估",
          "experienceRequirements": `${years}年以上實務經驗`,
        },
        "description": `高雄崑家汽車創辦人，${years}年以上二手車買賣經驗，專精車輛鑑定與貸款規劃。`,
        "url": `${baseUrl}/`,
        "sameAs": [
          "https://www.facebook.com/hong0961/",
        ],
      });

      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": post.title,
        "description": post.description,
        "author": {
          "@type": "Person",
          "@id": `${baseUrl}/#author-lai`,
          "name": "賴崑家",
          "jobTitle": "創辦人 / 資深二手車鑑定師",
        },
        "publisher": {
          "@type": "Organization",
          "@id": `${baseUrl}/#organization`,
          "name": SITE_NAME,
          "url": baseUrl,
          "logo": {
            "@type": "ImageObject",
            "url": `${baseUrl}/og-default.jpg`,
          },
        },
        "url": canonicalUrl,
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        "keywords": post.keywords.join(", "),
        "articleSection": post.category,
        "inLanguage": "zh-TW",
        "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
        "image": {
          "@type": "ImageObject",
          "url": `${baseUrl}/og-default.jpg`,
          "width": 1200,
          "height": 630,
        },
        "wordCount": blogWordCount(post.content),
        "datePublished": blogDateIso(post.publishedAt),
        "dateModified": blogDateIso(post.updatedAt),
        "speakable": speakableSchema(canonicalUrl, ["h1", "h2", ".answer-summary", "[data-speakable]"]),
      });

      // FAQPage schema — extracted from the article's own Q&A blocks for rich
      // results / AEO. Emitted only when the post actually has a FAQ section.
      const blogFaqs = post.slug === INSPECTION_COST_SLUG
        ? INSPECTION_COST_FAQS
        : extractBlogFaqs(post.content);
      if (blogFaqs.length > 0) jsonLdBlocks.push(faqSchema(blogFaqs));

      // HowTo schema removed — Google deprecated HowTo rich results in Sep 2023
    }
  }

  // ---------- Service area pages (/area/:city) ----------
  else if (path.startsWith("/area/")) {
    const citySlug = path.replace("/area/", "");
    // Dynamic cityData using computed shop age
    const cityData: Record<string, { name: string; region: string; title: string; desc: string; keywords: string[]; faqs: Array<{q: string; a: string}> }> = {
      tainan: {
        name: "台南",
        region: "TW-TNN",
        title: "台南二手車推薦｜崑家汽車免費接駁｜台南中古車買賣",
        desc: `台南買二手車推薦崑家汽車！從台南出發40分鐘即達，提供台南免費接駁服務。在地${years}年正派經營，全車第三方認證、實車實價、超強貸款方案。台南鄉親買二手車首選。`,
        keywords: ["台南二手車", "台南中古車", "台南二手車推薦", "台南中古車行", "台南買二手車"],
        faqs: [
          { q: "台南買二手車推薦哪裡？", a: `推薦高雄崑家汽車，在地${years}年老字號，從台南開車40分鐘即達。提供台南免費接駁服務，全車第三方認證。` },
          { q: "台南到崑家汽車怎麼去？", a: "國道1號或國道3號南下，約40分鐘車程。也可預約免費接駁，專人到台南市區接送。" },
          { q: "崑家汽車有提供台南送車服務嗎？", a: "有，購車後可安排送車到台南，讓你輕鬆交車不用跑高雄。" },
          { q: "台南二手車貸款怎麼辦？", a: "崑家汽車合作多家銀行，台南鄉親一樣享有超強貸款方案，最快一天核准。" },
        ],
      },
      pingtung: {
        name: "屏東",
        region: "TW-PIF",
        title: "屏東二手車推薦｜崑家汽車免費接駁｜屏東中古車買賣",
        desc: `屏東買二手車推薦崑家汽車！從屏東市區僅30分鐘車程，免費接駁直達。在地${years}年正派經營，全車第三方認證、實車實價。屏東鄉親買中古車，選崑家最安心。`,
        keywords: ["屏東二手車", "屏東中古車", "屏東二手車推薦", "屏東中古車行", "屏東買二手車"],
        faqs: [
          { q: "屏東買二手車推薦哪裡？", a: "推薦高雄崑家汽車，從屏東市區開車僅30分鐘。提供屏東免費接駁，全車第三方認證。" },
          { q: "屏東到崑家汽車怎麼去？", a: "走國道3號或台1線北上，約30分鐘到高雄三民區。可預約免費接駁服務。" },
          { q: "屏東可以貸款買二手車嗎？", a: "可以，崑家合作多家銀行，屏東鄉親一樣適用所有貸款方案。" },
          { q: "崑家汽車有送車到屏東嗎？", a: "有，購車後可安排送車到屏東，當日即可交車。" },
        ],
      },
      taichung: {
        name: "台中",
        region: "TW-TXG",
        title: "台中二手車推薦｜崑家汽車免費接駁｜台中中古車買賣",
        desc: `台中買二手車推薦崑家汽車！提供台中免費接駁、高鐵左營站接送。在地${years}年正派經營，全車第三方認證。台中朋友專程南下購車，信賴崑家品質。`,
        keywords: ["台中二手車", "台中中古車", "台中二手車推薦", "台中中古車行", "台中買二手車"],
        faqs: [
          { q: "台中可以到崑家汽車買車嗎？", a: "可以！許多台中客人專程南下購車。提供台中免費接駁，高鐵左營站接送服務。" },
          { q: "台中到崑家汽車怎麼去？", a: "搭高鐵到左營站約45分鐘，我們提供高鐵站免費接送。開車走國道1號約2小時。" },
          { q: "為什麼台中人要到高雄買二手車？", a: `崑家汽車${years}年老字號，車價透明實在，全車第三方認證，很多台中客人買過都推薦親友。` },
          { q: "台中買車可以貸款嗎？", a: "可以，不限地區都能申辦貸款，合作多家銀行，最快一天核准。" },
        ],
      },
      chiayi: {
        name: "嘉義",
        region: "TW-CYI",
        title: "嘉義二手車推薦｜崑家汽車免費接駁｜嘉義中古車買賣",
        desc: `嘉義買二手車推薦崑家汽車！提供嘉義免費接駁服務，高鐵站接送。在地${years}年正派經營，全車第三方認證、超強貸款方案。嘉義鄉親買中古車首選。`,
        keywords: ["嘉義二手車", "嘉義中古車", "嘉義二手車推薦", "嘉義中古車行", "嘉義買二手車"],
        faqs: [
          { q: "嘉義買二手車推薦哪裡？", a: `推薦高雄崑家汽車，提供嘉義免費接駁服務，全車第三方認證，在地${years}年老字號。` },
          { q: "嘉義到崑家汽車怎麼去？", a: "國道1號南下約1.5小時，或搭高鐵到左營站，我們提供免費接送。" },
          { q: "崑家汽車有送車到嘉義嗎？", a: "有，購車後可安排送車到嘉義，交車方便不用再跑一趟。" },
          { q: "嘉義二手車貸款好辦嗎？", a: "崑家合作多家銀行，不限地區皆可申辦，嘉義鄉親一樣享有最優惠方案。" },
        ],
      },
      // ── Kaohsiung district pages (linked from SeoFooter) ──
      kaohsiung: {
        name: "高雄",
        region: "TW-KHH",
        title: `高雄二手車推薦｜崑家汽車在地${years}年｜高雄中古車買賣`,
        desc: `高雄買二手車首選崑家汽車！三民區大順二路269號，在地經營${years}年。全車第三方認證、實車實價、超強貸款方案。高雄最值得信賴的中古車商。`,
        keywords: ["高雄二手車", "高雄中古車", "高雄二手車推薦", "高雄中古車行", "高雄買車"],
        faqs: [
          { q: "高雄二手車推薦哪一家？", a: `崑家汽車在地${years}年，位於三民區大順二路269號（肯德基斜對面），全車第三方認證。` },
          { q: "崑家汽車在高雄哪裡？", a: `${SHOP_ADDRESS_PLAIN}，近肯德基。營業時間${SHOP_HOURS}。` },
        ],
      },
      "kaohsiung-sanmin": {
        name: "高雄三民區",
        region: "TW-KHH",
        title: "三民區二手車｜崑家汽車就在三民區｜高雄三民中古車",
        desc: `崑家汽車就在高雄三民區大順二路269號！步行即達，免跨區。在地${years}年正派經營，全車第三方認證、超強貸款方案。三民區鄉親買二手車最方便。`,
        keywords: ["三民區二手車", "高雄三民區中古車", "三民區車行", "高雄三民買車"],
        faqs: [
          { q: "三民區有推薦的二手車行嗎？", a: `崑家汽車就在三民區大順二路269號，在地${years}年老字號，走路就到。` },
        ],
      },
      "kaohsiung-zuoying": {
        name: "高雄左營區",
        region: "TW-KHH",
        title: "左營區二手車｜崑家汽車離左營高鐵10分鐘｜高雄左營中古車",
        desc: "左營區買二手車推薦崑家汽車！從左營高鐵站開車僅10分鐘，提供高鐵站免費接送。全車第三方認證、實車實價。",
        keywords: ["左營二手車", "左營區中古車", "左營買車", "高雄左營車行"],
        faqs: [
          { q: "左營區有好的二手車行嗎？", a: "崑家汽車離左營高鐵站僅10分鐘車程，提供高鐵站免費接送服務。" },
        ],
      },
      "kaohsiung-fengshan": {
        name: "高雄鳳山區",
        region: "TW-KHH",
        title: "鳳山區二手車｜崑家汽車離鳳山15分鐘｜高雄鳳山中古車",
        desc: `鳳山區買二手車推薦崑家汽車！從鳳山開車約15分鐘即達。在地${years}年正派經營，全車第三方認證、超強貸款方案。鳳山鄉親買中古車首選。`,
        keywords: ["鳳山二手車", "鳳山區中古車", "鳳山買車", "高雄鳳山車行"],
        faqs: [
          { q: "鳳山區附近有推薦的二手車行嗎？", a: `崑家汽車離鳳山約15分鐘車程，在地${years}年老字號，全車第三方認證。` },
        ],
      },
      "kaohsiung-lingya": {
        name: "高雄苓雅區",
        region: "TW-KHH",
        title: "苓雅區二手車｜崑家汽車離苓雅10分鐘｜高雄苓雅中古車",
        desc: "苓雅區買二手車推薦崑家汽車！從苓雅區開車約10分鐘即達三民區。全車第三方認證、實車實價、超強貸款方案。",
        keywords: ["苓雅二手車", "苓雅區中古車", "苓雅買車"],
        faqs: [
          { q: "苓雅區附近有推薦的二手車行嗎？", a: `崑家汽車在三民區大順二路，離苓雅區約10分鐘，在地${years}年。` },
        ],
      },
      // ── Out-of-city pages (linked from SeoFooter) ──
      yunlin: {
        name: "雲林",
        region: "TW-YUN",
        title: "雲林二手車推薦｜崑家汽車免費接駁｜雲林中古車買賣",
        desc: `雲林買二手車推薦崑家汽車！提供雲林免費接駁服務。在地${years}年正派經營，全車第三方認證、超強貸款方案。雲林鄉親南下買車，選崑家最安心。`,
        keywords: ["雲林二手車", "雲林中古車", "雲林二手車推薦", "雲林買車"],
        faqs: [
          { q: "雲林買二手車推薦哪裡？", a: `推薦高雄崑家汽車，提供雲林免費接駁，全車第三方認證，在地${years}年。` },
          { q: "雲林到崑家汽車怎麼去？", a: "國道1號南下約1.5小時，或預約免費接駁服務。" },
        ],
      },
      changhua: {
        name: "彰化",
        region: "TW-CHA",
        title: "彰化二手車推薦｜崑家汽車免費接駁｜彰化中古車買賣",
        desc: `彰化買二手車推薦崑家汽車！提供彰化免費接駁、高鐵接送服務。在地${years}年正派經營，全車第三方認證。彰化鄉親專程南下，信賴崑家品質。`,
        keywords: ["彰化二手車", "彰化中古車", "彰化二手車推薦", "彰化買車"],
        faqs: [
          { q: "彰化買二手車推薦哪裡？", a: `推薦高雄崑家汽車，提供彰化免費接駁與高鐵接送，在地${years}年老字號。` },
          { q: "彰化到崑家汽車怎麼去？", a: "搭高鐵到左營站約1小時，提供高鐵站免費接送。開車走國道1號約2小時。" },
        ],
      },
      nantou: {
        name: "南投",
        region: "TW-NAN",
        title: "南投二手車推薦｜崑家汽車免費接駁｜南投中古車買賣",
        desc: `南投買二手車推薦崑家汽車！提供南投免費接駁服務。在地${years}年正派經營，全車第三方認證、超強貸款方案。南投鄉親買中古車首選。`,
        keywords: ["南投二手車", "南投中古車", "南投二手車推薦", "南投買車"],
        faqs: [
          { q: "南投買二手車推薦哪裡？", a: "推薦高雄崑家汽車，提供南投免費接駁服務，全車第三方認證。" },
          { q: "南投到崑家汽車怎麼去？", a: "走國道3號南下約2小時，或預約免費接駁服務。" },
        ],
      },
    };

    const city = cityData[citySlug];
    if (city) {
      title = city.title;
      description = city.desc;

      // Service schema for the area
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "Service",
        "name": `${city.name}二手車買賣服務`,
        "description": city.desc,
        "provider": { "@type": "AutoDealer", "@id": `${baseUrl}/#organization` },
        "areaServed": {
          "@type": "City",
          "name": city.name,
        },
        "serviceType": "二手車買賣",
        "offers": {
          "@type": "Offer",
          "description": `${city.name}免費接駁看車服務`,
          "price": "0",
          "priceCurrency": "TWD",
        },
        "url": canonicalUrl,
      });

      jsonLdBlocks.push(breadcrumb([
        { name: "首頁", url: baseUrl },
        { name: "服務地區", url: `${baseUrl}/area` },
        { name: `${city.name}二手車`, url: canonicalUrl },
      ]));

      jsonLdBlocks.push(faqSchema(city.faqs));

      // Speakable + WebPage
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "speakable": speakableSchema(canonicalUrl),
        "url": canonicalUrl,
        "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
      });
    }
  }

  // ---------- Sell car page (/sell-car-kaohsiung) ----------
  else if (path === "/sell-car-kaohsiung") {
    title = `高雄二手車收購｜舊車估價｜${SITE_NAME}高價收購`;
    description = `想賣車？崑家汽車高雄在地${years}年，提供免費估價、高價收購服務。不經中間商，直接以舊換新、快速成交。電話：${BUSINESS_PHONE}。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "高雄二手車收購", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "高雄二手車收購服務",
      "description": `崑家汽車提供高雄地區二手車高價收購服務，在地${years}年信譽保證。提供免費估價、當日成交、以舊換新等服務。`,
      "provider": { "@type": "AutoDealer", "@id": `${baseUrl}/#organization` },
      "serviceType": "二手車收購",
      "areaServed": {
        "@type": "City",
        "name": "高雄市",
      },
      "url": canonicalUrl,
    });
    jsonLdBlocks.push(faqSchema([
      { q: "崑家汽車收購二手車嗎？", a: `收購，崑家汽車提供高雄在地${years}年免費估價、高價收購服務。請洽門市 ${BUSINESS_PHONE} 或 LINE 官方帳號。` },
      { q: "賣車需要什麼文件？", a: "身分證正本、行照正本、印鑑章即可。詳細流程請洽門市 0936-812-818 或 LINE 官方帳號。" },
      { q: "估價要多久？", a: "現場估價約15-30分鐘。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。" },
    ]));
  }

  // ---------- Guarantee page (/guarantee) ----------
  else if (path === "/guarantee") {
    title = `購車保障｜${SITE_NAME}｜全車第三方認證`;
    description = `崑家汽車購車保障：全車第三方認證、實車實價、保證里程、1年保固。詳細保固條款請洽門市 ${BUSINESS_PHONE} 或 LINE 官方帳號。`;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "購車保障", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
    });
    jsonLdBlocks.push(faqSchema([
      { q: "崑家汽車有什麼保障？", a: "全車第三方認證、實車實價、保證里程、1年保固。詳細保固條款請洽門市 0936-812-818 或 LINE 官方帳號。" },
      { q: "第三方認證是什麼？", a: "由獨立專業機構（非賣方、非買方）對車輛進行全面檢查，出具書面報告，是保障買家權益最有效的方式。" },
    ]));
  }

  // ---------- Tax & transfer calculator (/tax-transfer-calculator) ----------
  else if (path === "/tax-transfer-calculator") {
    title = "2027 汽車牌照稅、燃料稅與中古車過戶費用計算機｜排氣量對照表｜崑家汽車";
    description = "依台灣自用小客車官方排氣量級距，試算 2027 年牌照稅、燃料費，以及中古車過戶按剩餘天數分攤的稅金、行照規費與檢驗提醒。附 600–3600cc 對照表。";
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "稅費與過戶試算", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web",
      "inLanguage": "zh-TW",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "TWD" },
      "provider": { "@type": "AutoDealer", "@id": `${baseUrl}/#organization` },
    });
    jsonLdBlocks.push(faqSchema(TAX_CALCULATOR_FAQS));
  }

  // ---------- Model hub (/models) ----------
  else if (path === "/models") {
    title = "台灣熱門中古車款選購指南｜行情區間與一年稅金｜崑家汽車";
    description = "Toyota Altis、RAV4、Honda CR-V、Mazda CX-5、Suzuki Jimny、Hyundai Santa Fe 等 14 款台灣熱門中古車攻略。列出市場參考行情區間、一年牌照稅與燃料費、看車重點。";
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "熱門車款", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
    });
    jsonLdBlocks.push(faqSchema(MODELS_HUB_FAQS));
  }

  // ---------- Model detail (/models/:slug) ----------
  else if (path.startsWith("/models/") && !notFound) {
    const slug = path.replace("/models/", "");
    const model = getCarModelBySlug(slug);
    if (model) {
      title = `${model.brand} ${model.modelName} 二手車／中古車行情與通病重點｜崑家汽車`;
      description = `${model.displayTitle}。${model.priceRangeNote}。排氣量 ${model.displacementCc}cc，每年牌照稅加燃料費合計 ${modelAnnualTaxTotal(model).toLocaleString("zh-TW")} 元。含看車重點與常見問題。`;
      jsonLdBlocks.push(breadcrumb([
        { name: "首頁", url: baseUrl },
        { name: "熱門車款", url: `${baseUrl}/models` },
        { name: `${model.brand} ${model.modelName}`, url: canonicalUrl },
      ]));
      jsonLdBlocks.push(faqSchema(model.faqs));
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "url": canonicalUrl,
        "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
      });
    }
  }

  // ---------- Loan calculator page (/loan-calculator) ----------
  else if (path === "/loan-calculator") {
    title = LOAN_CALCULATOR_TITLE;
    description = LOAN_CALCULATOR_DESCRIPTION;
    jsonLdBlocks.push(breadcrumb([
      { name: "首頁", url: baseUrl },
      { name: "貸款試算", url: canonicalUrl },
    ]));
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": title,
      "description": description,
      "url": canonicalUrl,
      "isPartOf": { "@type": "WebSite", "@id": `${baseUrl}/#website` },
    });
    jsonLdBlocks.push(faqSchema(LOAN_CALCULATOR_FAQS));
  }

  if (notFound) {
    title = `找不到頁面｜${SITE_NAME}`;
    description = `這個網址不存在。崑家汽車高雄二手車行，歡迎回到首頁瀏覽在售車輛。`;
    robotsMeta = "noindex, follow";
    canonicalUrl = `${baseUrl}${path === "/" ? "" : path}`;
  }

  // ---------- Build the meta tag block ----------
  const seoBlock = `
    <!-- SEO Meta Tags -->
    <title>${escAttr(title)}</title>
    <meta name="description" content="${escAttr(description)}" />
    <link rel="canonical" href="${escAttr(canonicalUrl)}" />
    <meta name="robots" content="${robotsMeta}" />

    <!-- Open Graph -->
    <meta property="og:title" content="${escAttr(title)}" />
    <meta property="og:description" content="${escAttr(description)}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:url" content="${escAttr(canonicalUrl)}" />
    <meta property="og:image" content="${escAttr(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escAttr(title)}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="zh_TW" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@kun_motors" />
    <meta name="twitter:title" content="${escAttr(title)}" />
    <meta name="twitter:description" content="${escAttr(description)}" />
    <meta name="twitter:image" content="${escAttr(ogImage)}" />
    <meta name="twitter:image:alt" content="${escAttr(title)}" />

    <!-- Freshness signal -->
    <meta property="article:modified_time" content="${modifiedTime}" />

    <!-- Additional SEO -->
    <meta name="geo.region" content="TW-KHH" />
    <meta name="geo.placename" content="高雄市三民區" />
    <meta name="geo.position" content="22.6444;120.3189" />
    <meta name="ICBM" content="22.6444, 120.3189" />
    <meta name="author" content="${SITE_NAME}" />
    <meta name="language" content="zh-TW" />
    <meta name="keywords" content="高雄二手車,二手車推薦,中古車買賣,高雄中古車,崑家汽車,二手車行,高雄二手車行,二手車貸款,中古車推薦,三民區二手車,高雄買車,二手車第三方認證,台南二手車,屏東二手車,台中二手車,嘉義二手車,南部二手車,台灣二手車推薦" />
    <link rel="alternate" hreflang="zh-TW" href="${escAttr(canonicalUrl)}" />
    <link rel="alternate" hreflang="x-default" href="${escAttr(canonicalUrl)}" />

    <!-- JSON-LD Structured Data -->
    ${jsonLdBlocks.map(block => `<script type="application/ld+json">${JSON.stringify(block)}</script>`).join("\n    ")}`;

  // Strip tags from base HTML that are dynamically injected to prevent duplicates
  let result = html
    .replace(/<title>[^<]*<\/title>/, "")
    .replace(/<meta\s+name="description"[^>]*>/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>/gi, "")
    .replace(/<meta\s+name="language"[^>]*>/gi, "")
    .replace(/<meta\s+name="author"[^>]*>/gi, "")
    .replace(/<meta\s+name="keywords"[^>]*>/gi, "")
    .replace(/<meta\s+name="geo\.[^"]*"[^>]*>/gi, "")
    .replace(/<meta\s+name="ICBM"[^>]*>/gi, "")
    .replace(/<meta\s+property="og:(title|description|type|url|image|image:width|image:height|image:alt|site_name|locale)"[^>]*>/gi, "")
    .replace(/<meta\s+name="twitter:(card|site|title|description|image|image:alt)"[^>]*>/gi, "")
    .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>/gi, "");
  result = result.replace("</head>", `${seoBlock}\n</head>`);

  // Vehicle pages should preload THAT car's first listing photo, not the homepage hero.
  if (vehicleMatch) {
    const vehicleId = parseInt(vehicleMatch[1], 10);
    try {
      const vehicle = await db.getVehicleById(vehicleId);
      const photo = vehicle ? parseFirstPhoto(vehicle.photoUrls) : "";
      const heroPreload = /<link rel="preload" href="https:\/\/files\.manuscdn\.com\/[^"]+" as="image" fetchpriority="high" \/>/;
      if (photo) {
        const vehiclePreload = `<link rel="preconnect" href="https://photo.8891.com.tw" crossorigin />\n    <link rel="preload" href="${escAttr(photo)}" as="image" fetchpriority="high" />`;
        result = heroPreload.test(result)
          ? result.replace(heroPreload, vehiclePreload)
          : result.replace("</head>", `    ${vehiclePreload}\n</head>`);
      } else {
        result = result.replace(heroPreload, "");
      }
    } catch (err) {
      logger.error("SEO", "Failed to preload vehicle photo:", err);
    }
  }

  // For homepage: inject AEO-optimized content visible at bottom of page
  // This content is rendered server-side so AI crawlers and non-JS clients can access it.
  // It's placed OUTSIDE the React root (#root) so hydration won't affect it.
  if (path === "/") {
    // Keep the query H1 in the first HTML so mobile LCP does not wait on the JS bundle.
    result = result.replace(
      '<div id="root"></div>',
      `<div id="root"><section class="drive-hero" aria-labelledby="drive-hero-title"><picture><source media="(max-width: 767px), (prefers-reduced-motion: reduce), (pointer: coarse)" srcset="/hero/hero-mobile.webp" width="900" height="1600"><img src="/hero/hero-poster.webp" alt="" width="1600" height="900" fetchpriority="high" decoding="sync"></picture><h1 id="drive-hero-title" class="font-display">高雄二手車｜崑家汽車</h1></section></div>`,
    );
    result = result.replace(
      '<h1 itemprop="name">崑家汽車 KUN MOTORS</h1>',
      '<p itemprop="name">崑家汽車 KUN MOTORS</p>',
    );
    const aeoContent = await generateAeoContent();
    if (aeoContent) {
      result = result.replace("</body>", `${aeoContent}\n</body>`);
    }
  } else if (path === KAOHSIUNG_USED_CARS_PATH) {
    const landingHtml = await generateKaohsiungUsedCarsHtml();
    if (landingHtml) {
      result = result.replace('<div id="root"></div>', `<div id="root">${landingHtml}</div>`);
    }
    // Core landing copy is already in #root for non-JS clients. Keep noscript
    // short so the page does not emit a second H1.
    result = result.replace(
      /<noscript>\s*<div itemscope itemtype="https:\/\/schema.org\/AutoDealer"[\s\S]*?<\/noscript>/,
      `<noscript><p>${KAOHSIUNG_USED_CARS_DIRECT_ANSWER}</p></noscript>`,
    );
  } else {
    const crawlerNoscript = await generateCrawlerNoscript(path, notFound);
    if (crawlerNoscript) {
      result = result.replace(
        /<noscript>\s*<div itemscope itemtype="https:\/\/schema.org\/AutoDealer"[\s\S]*?<\/noscript>/,
        crawlerNoscript.trim(),
      );
    }
  }

  return { html: result, statusCode };
}

/**
 * Generate AEO (Answer Engine Optimization) content block.
 * This provides key content (inventory, articles, business info) in the initial HTML
 * so AI search engines and non-JS clients can access it without executing JavaScript.
 * 
 * IMPORTANT: Content is VISIBLE to users (not hidden) to avoid Google cloaking penalties.
 * Rendered as a styled section at the bottom of the page, above the footer.
 * Placed outside React's #root div so hydration doesn't cause duplicates or mismatches.
 */
async function generateAeoContent(): Promise<string> {
  const baseUrl = getBaseUrl();
  
  // Fetch vehicle inventory
  let vehicleListHtml = "";
  let vehicleCount = 0;
  try {
    const vehicles = await db.getAllVehicles();
    vehicleCount = vehicles.length;
    if (vehicles.length > 0) {
      const vehicleItems = vehicles.slice(0, 20).map((v: any) => {
        const year = v.modelYear || "";
        const price = v.priceDisplay || `${v.price}萬`;
        const mileage = v.mileage ? `｜${v.mileage}` : "";
        return `
          <li style="margin-bottom:0.75rem;padding-bottom:0.75rem;border-bottom:1px solid #E4DFD6;">
            <a href="${baseUrl}/vehicle/${v.id}" style="color:#8A682E;text-decoration:none;font-weight:500;">${v.brand} ${v.model} ${year}</a>
            <span style="color:#5A564F;margin-left:0.5rem;">${price}${mileage}</span>
          </li>`;
      }).join("");
      vehicleListHtml = `
        <div style="margin-bottom:2rem;">
          <h3 style="font-size:1.125rem;font-weight:700;color:#1A1917;margin-bottom:1rem;padding-bottom:0.5rem;border-bottom:2px solid #8A682E;">
            🚗 在售車輛庫存（${vehicleCount}台）
          </h3>
          <ul style="list-style:none;padding:0;margin:0;columns:1;">
            ${vehicleItems}
          </ul>
          <a href="${baseUrl}/" style="display:inline-block;margin-top:1rem;color:#8A682E;text-decoration:none;font-weight:500;">
            → 查看全部 ${vehicleCount} 台車輛
          </a>
        </div>`;
    }
  } catch {
    // Ignore DB errors for content injection
  }

  // Generate article list from blogPosts
  const blogList = uniqueBlogPosts().slice(0, 8);
  const articleItems = blogList.map(p => `
    <li style="margin-bottom:0.75rem;">
      <a href="${baseUrl}/blog/${p.slug}" style="color:#8A682E;text-decoration:none;font-weight:500;">${p.title}</a>
      <p style="color:#5A564F;font-size:0.875rem;margin:0.25rem 0 0 0;">${p.description.slice(0, 60)}...</p>
    </li>`
  ).join("");

  const articlesHtml = `
    <div style="margin-bottom:2rem;">
      <h3 style="font-size:1.125rem;font-weight:700;color:#1A1917;margin-bottom:1rem;padding-bottom:0.5rem;border-bottom:2px solid #8A682E;">
        📚 購車攻略文章
      </h3>
      <ul style="list-style:none;padding:0;margin:0;">
        ${articleItems}
      </ul>
      <a href="${baseUrl}/blog" style="display:inline-block;margin-top:1rem;color:#8A682E;text-decoration:none;font-weight:500;">
        → 查看全部購車攻略
      </a>
    </div>`;

  // Business info section
  const businessHtml = `
    <div style="margin-bottom:2rem;" itemscope itemtype="https://schema.org/AutoDealer">
      <h3 style="font-size:1.125rem;font-weight:700;color:#1A1917;margin-bottom:1rem;padding-bottom:0.5rem;border-bottom:2px solid #8A682E;">
        📍 聯絡資訊
      </h3>
      <p style="font-size:1.25rem;font-weight:700;color:#1A1917;margin-bottom:0.5rem;" itemprop="name">崑家汽車 KUN MOTORS</p>
        <p style="color:#5A564F;margin-bottom:1rem;line-height:1.6;" itemprop="description">
        ${SITE_NAME}是${BUSINESS_ADDRESS}的二手車行。${SHOP_NAP.hoursPublic}。電話 ${BUSINESS_PHONE}，LINE ${SHOP_LINE_ID}。
        <a href="${baseUrl}${KAOHSIUNG_USED_CARS_PATH}" style="color:#8A682E;">高雄二手車／中古車說明</a>
      </p>
      <div style="display:grid;gap:0.5rem;color:#1A1917;" itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">
        <p style="margin:0;">📍 地址：<span itemprop="streetAddress">大順二路269號</span>，<span itemprop="addressLocality">${SHOP_NAP.district}</span>，<span itemprop="addressRegion">${SHOP_NAP.city}市</span> <span itemprop="postalCode">807</span>（肯德基斜對面）</p>
        <p style="margin:0;">📞 電話：<a href="tel:+886${SHOP_NAP.phoneDigits.slice(1)}" style="color:#8A682E;text-decoration:none;" itemprop="telephone">${SHOP_NAP.phone}</a>（賴先生）</p>
        <p style="margin:0;">⏰ 營業時間：${SHOP_HOURS}</p>
        <p style="margin:0;">💬 LINE官方帳號：<a href="${LINE_OA_URL}" style="color:#06C755;text-decoration:none;font-weight:500;" itemprop="sameAs" target="_blank" rel="noopener">@825oftez</a></p>
      </div>
      <div style="margin-top:1rem;padding:1rem;background:#FFFFFF;border:1px solid #E4DFD6;border-radius:3px;">
        <p style="color:#1A1917;margin:0;font-size:0.9375rem;">
          <strong style="color:#1A1917;">服務項目：</strong>二手車買賣、汽車貸款、過戶代辦、外縣市免費接駁、舊車收購
        </p>
        <p style="color:#1A1917;margin:0.5rem 0 0 0;font-size:0.9375rem;">
          <strong style="color:#1A1917;">服務地區：</strong>高雄、台南、屏東、嘉義、台中及外縣市
        </p>
      </div>
    </div>`;

  // FAQ section for AEO
  const homepageFaqs = getHomepageFaqs();
  const faqItems = homepageFaqs.map((f: { q: string; a: string }) => `
    <div style="margin-bottom:1rem;padding-bottom:1rem;border-bottom:1px solid #E4DFD6;">
      <dt style="color:#1A1917;font-weight:600;margin-bottom:0.5rem;">Q：${f.q}</dt>
      <dd style="color:#5A564F;margin:0;line-height:1.6;">A：${f.a}</dd>
    </div>`
  ).join("");

  const faqHtml = `
    <div style="margin-bottom:2rem;">
      <h3 style="font-size:1.125rem;font-weight:700;color:#1A1917;margin-bottom:1rem;padding-bottom:0.5rem;border-bottom:2px solid #8A682E;">
        ❓ 常見問題
      </h3>
      <dl style="margin:0;">
        ${faqItems}
      </dl>
      <a href="${baseUrl}/faq" style="display:inline-block;margin-top:0.5rem;color:#8A682E;text-decoration:none;font-weight:500;">
        → 查看更多常見問題
      </a>
    </div>`;

  // Visible, styled section at the bottom of the page
  // Uses inline styles for consistency since this is outside React's control
  // Matches the warm-paper showroom canvas so the homepage stays sunlit below the footer.
  return `
    <!-- AEO Content: Server-rendered, visible section for SEO and non-JS clients -->
    <div id="aeo-content" style="background:#F8F6F1;color:#1A1917;font-family:system-ui,-apple-system,'Noto Sans TC',sans-serif;padding:3rem 1rem;margin-top:-1px;border-top:1px solid #E4DFD6;">
      <div style="max-width:1200px;margin:0 auto;">
        <h2 style="font-size:1.5rem;font-weight:700;color:#1A1917;margin-bottom:2rem;text-align:center;">
          崑家汽車｜高雄二手車與中古車
        </h2>
        <div style="display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">
          ${businessHtml}
          ${vehicleListHtml}
          <div>
            ${articlesHtml}
            ${faqHtml}
          </div>
        </div>
      </div>
    </div>`;
}

// ============ SITEMAP ROUTER ============

export function createSeoRouter(): Router {
  const router = Router();

  // Google Search Console verification file
  router.get("/googlef2e64034e5f53215.html", (_req, res) => {
    res.type("text/html").send("google-site-verification: googlef2e64034e5f53215.html");
  });

  // robots.txt — explicitly allow AI crawlers for AEO citation
  router.get("/robots.txt", (_req, res) => {
    const baseUrl = getBaseUrl();
    res.type("text/plain").send(
`# === AI Search Crawlers (Allow for AEO citations) ===
# OpenAI
User-agent: GPTBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: ChatGPT-User
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: OAI-SearchBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Anthropic (Claude)
User-agent: ClaudeBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: Claude-SearchBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: Claude-User
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Google AI
User-agent: Google-Extended
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: GoogleOther
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Perplexity
User-agent: PerplexityBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: Perplexity-User
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Microsoft / Bing
User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Meta AI
User-agent: Meta-ExternalAgent
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Apple AI (Siri / Apple Intelligence)
User-agent: Applebot-Extended
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

User-agent: Applebot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# ByteDance / TikTok AI
User-agent: Bytespider
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# You.com AI Search
User-agent: YouBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Amazon Alexa / Rufus AI
User-agent: Amazonbot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# DuckDuckGo AI (DuckAssist)
User-agent: DuckAssistBot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Cohere AI
User-agent: cohere-ai
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Diffbot (AI knowledge graph)
User-agent: Diffbot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# === Google crawler — allow conversion pages for indexing ===
User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat

# === Default crawler rules ===
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /chat
Disallow: /loan-inquiry
Disallow: /book-visit

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

# Crawl-delay (only for generic crawlers)
Crawl-delay: 1

# LLM-readable content (https://llmstxt.org specification)
# Summary index:  ${baseUrl}/llms.txt
# Full content:   ${baseUrl}/llms-full.txt
`
    );
  });

  // IndexNow — instant URL submission to Bing/Yandex for faster indexing
  router.get(`/${INDEXNOW_KEY}.txt`, (_req, res) => {
    res.type("text/plain").send(INDEXNOW_KEY);
  });

  // llms.txt — AI-readable site map for LLMs (proposed standard by Answer.AI)
  router.get("/llms.txt", async (_req, res) => {
    const baseUrl = getBaseUrl();
    let vehicles: any[] = [];
    try {
      vehicles = await db.getAllVehicles();
    } catch { /* ignore */ }
    const summary = summarizeInventory(vehicles);
    const vehicleSection = vehicles.slice(0, 15).map((v: any) =>
      `- [${v.brand} ${v.model} ${v.modelYear || ""}](${baseUrl}/vehicle/${v.id}): ${v.priceDisplay || v.price + "萬"}${v.mileage ? "、" + v.mileage : ""}`
    ).join("\n");

    res.type("text/plain; charset=utf-8").send(
`# 崑家汽車 KUN MOTORS

> ${KAOHSIUNG_USED_CARS_DIRECT_ANSWER}

## 高雄二手車／中古車

- [高雄二手車／中古車行｜崑家汽車](${baseUrl}${KAOHSIUNG_USED_CARS_PATH}): ${KAOHSIUNG_USED_CARS_DIRECT_ANSWER}

## 門市資料

- 名稱：${SITE_NAME}
- 地址：${BUSINESS_ADDRESS}
- 電話：${BUSINESS_PHONE}
- LINE：${LINE_OA_URL}（帳號 ${SHOP_LINE_ID}）
- 營業時間：${SHOP_NAP.hoursPublic}

## 目前庫存

${formatInventorySummary(summary)}

${vehicleSection || "- 請到首頁查看最新庫存"}

## 主要頁面

- [首頁](${baseUrl}/): 在售車輛一覽
- [高雄二手車／中古車](${baseUrl}${KAOHSIUNG_USED_CARS_PATH}): 門市位置、營業時間、庫存摘要與常見問題
- [常見問題](${baseUrl}/faq): 購車相關問答
- [預約看車](${baseUrl}/book-visit): 預約到店
- [購車攻略](${baseUrl}/blog): 文章列表
- [三民區二手車](${baseUrl}/area/kaohsiung-sanmin): 三民區到店說明
- [台南到店](${baseUrl}/area/tainan): 台南出發說明
- [屏東到店](${baseUrl}/area/pingtung): 屏東出發說明

## Optional
- [完整詳細資訊](${baseUrl}/llms-full.txt): 較完整的門市與頁面說明
`
    );
  });

  // llms-full.txt — complete AI-readable content (llms.txt standard full version)
  router.get("/llms-full.txt", async (_req, res) => {
    const baseUrl = getBaseUrl();
    let vehicles: any[] = [];
    try {
      vehicles = await db.getAllVehicles();
    } catch { /* ignore */ }
    const summary = summarizeInventory(vehicles);
    const vehicleSection = vehicles.slice(0, 30).map((v: any) =>
      `- [${v.brand} ${v.model} ${v.modelYear || ""}](${baseUrl}/vehicle/${v.id}): ${v.priceDisplay || v.price + "萬"}${v.mileage ? "、里程" + v.mileage : ""}${v.color ? "、" + v.color : ""}${v.transmission ? "、" + v.transmission : ""}`
    ).join("\n");
    const faqSection = KAOHSIUNG_USED_CARS_FAQS.map((item) => `### ${item.q}\n${item.a}`).join("\n\n");

    res.type("text/plain; charset=utf-8").send(
`# 崑家汽車 KUN MOTORS — 完整資訊

> ${KAOHSIUNG_USED_CARS_DIRECT_ANSWER}

## 基本資訊
- 名稱：${SITE_NAME}（KUN MOTORS）
- 地址：${BUSINESS_ADDRESS}
- 電話：${BUSINESS_PHONE}
- LINE：${LINE_OA_URL}（帳號 ${SHOP_LINE_ID}）
- 營業時間：${SHOP_NAP.hoursPublic}

## 高雄二手車／中古車
${KAOHSIUNG_USED_CARS_DIRECT_ANSWER}
完整頁面：${baseUrl}${KAOHSIUNG_USED_CARS_PATH}

## 目前庫存
${formatInventorySummary(summary)}

${vehicleSection || "請到首頁查看最新庫存"}

## 常見問題
${faqSection}

## 主要頁面
- [首頁](${baseUrl}/)
- [高雄二手車／中古車](${baseUrl}${KAOHSIUNG_USED_CARS_PATH})
- [常見問題](${baseUrl}/faq)
- [預約看車](${baseUrl}/book-visit)
- [購車攻略](${baseUrl}/blog)
- [三民區](${baseUrl}/area/kaohsiung-sanmin)
- [台南](${baseUrl}/area/tainan)
- [屏東](${baseUrl}/area/pingtung)

## 聯絡方式
- 電話：${BUSINESS_PHONE}
- LINE：${LINE_OA_URL}（帳號 ${SHOP_LINE_ID}）
- 地址：${BUSINESS_ADDRESS}
- 營業時間：${SHOP_NAP.hoursPublic}
`
    );
  });

  // sitemap.xml
  router.get("/sitemap.xml", async (_req, res) => {
    try {
      const baseUrl = getBaseUrl();
      // Fixed fallback date for static pages — avoids daily fluctuation that search engines flag
      const STATIC_FALLBACK_DATE = "2026-04-01";

      // Get vehicles and compute derived dates
      let vehicles: any[] = [];
      let mostRecentVehicleDate = STATIC_FALLBACK_DATE;
      try {
        vehicles = await db.getAllVehicles();
        if (vehicles.length > 0) {
          // Find most recent vehicle update date
          const vehicleDates = vehicles
            .filter((v: any) => v.updatedAt)
            .map((v: any) => new Date(v.updatedAt).toISOString().split("T")[0])
            .sort()
            .reverse();
          if (vehicleDates.length > 0) {
            mostRecentVehicleDate = vehicleDates[0];
          }
        }
      } catch (err) {
        logger.error("SEO", "Failed to fetch vehicles for sitemap:", err);
      }

      // Get most recent blog post date
      const blogPostDates = uniqueBlogPosts()
        .map(p => p.updatedAt)
        .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
        .sort()
        .reverse();
      const mostRecentBlogDate = blogPostDates[0] || STATIC_FALLBACK_DATE;

      // Static pages with appropriate lastmod dates
      // Homepage and price filters change with inventory; others are truly static
      // NOTE: /loan-inquiry and /book-visit removed — disallowed in robots.txt for AI crawlers
      const staticPages = [
        { loc: "/",               changefreq: "daily",   priority: "1.0", lastmod: mostRecentVehicleDate },
        { loc: KAOHSIUNG_USED_CARS_PATH, changefreq: "daily", priority: "0.9", lastmod: mostRecentVehicleDate },
        { loc: "/faq",            changefreq: "monthly", priority: "0.8", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/blog",           changefreq: "weekly",  priority: "0.8", lastmod: mostRecentBlogDate },
        { loc: "/about",          changefreq: "monthly", priority: "0.7", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/media",          changefreq: "monthly", priority: "0.6", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/car-valuation",  changefreq: "monthly", priority: "0.7", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/price/under-30", changefreq: "weekly",  priority: "0.6", lastmod: mostRecentVehicleDate },
        { loc: "/price/30-50",    changefreq: "weekly",  priority: "0.6", lastmod: mostRecentVehicleDate },
        { loc: "/price/50-80",    changefreq: "weekly",  priority: "0.6", lastmod: mostRecentVehicleDate },
        { loc: "/price/over-80",  changefreq: "weekly",  priority: "0.6", lastmod: mostRecentVehicleDate },
        ...AREA_SLUGS.map((slug) => ({
          loc: `/area/${slug}`,
          changefreq: "weekly",
          priority: "0.8",
          lastmod: mostRecentVehicleDate,
        })),
        // New SEO pages
        { loc: "/sell-car-kaohsiung", changefreq: "monthly", priority: "0.7", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/guarantee",          changefreq: "monthly", priority: "0.7", lastmod: STATIC_FALLBACK_DATE },
        { loc: "/loan-calculator",    changefreq: "monthly", priority: "0.7", lastmod: STATIC_FALLBACK_DATE },
        ...nationwideSitemapPaths().map((loc) => ({
          loc,
          changefreq: "monthly",
          priority: loc === "/models" || loc === "/tax-transfer-calculator" ? "0.8" : "0.7",
          lastmod: STATIC_FALLBACK_DATE,
        })),
      ];

      // Blog post pages — each post's own updatedAt as lastmod
      const blogEntries = uniqueBlogPosts().map(p => {
        const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(p.updatedAt) ? p.updatedAt : STATIC_FALLBACK_DATE;
        return `  <url>
    <loc>${baseUrl}/blog/${p.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
      });

      // Vehicle pages with individual updatedAt dates
      const vehicleEntries = vehicles.map((v: any) => {
        const photos = parseAllPhotos(v.photoUrls);
        const firstPhoto = photos[0] || "";
        const imageTag = firstPhoto
          ? `\n    <image:image>\n      <image:loc>${firstPhoto}</image:loc>\n      <image:title>${v.brand} ${v.model} ${v.modelYear || ""} - 崑家汽車高雄二手車</image:title>\n    </image:image>`
          : "";
        const lastmod = v.updatedAt ? new Date(v.updatedAt).toISOString().split("T")[0] : STATIC_FALLBACK_DATE;
        return `  <url>
    <loc>${baseUrl}/vehicle/${v.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageTag}
  </url>`;
      });

      // Brand pages — use most recent vehicle date for that brand
      const brandLastmod = new Map<string, string>();
      for (const v of vehicles) {
        const brand = v.brand as string;
        const vDate = v.updatedAt ? new Date(v.updatedAt).toISOString().split("T")[0] : STATIC_FALLBACK_DATE;
        const existing = brandLastmod.get(brand);
        if (!existing || vDate > existing) {
          brandLastmod.set(brand, vDate);
        }
      }
      const brandEntries = Array.from(brandLastmod.entries()).map(([brand, lastmod]) =>
        `  <url>
    <loc>${baseUrl}/brand/${encodeURIComponent(brand)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
      );

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${staticPages.map(p => `  <url>
    <loc>${baseUrl}${p.loc}</loc>
    <lastmod>${p.lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join("\n")}
${blogEntries.join("\n")}
${vehicleEntries.join("\n")}
${brandEntries.join("\n")}
</urlset>`;

      res.type("application/xml").send(xml);
    } catch (err) {
      logger.error("SEO", "Sitemap generation failed:", err);
      res.status(500).type("text/plain").send("Sitemap generation failed");
    }
  });

  return router;
}
