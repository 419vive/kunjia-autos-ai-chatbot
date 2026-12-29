/**
 * Taiwan hot used-car model guides — single source of truth for /models,
 * /models/:slug, sitemap, and crawler HTML. Add a model by appending one entry.
 */
import { annualTaxesFor } from "./taiwanCarTax";

export interface CarModelFaq {
  q: string;
  a: string;
}

export interface CarModelGuide {
  slug: string;
  brand: string;
  modelName: string;
  displayTitle: string;
  popularYears: string;
  priceRangeNote: string;
  displacementCc: number;
  fuel: "gasoline" | "hybrid" | "diesel";
  annualLicenseTax: number;
  annualFuelFee: number;
  bodyType: string;
  whoItFits: string;
  strengths: string[];
  commonIssuesAndCheckpoints: string[];
  faqs: CarModelFaq[];
  matchTokens: string[];
}

function taxes(cc: number, fuel: "gasoline" | "hybrid" | "diesel") {
  const result = annualTaxesFor(cc, fuel);
  return { annualLicenseTax: result.licenseTax, annualFuelFee: result.fuelFee };
}

export const CAR_MODELS: CarModelGuide[] = [
  {
    slug: "toyota-altis",
    brand: "Toyota",
    modelName: "Corolla Altis",
    displayTitle: "Toyota Corolla Altis 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 28–58 萬（依年式、里程、油電／汽油與車況而異，非成交保證）",
    displacementCc: 1798,
    fuel: "gasoline",
    ...taxes(1798, "gasoline"),
    bodyType: "四門轎車",
    whoItFits: "通勤族、首購族、需要妥善率與後續好賣的家庭第二台車。",
    strengths: [
      "妥善率與零件供應穩定，全台保養據點多。",
      "油耗表現適合長途通勤，市區代步負擔相對可控。",
      "中古流通量大，後續轉手相對容易。",
      "汽油與油電版本都常見，可依稅金與油資選擇。",
    ],
    commonIssuesAndCheckpoints: [
      "檢查引擎腳與變速箱是否有頓挫、異音，尤其高里程 CVT。",
      "查看底盤防鏽與後座底板，南部潮濕環境較易出現鏽蝕。",
      "核對保養紀錄與正時／油電電池健康度（油電版）。",
      "確認事故痕跡：A柱、後廂底板、水箱架是否重新烤漆。",
      "路試時聽懸吊異音，並檢查冷氣與電裝是否正常。",
    ],
    faqs: [
      { q: "Toyota Altis 中古車大概多少錢？", a: "2018–2024 年式在台灣市場參考行情區間大約 28–58 萬，實際依里程、車況、是否油電與配備而異，不能當成保證成交價。" },
      { q: "Altis 一年牌照稅加燃料費多少？", a: "常見 1.8 升汽油／油電屬 1201–1800cc，自用小客車牌照稅 7,120 元、燃料費 4,800 元，一年合計 11,920 元。" },
      { q: "買中古 Altis 最該看什麼？", a: "優先核對里程與保養紀錄、CVT 換檔品質、事故與泡水痕跡，以及油電電池健康度。建議搭配第三方認證報告。" },
      { q: "Altis 適合新手嗎？", a: "適合。車身尺碼好掌握、維修體系完整，是許多首購族的入門選擇。仍應現場看車並確認過戶與保險。" },
      { q: "崑家汽車有 Altis 可以看嗎？", a: "庫存會流動。可先看本頁在售清單，或 LINE @825oftez、電話 0936-812-818 詢問最新車況。每日 09:30–20:00。" },
    ],
    matchTokens: ["altis", "corolla altis"],
  },
  {
    slug: "toyota-rav4",
    brand: "Toyota",
    modelName: "RAV4",
    displayTitle: "Toyota RAV4 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 38–90 萬（依年式、2.0／2.5、油電與車況而異，非成交保證）",
    displacementCc: 1987,
    fuel: "gasoline",
    ...taxes(1987, "gasoline"),
    bodyType: "休旅車 SUV",
    whoItFits: "需要後廂空間、偶爾載家人出遊，又希望妥善率高的買家。",
    strengths: [
      "休旅空間與視野較轎車實用，家庭用途彈性高。",
      "Toyota 妥善率與保值相對穩定。",
      "2.0 汽油與 2.5 油電都有流通，可依預算選擇。",
      "安全配備在近年式逐步升級，適合長途。",
    ],
    commonIssuesAndCheckpoints: [
      "確認是否為事故或鈑金重修，尤其車頭與後廂底板。",
      "檢查四輪傳動版本的傳動軸與差速器有無異音、漏油。",
      "油電版需評估電池健康與冷卻系統。",
      "查看天窗排水與行李廂滲水痕跡。",
      "路試注意變速箱換檔與煞車抖動。",
    ],
    faqs: [
      { q: "RAV4 中古車行情大概多少？", a: "2018–2024 年式台灣市場參考行情區間大約 38–90 萬。新年式、油電與低里程通常落在區間上緣，實際以車況為準。" },
      { q: "RAV4 稅金怎麼算？", a: "本頁以常見 2.0 升 1987cc 汽油估算，屬 1801–2400cc：牌照稅 11,230 元＋燃料費 6,180 元，一年合計 17,410 元。2.5 升請改對 2401–3000cc 級距。" },
      { q: "RAV4 油電比較省嗎？", a: "市區油耗通常優於同級汽油，但購入價與電池健康度要一起評估。稅金仍依引擎排氣量，不因油電而免稅。" },
      { q: "買中古 RAV4 要注意什麼？", a: "查事故、泡水、里程與保養，並確認 4WD 系統與油電電池。建議索取第三方認證報告後再決定。" },
    ],
    matchTokens: ["rav4", "rav 4"],
  },
  {
    slug: "toyota-corolla-cross",
    brand: "Toyota",
    modelName: "Corolla Cross",
    displayTitle: "Toyota Corolla Cross 中古車選購攻略",
    popularYears: "2020–2024年",
    priceRangeNote: "台灣市場參考行情區間約 42–62 萬（依年式、汽油／油電與車況而異，非成交保證）",
    displacementCc: 1798,
    fuel: "gasoline",
    ...taxes(1798, "gasoline"),
    bodyType: "跨界休旅 CUV",
    whoItFits: "想要休旅坐姿、又不想負擔大型 SUV 稅金與油資的小家庭。",
    strengths: [
      "坐姿與後廂比 Altis 更適合家庭日常。",
      "1.8 升稅金級距與轎車相同，持有成本相對好掌握。",
      "近年式流通增加，選擇汽油或油電都方便。",
      "妥善率口碑延續 Corolla 系列。",
    ],
    commonIssuesAndCheckpoints: [
      "檢查車門與後廂密合，確認有無漏水或異音。",
      "油電版評估電池與冷卻；汽油版留意 CVT 換檔。",
      "核對原廠保養與召回是否完成。",
      "查看輪拱與底盤是否有撞擊痕跡。",
      "確認輪胎磨耗是否平均，排除定位不良。",
    ],
    faqs: [
      { q: "Corolla Cross 中古行情多少？", a: "2020–2024 年式台灣市場參考行情區間大約 42–62 萬。油電、低里程與高階配備通常較高，僅供參考。" },
      { q: "Corolla Cross 一年稅金多少？", a: "1.8 升汽油／油電屬 1201–1800cc，牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。" },
      { q: "Cross 跟 Altis 怎麼選？", a: "需要後廂與較高坐姿選 Cross；重視停車便利與油資可看 Altis。兩者稅金級距相同，差別主要在車價與用途。" },
      { q: "買中古 Cross 要看哪些通病？", a: "重點是事故修復、CVT／油電系統、漏水與輪胎磨耗。建議現場路試並核對保養紀錄。" },
    ],
    matchTokens: ["corolla cross"],
  },
  {
    slug: "toyota-yaris-cross",
    brand: "Toyota",
    modelName: "Yaris Cross",
    displayTitle: "Toyota Yaris Cross 中古車選購攻略",
    popularYears: "2023–2025年",
    priceRangeNote: "台灣市場參考行情區間約 48–68 萬（依年式、里程與配備而異，非成交保證）",
    displacementCc: 1490,
    fuel: "gasoline",
    ...taxes(1490, "gasoline"),
    bodyType: "小型跨界休旅",
    whoItFits: "都會通勤、停車空間有限，又想要休旅坐姿的買家。",
    strengths: [
      "車身尺碼適合都會巷弄與機械車位。",
      "1.5 升稅金與多數國產小車同級。",
      "新年式中古選擇增加，里程通常不高。",
      "油耗表現適合短程代步。",
    ],
    commonIssuesAndCheckpoints: [
      "確認是否為租賃或高使用強度來源車。",
      "檢查保險桿與輪拱是否有停車擦撞。",
      "路試聽懸吊與轉向異音。",
      "核對原廠保養與輪胎年份。",
      "查看內裝磨損是否與里程相符。",
    ],
    faqs: [
      { q: "Yaris Cross 中古行情多少？", a: "2023–2025 年式台灣市場參考行情區間大約 48–68 萬，實際依里程與配備而異。" },
      { q: "Yaris Cross 稅金多少？", a: "1.5 升屬 1201–1800cc，自用汽油牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。" },
      { q: "Yaris Cross 適合當第一台車嗎？", a: "適合都會通勤。車身較小、稅金好掌握，但仍應確認車況、保險與停車環境。" },
      { q: "看 Yaris Cross 要注意什麼？", a: "檢查擦撞修復、里程真實性與保養紀錄。崑家可協助現場看車，電話 0936-812-818。" },
    ],
    matchTokens: ["yaris cross"],
  },
  {
    slug: "honda-cr-v",
    brand: "Honda",
    modelName: "CR-V",
    displayTitle: "Honda CR-V 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 45–87 萬（依年式、1.5T 與車況而異，非成交保證）",
    displacementCc: 1498,
    fuel: "gasoline",
    ...taxes(1498, "gasoline"),
    bodyType: "休旅車 SUV",
    whoItFits: "重視空間、渦輪動力與家庭出遊的買家。",
    strengths: [
      "後廂與後座空間在同級休旅中表現實用。",
      "1.5 渦輪稅金仍落在 1800cc 級距。",
      "中古流通量大，比較容易找到目標年式。",
      "近年式主動安全配備逐步完整。",
    ],
    commonIssuesAndCheckpoints: [
      "1.5 渦輪需確認機油規格、油泥與是否曾過熱。",
      "檢查冷氣壓縮機、水泵與冷卻系統。",
      "查看後廂與天窗是否滲水。",
      "路試渦輪遲滯、變速箱換檔與四驅異音。",
      "核對事故、泡水與里程，避免只看外觀。",
    ],
    faqs: [
      { q: "Honda CR-V 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 45–87 萬。新年式與低里程通常較高，僅供參考。" },
      { q: "CR-V 1.5 稅金怎麼算？", a: "1498cc 屬 1201–1800cc，牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。" },
      { q: "CR-V 1.5 渦輪耐用嗎？", a: "保養得宜可以長期使用，但中古車務必確認機油更換週期、冷卻系統與是否曾過熱。現場檢查比聽口碑更重要。" },
      { q: "買中古 CR-V 最該注意什麼？", a: "渦輪與冷卻、滲水、事故修復、里程與保養紀錄。建議搭配第三方認證。" },
    ],
    matchTokens: ["cr-v", "crv", "cr v"],
  },
  {
    slug: "honda-fit",
    brand: "Honda",
    modelName: "Fit",
    displayTitle: "Honda Fit 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 22–53 萬（依年式、里程與車況而異，非成交保證）",
    displacementCc: 1498,
    fuel: "gasoline",
    ...taxes(1498, "gasoline"),
    bodyType: "掀背車",
    whoItFits: "都會通勤、需要靈活空間但不想開大車的買家。",
    strengths: [
      "後座與行李空間運用彈性高，市區好停。",
      "1.5 升稅金級距親民。",
      "妥善率口碑穩定，保養據點多。",
      "中古價位帶選擇多，適合首購。",
    ],
    commonIssuesAndCheckpoints: [
      "檢查 CVT 起步與換檔是否頓挫。",
      "查看後廂底板與備胎槽有無泡水痕跡。",
      "確認冷氣、電動窗與中控螢幕功能。",
      "核對里程與內裝磨損是否一致。",
      "路試聽引擎與懸吊異音。",
    ],
    faqs: [
      { q: "Honda Fit 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 22–53 萬，依年式與車況浮動。" },
      { q: "Fit 一年稅金多少？", a: "1.5 升屬 1201–1800cc，牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。" },
      { q: "Fit 適合新手嗎？", a: "適合。車身小、視野好、稅金好掌握。仍建議檢查 CVT、泡水與事故痕跡。" },
      { q: "買中古 Fit 要看什麼？", a: "CVT、泡水、里程與冷氣電裝。可到崑家汽車現場看車，LINE @825oftez。" },
    ],
    matchTokens: ["fit"],
  },
  {
    slug: "honda-hr-v",
    brand: "Honda",
    modelName: "HR-V",
    displayTitle: "Honda HR-V 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 28–62 萬（依年式、世代與車況而異，非成交保證）",
    displacementCc: 1498,
    fuel: "gasoline",
    ...taxes(1498, "gasoline"),
    bodyType: "小型跨界休旅",
    whoItFits: "想要比 Fit 更高坐姿、又不必負擔大型 SUV 的買家。",
    strengths: [
      "坐姿與空間介於掀背與中型休旅之間。",
      "近年式 1.5 升稅金仍在 1800cc 級距。",
      "都會停車相對大型 SUV 輕鬆。",
      "Honda 保養體系完整。",
    ],
    commonIssuesAndCheckpoints: [
      "確認世代差異：舊款與新款動力、稅金與零件不同。",
      "檢查 CVT 與渦輪車款的保養紀錄。",
      "查看後廂與車門防水。",
      "核對事故修復與輪圈損傷。",
      "路試注意異音與煞車表現。",
    ],
    faqs: [
      { q: "HR-V 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 28–62 萬，實際依世代與車況而異。" },
      { q: "HR-V 稅金多少？", a: "本頁以常見 1.5 升 1498cc 估算，屬 1201–1800cc，一年牌照稅＋燃料費合計 11,920 元。請以行照排氣量為準。" },
      { q: "HR-V 跟 CR-V 怎麼選？", a: "空間與長途舒適偏 CR-V；都會尺碼與預算偏 HR-V。兩者都應先確認車況再比價。" },
      { q: "看中古 HR-V 要注意什麼？", a: "先確認年式世代，再查事故、CVT／渦輪保養與滲水。" },
    ],
    matchTokens: ["hr-v", "hrv", "hr v"],
  },
  {
    slug: "mazda-cx-5",
    brand: "Mazda",
    modelName: "CX-5",
    displayTitle: "Mazda CX-5 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 35–78 萬（依年式、2.0／2.5 與車況而異，非成交保證）",
    displacementCc: 1998,
    fuel: "gasoline",
    ...taxes(1998, "gasoline"),
    bodyType: "休旅車 SUV",
    whoItFits: "重視操控與內裝質感，又能接受較高稅金級距的買家。",
    strengths: [
      "操控與座艙質感在同級休旅中辨識度高。",
      "2.0 升自然進氣保養邏輯單純。",
      "中古流通量足夠，年式選擇多。",
      "外型保值，適合重視駕駛感受的家庭。",
    ],
    commonIssuesAndCheckpoints: [
      "檢查柴油或汽油版本：台灣中古以汽油為主，務必核對行照。",
      "查看後廂與天窗滲水、車門防水膠條。",
      "路試變速箱換檔與轉向手感。",
      "確認鈑金色差與事故修復。",
      "檢查輪胎與煞車耗材剩餘量。",
    ],
    faqs: [
      { q: "CX-5 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 35–78 萬，依年式與車況而異。" },
      { q: "CX-5 2.0 稅金多少？", a: "1998cc 屬 1801–2400cc，牌照稅 11,230 元＋燃料費 6,180 元，合計 17,410 元。2.5 升則進入 2401–3000cc。" },
      { q: "CX-5 養車貴嗎？", a: "稅金高於 1800cc 級距，油資與耗材也通常高於小型車。買前把一年稅金 17,410 元納入預算。" },
      { q: "看中古 CX-5 要注意什麼？", a: "滲水、事故、變速箱與耗材。建議現場路試並索取認證報告。" },
    ],
    matchTokens: ["cx-5", "cx5", "cx 5"],
  },
  {
    slug: "mazda-cx-30",
    brand: "Mazda",
    modelName: "CX-30",
    displayTitle: "Mazda CX-30 中古車選購攻略",
    popularYears: "2020–2024年",
    priceRangeNote: "台灣市場參考行情區間約 42–72 萬（依年式、里程與車況而異，非成交保證）",
    displacementCc: 1998,
    fuel: "gasoline",
    ...taxes(1998, "gasoline"),
    bodyType: "跨界休旅 CUV",
    whoItFits: "喜歡 Mazda 座艙質感、車身不要太大的買家。",
    strengths: [
      "尺碼比 CX-5 更適合都會，內裝質感仍在。",
      "2.0 升動力日常夠用。",
      "新年式中古選擇增加。",
      "操控取向明確，適合重視駕駛感的人。",
    ],
    commonIssuesAndCheckpoints: [
      "後座與後廂空間較小，看車時實際坐進去確認。",
      "檢查車門與後廂滲水。",
      "核對事故、輪圈與保險桿修復。",
      "路試變速箱與懸吊。",
      "確認原廠保養與輪胎狀況。",
    ],
    faqs: [
      { q: "CX-30 中古行情多少？", a: "2020–2024 年式台灣市場參考行情區間大約 42–72 萬，僅供參考。" },
      { q: "CX-30 稅金多少？", a: "2.0 升 1998cc 屬 1801–2400cc，一年牌照稅＋燃料費合計 17,410 元。" },
      { q: "CX-30 空間夠家庭用嗎？", a: "兩人通勤或小家庭短程足夠；若常載三人以上或大型行李，建議同時比較 CX-5。" },
      { q: "買中古 CX-30 要看什麼？", a: "空間是否符合需求、滲水、事故與變速箱。崑家可安排現場看車。" },
    ],
    matchTokens: ["cx-30", "cx30", "cx 30"],
  },
  {
    slug: "hyundai-tucson",
    brand: "Hyundai",
    modelName: "Tucson",
    displayTitle: "Hyundai Tucson 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 38–75 萬（依年式、動力與車況而異，非成交保證）",
    displacementCc: 1598,
    fuel: "gasoline",
    ...taxes(1598, "gasoline"),
    bodyType: "休旅車 SUV",
    whoItFits: "想要配備與空間，並比較韓系中古價位的家庭買家。",
    strengths: [
      "同級配備通常較完整，空間實用。",
      "近年式外型與安全配備升級明顯。",
      "中古價位帶常比部分日系休旅更容易入手。",
      "1.6 渦輪稅金仍可落在 1800cc 級距。",
    ],
    commonIssuesAndCheckpoints: [
      "確認動力版本：1.6T、2.0 或柴油，稅金與保養不同。",
      "檢查雙離合或自排換檔品質。",
      "查看電子系統、環景與電動尾門是否正常。",
      "核對事故與鈑金。",
      "確認原廠保固是否仍在或已過期。",
    ],
    faqs: [
      { q: "Tucson 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 38–75 萬，依動力與車況而異。" },
      { q: "Tucson 1.6 稅金多少？", a: "1598cc 屬 1201–1800cc，汽油牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。若為柴油請改用柴油燃料費。" },
      { q: "韓系中古休旅好養嗎？", a: "零件與據點已比早年普及，但仍應確認保養紀錄、變速箱與電子配備。價格優勢要搭配車況一起看。" },
      { q: "看 Tucson 要注意什麼？", a: "先核對行照動力，再查變速箱、電子配備與事故。歡迎到店看車。" },
    ],
    matchTokens: ["tucson"],
  },
  {
    slug: "hyundai-venue",
    brand: "Hyundai",
    modelName: "Venue",
    displayTitle: "Hyundai Venue 中古車選購攻略",
    popularYears: "2020–2024年",
    priceRangeNote: "台灣市場參考行情區間約 32–58 萬（依年式、里程與車況而異，非成交保證）",
    displacementCc: 1591,
    fuel: "gasoline",
    ...taxes(1591, "gasoline"),
    bodyType: "小型跨界休旅",
    whoItFits: "預算有限、需要休旅坐姿的都會買家。",
    strengths: [
      "入門價位帶相對親民。",
      "車身小、停車方便。",
      "1.6 升稅金落在 1800cc 級距。",
      "適合通勤與短程家庭使用。",
    ],
    commonIssuesAndCheckpoints: [
      "檢查內裝塑料與座椅磨損是否符合里程。",
      "路試變速箱與隔音。",
      "確認電子配備與倒車影像。",
      "查看保險桿與輪拱擦撞。",
      "核對保養與輪胎。",
    ],
    faqs: [
      { q: "Venue 中古行情多少？", a: "2020–2024 年式台灣市場參考行情區間大約 32–58 萬，僅供參考。" },
      { q: "Venue 稅金多少？", a: "1.6 升約 1591cc，屬 1201–1800cc，一年牌照稅＋燃料費合計 11,920 元。" },
      { q: "Venue 適合當第一台車嗎？", a: "適合預算有限的都會通勤。建議比較空間、隔音與車況後再決定。" },
      { q: "看 Venue 要注意什麼？", a: "擦撞修復、變速箱、里程與內裝。可 LINE 詢問崑家目前庫存。" },
    ],
    matchTokens: ["venue"],
  },
  {
    slug: "bmw-x1",
    brand: "BMW",
    modelName: "X1",
    displayTitle: "BMW X1 中古車選購攻略",
    popularYears: "2018–2024年",
    priceRangeNote: "台灣市場參考行情區間約 55–120 萬（依年式、世代、動力與車況而異，非成交保證）",
    displacementCc: 1998,
    fuel: "gasoline",
    ...taxes(1998, "gasoline"),
    bodyType: "豪華小型休旅",
    whoItFits: "想入門豪華品牌休旅，並能負擔較高保養與稅金的買家。",
    strengths: [
      "品牌與座艙質感明確，適合重視駕駛感受。",
      "尺碼比大型豪華休旅更容易在都會使用。",
      "中古價差大，仔細挑車況有機會找到合適年式。",
      "近年式安全與科技配備完整。",
    ],
    commonIssuesAndCheckpoints: [
      "確認世代：F48 與 U11 零件、稅金與保養成本不同。",
      "檢查漏油、冷卻系統與引擎腳。",
      "電子系統、iDrive 與感應器是否正常。",
      "核對原廠或專修廠保養，避免只看里程。",
      "確認事故、氣囊與底盤是否修復完整。",
    ],
    faqs: [
      { q: "BMW X1 中古行情多少？", a: "2018–2024 年式台灣市場參考行情區間大約 55–120 萬。世代、動力與車況影響很大，不能當成保證價。" },
      { q: "X1 稅金怎麼算？", a: "本頁以常見 2.0 升 1998cc 估算，屬 1801–2400cc，一年合計 17,410 元。1.5 升版本請改對 1201–1800cc。" },
      { q: "中古 X1 保養會很貴嗎？", a: "通常高於同級日系。買前應把輪胎、煞車、漏油與電子系統的預備金算進去。" },
      { q: "看中古 X1 最重要的是什麼？", a: "完整保養紀錄、漏油與冷卻、電子系統、事故修復。建議第三方認證後再入手。" },
      { q: "崑家汽車可以協助看 X1 嗎？", a: "可以。請先 LINE @825oftez 或致電 0936-812-818 確認庫存，每日 09:30–20:00，地址高雄市三民區大順二路269號。" },
    ],
    matchTokens: ["x1"],
  },
  {
    slug: "suzuki-jimny",
    brand: "Suzuki",
    modelName: "Jimny",
    displayTitle: "Suzuki Jimny 吉米二手行情｜三門/五門差異、通病、稅金與選購重點",
    popularYears: "2018–2025年",
    priceRangeNote: "中古 Jimny 行情依年式、三門／五門、里程與車況差異極大，建議參考 8891 或崑家汽車現場估價，以實際車況與當時行情為準。",
    displacementCc: 1462,
    fuel: "gasoline",
    ...taxes(1462, "gasoline"),
    bodyType: "越野小休旅",
    whoItFits: "喜歡越野風格、追求個性小車的買家；市區停車方便，假日輕越野或露營適合。",
    strengths: [
      "方正復古外型辨識度高，圈粉度極強。",
      "梯形大樑底盤加四輪傳動，原廠即具備輕度越野能力。",
      "1.5 升稅金仍落在 1800cc 級距，持有成本相對可控。",
      "車身小、迴轉半徑小，市區巷弄停車容易。",
      "改裝配件豐富，社群活躍。",
    ],
    commonIssuesAndCheckpoints: [
      "JB74 世代（2018 起三門／2024 起五門）須確認是否為平行輸入或台灣總代理，零件保固不同。",
      "四輪傳動分動箱、前後差速器有無漏油或異音，低速越野後尤須留意。",
      "隔音較差、懸吊較硬，路試確認能否接受高速巡航噪音與震動。",
      "後座與行李空間有限，三門版尤其需確認是否符合日常需求。",
      "檢查車底鏽蝕與改裝痕跡，越野車容易有涉水或碰撞修復史。",
      "查驗里程與保養紀錄，越野使用強度高者磨耗較快。",
    ],
    faqs: [
      { q: "Suzuki Jimny 中古車大概多少錢？", a: "中古 Jimny 因年式（三門 JB74 或五門）、進口來源、里程與車況差異極大，建議查詢 8891 當時行情或至崑家汽車現場估價，不宜單看數字。" },
      { q: "Jimny 一年牌照稅加燃料費多少？", a: "JB74 世代搭載 1.5 升 1462cc 引擎，屬 1201–1800cc 級距，自用汽油牌照稅 7,120 元＋燃料費 4,800 元，一年合計 11,920 元。" },
      { q: "Jimny 三門跟五門怎麼選？", a: "三門空間小但越野味更濃、流通較久；五門（2024 起）後座與行李空間改善，適合偶爾載家人。依實際需求選擇。" },
      { q: "買中古 Jimny 最該看什麼？", a: "確認進口來源與保固、檢查分動箱與差速器、底盤鏽蝕、改裝痕跡與越野使用程度。建議搭配第三方認證。" },
      { q: "崑家汽車有 Jimny 可以看嗎？", a: "庫存會流動。可先看本頁在售清單，或 LINE @825oftez、電話 0936-812-818 詢問最新車況。每日 09:30–20:00。" },
    ],
    matchTokens: ["jimny", "吉米", "吉姆尼"],
  },
  {
    slug: "hyundai-santa-fe",
    brand: "Hyundai",
    modelName: "Santa Fe",
    displayTitle: "Hyundai Santa Fe 中古車選購攻略｜世代差異、通病與稅金重點",
    popularYears: "2018–2025年",
    priceRangeNote: "中古 Santa Fe 行情依世代（TM、MX5）、動力（2.5T、2.2D、油電）、里程與車況而異，建議參考 8891 或崑家汽車現場估價，以實際車況與當時行情為準。",
    displacementCc: 2497,
    fuel: "gasoline",
    ...taxes(2497, "gasoline"),
    bodyType: "中大型休旅 SUV",
    whoItFits: "需要七人座空間、重視配備與性價比，願意嘗試韓系品牌的家庭買家。",
    strengths: [
      "空間與配備在同級距中性價比高，七人座需求可滿足。",
      "近年式主動安全配備完整，長途駕駛輔助實用。",
      "柴油與汽油渦輪動力選擇多，可依用途與稅金偏好選擇。",
      "中古價位帶常比同級日系或歐系休旅更容易入手。",
      "南陽實業代理版本零件保養體系已相當完善。",
    ],
    commonIssuesAndCheckpoints: [
      "確認世代與動力版本：TM（2019–2023）與 MX5（2024 起）差異大，2.5T、2.2D、油電稅金與保養也不同。",
      "2.5 渦輪與油電需確認機油更換週期、冷卻系統與電池健康度。",
      "柴油版注意 DPF 再生與 EGR 積碳，長期市區短程使用較易出問題。",
      "檢查電子系統、環景與電動尾門是否正常，高科技配備故障維修成本高。",
      "查看底盤、傳動軸與煞車系統，大車煞車耗材磨損快。",
      "核對事故、鈑金與原廠保固是否仍在。",
    ],
    faqs: [
      { q: "Hyundai Santa Fe 中古車大概多少錢？", a: "Santa Fe 因世代、動力與車況差異極大，TM 與 MX5、汽油與柴油、油電價格區間不同。建議查詢 8891 當時行情或至崑家汽車現場估價。" },
      { q: "Santa Fe 2.5 一年稅金多少？", a: "2.5 升 2497cc 屬 2401–3000cc 級距，汽油牌照稅 15,210 元＋燃料費 7,200 元，一年合計 22,410 元。柴油燃料費較低，請改用柴油對照。" },
      { q: "Santa Fe 跟 Tucson 怎麼選？", a: "需要七人座或更大空間選 Santa Fe；五人座夠用且想省稅金選 Tucson。兩者都應先確認車況再比價。" },
      { q: "買中古 Santa Fe 最該注意什麼？", a: "先確認世代與動力版本、檢查渦輪或柴油系統保養、電子配備與事故修復。建議搭配第三方認證報告。" },
      { q: "崑家汽車有 Santa Fe 可以看嗎？", a: "庫存會流動。可先看本頁在售清單，或 LINE @825oftez、電話 0936-812-818 詢問最新車況。每日 09:30–20:00。" },
    ],
    matchTokens: ["santa fe", "santafe", "山土匪"],
  },
];

export const CAR_MODEL_BRANDS = Array.from(new Set(CAR_MODELS.map((m) => m.brand)));

export function getCarModelBySlug(slug: string): CarModelGuide | undefined {
  return CAR_MODELS.find((m) => m.slug === slug);
}

export function modelAnnualTaxTotal(model: CarModelGuide): number {
  return model.annualLicenseTax + model.annualFuelFee;
}

export function modelPriceRangeShort(model: CarModelGuide): string {
  const match = model.priceRangeNote.match(/約\s*[\d–-]+\s*萬/);
  return match ? match[0].replace(/\s+/g, " ") : model.priceRangeNote;
}

export function vehicleMatchesModel(
  vehicle: { brand?: string | null; model?: string | null },
  model: CarModelGuide,
): boolean {
  const brand = String(vehicle.brand || "").trim().toLowerCase();
  if (brand !== model.brand.toLowerCase()) return false;
  const hay = String(vehicle.model || "").trim().toLowerCase();
  if (!hay) return false;
  return model.matchTokens.some((token) => hay.includes(token.toLowerCase()));
}

export const MODELS_HUB_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "這些中古車行情可以當成成交價嗎？",
    a: "不行。頁面上的金額都是台灣市場參考行情區間，實際成交依年式、里程、車況、配備與是否有事故而異。請以現場看車與第三方認證為準。",
  },
  {
    q: "為什麼每台車都列出一年稅金？",
    a: "自用小客車每年要繳牌照稅與燃料費，金額依行照排氣量與燃料種類而定。先看稅金，比較能掌握真實持有成本。",
  },
  {
    q: "找不到我想看的車型怎麼辦？",
    a: "本階段先上線 14 款台灣熱門車。其他品牌可回首頁看在售車輛，或 LINE @825oftez、電話 0936-812-818 詢問。",
  },
  {
    q: "看完攻略可以直接來店裡看車嗎？",
    a: "可以。崑家汽車位於高雄市三民區大順二路269號，每日 09:30–20:00。外縣市可先預約，台中以南提供接駁。",
  },
];
