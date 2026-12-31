/**
 * Week 1 SEO / AEO copy for the two ranking-attack pages.
 * Server meta, JSON-LD, crawler HTML, and client titles/FAQ all read from here.
 */

import {
  SHOP_ADDRESS_PLAIN,
  SHOP_LINE_ID,
  SHOP_PHONE,
  yearsInBusiness,
} from "./shopConfig";

export const INSPECTION_COST_SLUG = "used-car-inspection-cost";

/** Prefill text for the inspection-cost article LINE CTA. */
export const INSPECTION_REPORT_LINE_TEXT = "我想看這台的認證報告";

/**
 * LINE prefill URL using the site's existing pattern:
 * `https://page.line.me/<id>?openQrCodeReader=false&msg=<urlencoded>`.
 * The codebase does not use `https://line.me/R/oaMessage/...`.
 */
export function inspectionReportLineUrl(): string {
  const linePage = `https://page.line.me/${SHOP_LINE_ID.replace(/^@/, "")}`;
  return `${linePage}?openQrCodeReader=false&msg=${encodeURIComponent(INSPECTION_REPORT_LINE_TEXT)}`;
}

/** Next-step block placed immediately before the inspection-cost FAQ. */
export function inspectionCostNextStepHtml(): string {
  const lineUrl = inspectionReportLineUrl();
  return `<section class="inspection-next-step inner-card" aria-labelledby="inspection-next-step-title"><h2 id="inspection-next-step-title">看完費用，下一步</h2><p>費用看完後，可以先確認這台車有沒有報告，再決定要不要估價或試算貸款。</p><ul class="inspection-next-step-list"><li><a class="btn-line inspection-next-step-link" href="${lineUrl}" target="_blank" rel="noopener noreferrer">這台有認證報告嗎？</a><span>用 LINE 傳「我想看這台的認證報告」，我們幫你看報告。</span></li><li><a class="btn-detail inspection-next-step-link" href="/car-valuation">免費估車</a><span>想賣車或換車，可以先估價。</span></li><li><a class="btn-detail inspection-next-step-link" href="/loan-calculator">貸款試算</a><span>例如「2019 年的車 27 萬可以貸幾期？」可以先在這裡試算。實際條件以銀行審核為準。</span></li></ul><h3>延伸閱讀</h3><ul class="inspection-next-step-read"><li><a href="/blog/accident-car-check-guide">事故車辨別方法｜如何看出車子有沒有撞過</a></li><li><a href="/blog/third-party-inspection-guide">二手車第三方認證是什麼？買中古車一定要看的完整指南</a></li></ul></section>`;
}

export const INSPECTION_COST_TITLE =
  "2027 中古車第三方認證與鑑定費用表｜Goo、SAVE、SGS 價格一次看｜崑家汽車";

export const INSPECTION_COST_H1 =
  "2027 中古車第三方認證與鑑定費用表｜Goo、SAVE、SGS 價格一次看";

export const INSPECTION_COST_DESCRIPTION =
  "中古車第三方認證與鑑定費用：監理所定檢約 200 元、第三方認證常見 1,500–3,000 元、原廠認證 5,000 元起。比較 Goo、SAVE、YES、SGS 與巨鎧差別、誰出認證費，以及高雄認證中古車怎麼當場看報告。崑家汽車在售車附第三方認證、實車實價。";

/** GSC long questions that already rank on /blog/used-car-inspection-cost. */
export const INSPECTION_COST_GSC_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "汽車鑑定費用",
    a: "汽車鑑定要看做哪一種。本文整理：監理所定檢約 200 元，第三方認證常見 1,500–3,000 元，原廠認證約 5,000 元起。崑家汽車在售車附第三方認證報告，這筆費用不另外向買家收。",
  },
  {
    q: "第三方鑑定費用",
    a: "第三方認證或鑑定，本文整理常見約 1,500–3,000 元。巨鎧約 1,800–2,800 元，SGS 約 2,500–3,500 元。正規車行多由賣家吸收；崑家汽車這筆費用不另外收。",
  },
  {
    q: "goo認證費用",
    a: "本文沒有寫 Goo 鑑定的固定價錢。Goo 是源自日本的鑑定體系，費用依機構與車款而異，以當次報價為準。本文有寫的是第三方認證常見 1,500–3,000 元，以及巨鎧約 1,800–2,800 元、SGS 約 2,500–3,500 元。",
  },
];

export const INSPECTION_COST_FAQS: Array<{ q: string; a: string }> = [
  ...INSPECTION_COST_GSC_FAQS,
  {
    q: "中古車第三方認證或鑑定費用大概多少？誰出錢？",
    a: "依本文已整理的台灣常見區間：監理所定檢約 200 元，第三方認證約 1,500–3,000 元，原廠認證中古車約 5,000 元起。巨鎧／SuperCAR 約 1,800–2,800 元，SGS 約 2,500–3,500 元。正規車行通常由賣家吸收、報告隨車提供；個人交易多由想認證的一方支付，或雙方分攤。崑家汽車認證費用不另外向買家收取。",
  },
  {
    q: "Goo 認證、SAVE、YES、SGS（巨鎧）差別在哪？",
    a: "Goo 是源自日本的鑑定體系，報告常以外觀與內裝評分呈現車況。SAVE、YES 多屬聯盟或認證標章，重點在非泡水、非重大事故、非變造等門檻。SGS 與巨鎧（SuperCAR）屬獨立第三方檢測，由買賣雙方以外的機構出具書面報告。實際檢測深度與費用依機構、車款與當次報價而定，看車時應核對車身號碼與報告內容。",
  },
  {
    q: "第三方驗車需要多久？可以當場看報告嗎？",
    a: "時間依車況與檢測項目而定，台灣常見第三方認證多在數十分鐘到約一小時內完成。正規流程會提供書面或電子報告，看車時可當場核對報告上的車身號碼、里程與事故／泡水註記是否與實車相符。崑家汽車看車時可直接索取認證報告檢視。",
  },
  {
    q: "高雄買二手車去哪裡找第三方認證？",
    a: "可向獨立第三方認證或鑑定機構預約，也可直接到有提供書面認證報告的車行看車。高雄可至崑家汽車門市：高雄市三民區大順二路269號，每日 09:30–20:00，電話 0936-812-818，LINE @825oftez。建議先看報告再決定是否購買。",
  },
  {
    q: "崑家汽車的在售車有附第三方認證嗎？",
    a: "有。崑家汽車在售車皆附第三方認證報告，採實車實價，認證費用不另外收取。門市地址：高雄市三民區大順二路269號。電話 0936-812-818。營業時間每日 09:30–20:00。LINE @825oftez。歡迎先看高雄在售認證車，或用 LINE 免費問車。",
  },
  {
    q: "認證報告上的事故等級 A/B/C 怎麼看？要不要買？",
    a: "各家報告的寫法不完全一樣，請以該份報告上的說明為準。本文整理的常見讀法是：A 級多指沒有事故、B 級多指小修、C 級多指重大事故，建議避開。SAVE、YES 這類標章重點多在非泡水、非重大事故、非變造，不一定寫 A/B/C。Goo 鑑定則常以外觀與內裝評分呈現車況。小修能不能買，要看修的是外觀還是車體結構。看不懂可以 LINE 問我們。",
  },
];

export const LOAN_CALCULATOR_TITLE =
  "2027 二手車貸款試算｜中古車可以貸幾期、利率與月付試算｜崑家汽車";

export const LOAN_CALCULATOR_H1 = "二手車貸款試算｜中古車可以貸幾期";

export const LOAN_CALCULATOR_DESCRIPTION =
  "二手車可以貸幾期？常見 12–60 期，依車齡、車價與個人信用條件調整。本頁可立即試算貸款成數與月付金額，並提供高雄免費貸款評估。實際條件以銀行審核為準。";

export const LOAN_GSC_QUESTION = "2019年二手車 27萬 可以貸幾期";

export const LOAN_GSC_ANSWER =
  "2019 年、車價大約 27 萬的二手車，通常還可以申貸，但可貸期數往往比新近車款短。本頁常見試算是 12～60 期，實際能貸幾期要一起看車齡、車價和信用，以銀行審核為準。你可以先在下面的貸款金額、分期期數和年利率試算月付，或到貸款諮詢頁、加 LINE @825oftez 請我們幫你看。";

export const LOAN_CALCULATOR_FAQS: Array<{ q: string; a: string }> = [
  {
    q: LOAN_GSC_QUESTION,
    a: LOAN_GSC_ANSWER,
  },
  {
    q: "二手車最多可以貸幾期？",
    a: "一般常見 12～60 期，視車齡、車價與個人信用條件而定。本頁試算也可選 72、84 期作為參考，但實際最高可貸期數以銀行審核為準。崑家汽車提供高雄免費貸款評估，電話 0936-812-818 或 LINE @825oftez。",
  },
  {
    q: "5～8 年中古車（例如 2019 年車款、20～40 萬預算）通常可以貸幾期？",
    a: "5～8 年中古車仍常可申貸，但可貸期數通常比新近車款短，需同時看車齡、車價與信用條件。例如 2019 年、預算約 20～40 萬（含約 27 萬）的車，能貸幾期要以銀行審核為準，不能單看年份或車價保證期數。可先用本頁試算月付，或請崑家汽車協助免費評估。",
  },
  {
    q: "頭期款最少要準備多少、月付怎麼估算？",
    a: "二手車貸款成數一般為車價的 50%–80%，頭期款大約是車價扣除可貸金額，常見需準備約兩成到五成，實際依車齡與信用而定。月付可在本頁輸入貸款金額、期數與利率立即估算。實際利率、成數與核准結果以銀行審核為準。",
  },
  {
    q: "二手車貸款成數是多少？",
    a: "一般為車價的50%-80%，依車齡和信用評分而定。詳細方案請洽門市 0936-812-818 或 LINE 官方帳號。",
  },
  {
    q: "二手車貸款最快多久核准？",
    a: "崑家汽車合作銀行最快一天核准，一般1-3個工作天。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。",
  },
  {
    q: "二手車貸款需要什麼文件？",
    a: "身分證影本、近3個月薪資轉帳存摺、在職證明即可。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。",
  },
  {
    q: "還款方式有哪些？",
    a: "主要為本息攤還（每月固定金額），部分方案可選本金攤還（前期高、後期低）。詳細資訊請洽門市 0936-812-818 或 LINE 官方帳號。",
  },
];

export function faqHtml(faqs: Array<{ q: string; a: string }>): string {
  return faqs
    .map((item) => `<h3>Q：${item.q}</h3><p>A：${item.a}</p>`)
    .join("");
}

/** Compact top-of-article answers for the inspection-cost GSC questions. */
export function inspectionCostGscAnswerHtml(): string {
  const items = INSPECTION_COST_GSC_FAQS.map(
    (item) =>
      `<h3>${item.q}</h3><p>${item.a}</p>`,
  ).join("");
  return `<section class="gsc-answer inner-card" id="gsc-inspection-answers" data-speakable aria-labelledby="gsc-inspection-answers-title"><h2 id="gsc-inspection-answers-title">這頁常被問的費用</h2>${items}</section>`;
}

export const SOUTHERN_DEALER_QUESTION = "南部二手車行推薦";

export function southernDealerAnswer(): string {
  const years = yearsInBusiness();
  return `南部要找二手車行，可以先認識崑家汽車。我們是高雄三民區的二手車行，1986 年創立，在地經營超過${years}年，店址在${SHOP_ADDRESS_PLAIN}，每日 09:30–20:00，電話 ${SHOP_PHONE}，LINE ${SHOP_LINE_ID}。來看車可以核對第三方認證報告、里程，以及實車實價。`;
}

export function southernDealerFaq(): { q: string; a: string } {
  return { q: SOUTHERN_DEALER_QUESTION, a: southernDealerAnswer() };
}

export function loanGscAnswerHtml(): string {
  return `<section class="gsc-answer inner-card" id="gsc-loan-2019" data-speakable aria-labelledby="gsc-loan-2019-title"><h2 id="gsc-loan-2019-title">${LOAN_GSC_QUESTION}</h2><p>2019 年、車價大約 27 萬的二手車，通常還可以申貸，但可貸期數往往比新近車款短。本頁常見試算是 12～60 期，實際能貸幾期要一起看車齡、車價和信用，以銀行審核為準。</p><p>你可以先在下面的<a href="#loan-amount">貸款金額</a>、<a href="#loan-months">分期期數</a>和<a href="#loan-rate">年利率</a>試算月付，或到<a href="/loan-inquiry">貸款諮詢</a>、加 <a href="https://page.line.me/825oftez" target="_blank" rel="noopener noreferrer">LINE @825oftez</a> 請我們幫你看。</p></section>`;
}
