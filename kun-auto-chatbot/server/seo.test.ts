import { beforeEach, describe, expect, it, vi } from "vitest";

const getVehicleById = vi.fn();
const getAllVehicles = vi.fn();

vi.mock("./db", () => ({
  getVehicleById: (...args: unknown[]) => getVehicleById(...args),
  getAllVehicles: (...args: unknown[]) => getAllVehicles(...args),
}));

import { injectSeoTags } from "./seo";
import { resolveSeoHttpStatus, vehicleCrawlerTitle, vehiclePriceText } from "./seoCrawlerHtml";
import { nationwideSitemapPaths } from "./seoNationwideHtml";
import { CAR_MODELS } from "../shared/carModelsData";

const BASE_HTML = `<!doctype html>
<html>
  <head>
    <title>default</title>
  </head>
  <body>
    <div id="root"></div>
    <noscript>
      <div itemscope itemtype="https://schema.org/AutoDealer" style="max-width:800px;">
        <h1>崑家汽車 KUN MOTORS</h1>
      </div>
    </noscript>
  </body>
</html>`;

const availableCar = {
  id: 30,
  brand: "Hyundai",
  model: "Tucson",
  modelYear: "2025",
  price: "89.8",
  priceDisplay: "89.8萬",
  mileage: "1.2萬公里",
  color: "白色",
  displacement: "1.6L",
  transmission: "自排",
  fuelType: "汽油",
  location: "高雄市",
  description: "實車實價，第三方認證。",
  features: "環景、電尾門",
  photoUrls: "[]",
  status: "available",
};

const soldCar = {
  ...availableCar,
  id: 2,
  brand: "Mazda",
  model: "CX-30",
  modelYear: "2023",
  price: "63.8",
  priceDisplay: "63.8萬",
  status: "sold",
};

describe("SEO helpers", () => {
  it("keeps 【已售出】 in sold vehicle crawler titles", () => {
    expect(vehicleCrawlerTitle(soldCar)).toBe("【已售出】2023年 Mazda CX-30");
    expect(vehicleCrawlerTitle(availableCar)).toBe("2025年 Hyundai Tucson");
  });

  it("uses 售價未提供 when price is missing", () => {
    expect(vehiclePriceText({ price: null, priceDisplay: "" })).toBe("售價未提供");
    expect(vehiclePriceText({ price: "0", priceDisplay: null })).toBe("售價未提供");
  });
});

describe("injectSeoTags", () => {
  beforeEach(() => {
    getVehicleById.mockReset();
    getAllVehicles.mockReset();
    getAllVehicles.mockResolvedValue([availableCar]);
  });

  it("returns 404 and noindex for unknown routes", async () => {
    const result = await injectSeoTags(BASE_HTML, "/nonexistent-page-xyz");
    expect(result.statusCode).toBe(404);
    expect(result.html).toContain('content="noindex, follow"');
    expect(result.html).toContain("找不到這個頁面");
  });

  it("returns 404 for missing vehicles", async () => {
    getVehicleById.mockResolvedValue(undefined);
    expect(await resolveSeoHttpStatus("/vehicle/9999")).toBe(404);
    const result = await injectSeoTags(BASE_HTML, "/vehicle/9999");
    expect(result.statusCode).toBe(404);
    expect(result.html).toContain('content="noindex, follow"');
  });

  it("returns 404 for unknown blog slugs", async () => {
    const result = await injectSeoTags(BASE_HTML, "/blog/not-a-real-post");
    expect(result.statusCode).toBe(404);
    expect(result.html).toContain("找不到這篇文章");
  });

  it("injects page-specific about and FAQ crawler HTML", async () => {
    const about = await injectSeoTags(BASE_HTML, "/about");
    expect(about.statusCode).toBe(200);
    expect(about.html).toContain("<h1>關於崑家汽車</h1>");
    expect(about.html).toContain("崑家汽車成立於1986年");

    const faq = await injectSeoTags(BASE_HTML, "/faq");
    expect(faq.statusCode).toBe(200);
    expect(faq.html).toContain("<h1>常見問題 FAQ｜崑家汽車</h1>");
    expect(faq.html).toContain("預約看車要付費嗎？");
  });

  it("injects vehicle specs and sold handling", async () => {
    getVehicleById.mockResolvedValue(soldCar);
    const result = await injectSeoTags(BASE_HTML, "/vehicle/2");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("【已售出】");
    expect(result.html).toContain("<h1>【已售出】2023年 Mazda CX-30</h1>");
    expect(result.html).toContain("https://schema.org/SoldOut");
    expect(result.html).not.toContain("可以預約看這台Mazda CX-30嗎？");
    expect(result.html).toContain("這台車已售出，無法預約賞車");
    expect(result.html).toContain("0936-812-818");
    expect(result.html).toContain("每日 09:30–20:00");
    expect(result.html).toContain("@825oftez");
    expect(result.html).toContain("高雄市三民區大順二路269號");
  });

  it("marks in-stock vehicles as InStock and keeps booking FAQ", async () => {
    getVehicleById.mockResolvedValue(availableCar);
    const result = await injectSeoTags(BASE_HTML, "/vehicle/30");
    expect(result.html).toContain("https://schema.org/InStock");
    expect(result.html).toContain("可以預約看這台Hyundai Tucson嗎？");
    expect(result.html).not.toContain("【已售出】");
  });

  it("preloads the listing photo on a vehicle page", async () => {
    getVehicleById.mockResolvedValue({
      ...availableCar,
      photoUrls: "https://photo.8891.com.tw/car-15.jpg|https://photo.8891.com.tw/car-15b.jpg",
    });
    const html = BASE_HTML.replace(
      "</head>",
      [
        '<link rel="preload" href="https://files.manuscdn.com/user_upload_by_module/session_file/310419663029682479/HUwsVqzcZmQPFDJR.jpg" as="image" fetchpriority="high" />',
        '<link rel="preload" href="/hero/hero-mobile.webp" as="image" type="image/webp" media="(max-width: 767px), (prefers-reduced-motion: reduce)" fetchpriority="high" />',
        "</head>",
      ].join("\n  "),
    );
    const result = await injectSeoTags(html, "/vehicle/30");
    expect(result.html).toContain('href="https://photo.8891.com.tw/car-15.jpg" as="image" fetchpriority="high"');
    expect(result.html).not.toContain("HUwsVqzcZmQPFDJR.jpg");
    expect(result.html).not.toContain("/hero/hero-mobile.webp");
  });

  it("noindexes 0-stock brand pages", async () => {
    getAllVehicles.mockResolvedValue([availableCar]);
    const result = await injectSeoTags(BASE_HTML, "/brand/Benz");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain('content="noindex, follow"');
    expect(result.html).toContain("Benz 二手車推薦");
  });

  it("returns 404 for unknown brand slugs", async () => {
    getAllVehicles.mockResolvedValue([availableCar]);
    expect(await resolveSeoHttpStatus("/brand/NotARealBrandXYZ")).toBe(404);
    const result = await injectSeoTags(BASE_HTML, "/brand/NotARealBrandXYZ");
    expect(result.statusCode).toBe(404);
    expect(result.html).toContain('content="noindex, follow"');
    expect(result.html).toContain("找不到這個頁面");
  });

  it("removes the dead SUM sameAs URL and keeps the Railway base URL", async () => {
    const result = await injectSeoTags(BASE_HTML, "/");
    expect(result.statusCode).toBe(200);
    expect(result.html).not.toContain("sum.com.tw/storeinfo-71008.php");
    expect(result.html).toContain("https://claude-code-remote-production.up.railway.app");
    expect(result.html).toContain("0936-812-818");
  });

  it("serves the tax calculator with WebApplication, FAQPage, and noscript tax table", async () => {
    const result = await injectSeoTags(BASE_HTML, "/tax-transfer-calculator");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("2027 汽車牌照稅、燃料稅與中古車過戶費用計算機｜排氣量對照表｜崑家汽車");
    expect(result.html).toContain('"@type":"WebApplication"');
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain("過戶要帶什麼");
    expect(result.html).toContain("<h1>2027 汽車牌照稅、燃料稅與中古車過戶費用計算機</h1>");
    expect(result.html).toContain("1201–1800cc");
    expect(result.html).toContain("7,120");
    expect(result.html).toContain("行照規費");
  });

  it("lists all 14 model guides on /models", async () => {
    const result = await injectSeoTags(BASE_HTML, "/models");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("<h1>台灣熱門中古車款選購指南</h1>");
    for (const model of CAR_MODELS) {
      expect(result.html).toContain(`/models/${model.slug}`);
      expect(result.html).toContain(model.displayTitle);
    }
    expect(CAR_MODELS).toHaveLength(14);
  });

  it("serves toyota-altis with FAQPage JSON-LD and inspection checkpoints", async () => {
    const result = await injectSeoTags(BASE_HTML, "/models/toyota-altis");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("Toyota Corolla Altis 二手車／中古車行情與通病重點");
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain('"@type":"BreadcrumbList"');
    expect(result.html).toContain("常見通病與看車重點");
    expect(result.html).toContain("檢查引擎腳與變速箱是否有頓挫、異音，尤其高里程 CVT。");
  });

  it("returns 404 and noindex for unknown model slugs", async () => {
    expect(await resolveSeoHttpStatus("/models/nonexistent-car")).toBe(404);
    const result = await injectSeoTags(BASE_HTML, "/models/nonexistent-car");
    expect(result.statusCode).toBe(404);
    expect(result.html).toContain('content="noindex, follow"');
    expect(result.html).toContain("找不到這個頁面");
  });

  it("includes the calculator, models hub, and all 14 model URLs in the sitemap path list", () => {
    const paths = nationwideSitemapPaths();
    expect(paths).toContain("/tax-transfer-calculator");
    expect(paths).toContain("/models");
    expect(paths).toContain("/models/toyota-altis");
    for (const model of CAR_MODELS) {
      expect(paths).toContain(`/models/${model.slug}`);
    }
    expect(paths).toHaveLength(16);
  });

  it("ranks /blog/used-car-inspection-cost with 2027 title and FAQPage schema", async () => {
    const result = await injectSeoTags(BASE_HTML, "/blog/used-car-inspection-cost");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("<title>2027 中古車第三方認證與鑑定費用表｜Goo、SAVE、SGS 價格一次看｜崑家汽車</title>");
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain("中古車第三方認證或鑑定費用大概多少？誰出錢？");
    expect(result.html).toContain("Goo 認證、SAVE、YES、SGS（巨鎧）差別在哪？");
    expect(result.html).toContain("崑家汽車的在售車有附第三方認證嗎？");
    expect(result.html).toContain("認證報告上的事故等級 A/B/C 怎麼看？要不要買？");
    expect(result.html).toContain("看高雄在售認證車");
    expect(result.html).toContain("每日 09:30–20:00");
    expect(result.html).toContain("@825oftez");
    expect(result.html).toContain("汽車鑑定費用");
    expect(result.html).toContain("第三方鑑定費用");
    expect(result.html).toContain("goo認證費用");
    expect(result.html).toContain("本文沒有寫 Goo 鑑定的固定價錢");
    expect(result.html).toContain("看完費用，下一步");
    expect(result.html).toContain('href="/car-valuation"');
    expect(result.html).toContain('href="/loan-calculator"');
    expect(result.html).toContain('href="/blog/accident-car-check-guide"');
    expect(result.html).toContain('href="/blog/third-party-inspection-guide"');
    expect(result.html).toContain("我想看這台的認證報告");
    expect(result.html).toContain("page.line.me/825oftez");
    expect(result.html).toContain("msg=");

    const noscript = result.html.match(/<noscript>[\s\S]*?<\/noscript>/)?.[0] ?? "";
    expect(noscript).toContain('href="/car-valuation"');
    expect(noscript).toContain('href="/loan-calculator"');
    expect(noscript).toContain('href="/blog/accident-car-check-guide"');
    expect(noscript).toContain('href="/blog/third-party-inspection-guide"');
    expect(noscript.match(/常見問題/g)?.length ?? 0).toBe(1);
    expect(noscript.match(/中古車第三方認證或鑑定費用大概多少？誰出錢？/g)?.length ?? 0).toBe(1);
    expect(result.html.match(/"@type":"FAQPage"/g)?.length ?? 0).toBe(1);
    expect(result.html).toContain('"@type":"Question","name":"認證報告上的事故等級 A/B/C 怎麼看？要不要買？"');
  });

  it("serves the Kaohsiung used-car landing page with NAP, FAQ, and inventory copy", async () => {
    const result = await injectSeoTags(BASE_HTML, "/kaohsiung-used-cars");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("<title>高雄二手車／中古車行｜崑家汽車（三民區大順二路）</title>");
    expect(result.html).toContain("崑家汽車是高雄市三民區的二手車行");
    expect(result.html).toContain("0936-812-818");
    expect(result.html).toContain("@825oftez");
    expect(result.html).toContain("高雄市三民區大順二路269號");
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain('"@type":"AutoDealer"');
    expect(result.html).toContain("從台南或屏東怎麼到崑家汽車？");
    expect(result.html).toContain("<h1>高雄二手車／中古車行｜崑家汽車（三民區大順二路）</h1>");
    expect(result.html).not.toContain("aggregateRating");
    expect(result.html).not.toContain("abccar.com.tw/dealer/53764");
    expect(result.html).not.toContain("facebook.com/hong0961");
    expect(result.html).not.toContain("8891.com.tw/findBuz-info-1726");
    expect(result.html).not.toContain("carbesold.com/store/807-0956-607-498");
    expect(result.html.match(/<h1[\s>]/g)?.length ?? 0).toBe(1);
  });

  it("uses the updated homepage title and AutoDealer NAP", async () => {
    const result = await injectSeoTags(BASE_HTML, "/");
    expect(result.html).toContain("<title>高雄二手車與中古車｜崑家汽車｜三民區大順二路</title>");
    expect(result.html).toContain('"openingHours":"Mo-Su 09:30-20:00"');
    expect(result.html).toContain('"streetAddress":"高雄市三民區大順二路269號"');
    expect(result.html).toContain("page.line.me/825oftez");
    expect(result.html).toContain("/kaohsiung-used-cars");
    expect(result.html).toContain("<h1 id=\"drive-hero-title\" class=\"font-display\">高雄二手車｜崑家汽車</h1>");
    expect(result.html).toContain("/hero/hero-poster.webp");
    expect(result.html).toContain("/hero/hero-mobile.webp");
    expect(result.html).not.toContain("facebook.com/hong0961");
    expect(result.html).not.toContain("8891.com.tw/findBuz-info-1726");
    expect(result.html).not.toContain("carbesold.com/store/807-0956-607-498");
  });

  it("ranks /loan-calculator with 2027 loan-term title and FAQ", async () => {
    const result = await injectSeoTags(BASE_HTML, "/loan-calculator");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain("<title>2027 二手車貸款試算｜中古車可以貸幾期、利率與月付試算｜崑家汽車</title>");
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain("二手車最多可以貸幾期？");
    expect(result.html).toContain("12～60 期");
    expect(result.html).toContain("可貸期數");
    expect(result.html).toContain("2019 年");
    expect(result.html).toContain("2019年二手車 27萬 可以貸幾期");
    expect(result.html).toContain("本頁常見試算是 12～60 期");
    expect(result.html).toContain('href="/loan-inquiry"');
  });

  it("answers the southern dealer GSC question on the homepage FAQ schema", async () => {
    const result = await injectSeoTags(BASE_HTML, "/");
    expect(result.statusCode).toBe(200);
    expect(result.html).toContain('"@type":"FAQPage"');
    expect(result.html).toContain("南部二手車行推薦");
    expect(result.html).toContain("高雄市三民區大順二路269號");
    expect(result.html).toContain("每日 09:30–20:00");
    expect(result.html).toContain("@825oftez");
    expect(result.html.match(/"@type":"FAQPage"/g)?.length ?? 0).toBe(1);
    const faq = [...result.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1]))
      .find((block) => block["@type"] === "FAQPage");
    expect(faq.mainEntity.some((item: { name: string }) => item.name === "南部二手車行推薦")).toBe(true);
  });

  it("emits parseable FAQPage JSON-LD on the three GSC answer pages", async () => {
    const expected: Record<string, string> = {
      "/": "南部二手車行推薦",
      "/loan-calculator": "2019年二手車 27萬 可以貸幾期",
      "/blog/used-car-inspection-cost": "汽車鑑定費用",
    };
    for (const path of ["/", "/loan-calculator", "/blog/used-car-inspection-cost"]) {
      const result = await injectSeoTags(BASE_HTML, path);
      const blocks = [...result.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      expect(blocks.length, path).toBeGreaterThan(0);
      const parsed = blocks.map((match) => JSON.parse(match[1]));
      const faq = parsed.find((block) => block["@type"] === "FAQPage");
      expect(faq, path).toBeTruthy();
      expect(Array.isArray(faq.mainEntity), path).toBe(true);
      expect(faq.mainEntity.some((item: { name: string }) => item.name === expected[path]), path).toBe(true);
    }
  });
});
