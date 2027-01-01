/**
 * SHOP CONFIG — single source of truth for 崑家汽車 business facts.
 *
 * Every hardcoded shop address, phone, dealership-type claim across the
 * codebase MUST import from this file. Previously these were duplicated
 * across server/ruleBasedReply.ts, server/dynamicPromptBuilder.ts,
 * server/lineWebhook.ts, and server/seo.ts — which caused divergence
 * (one file had a wrong Kaohsiung district), which is the class of bug
 * this file exists to prevent.
 *
 * Bug reference (2026-04-23): AI quoted wrong address "台北內湖" and wrong
 * price "98.9萬" (newCarPrice leakage) in live conversation. See
 * docs/PROJECT_JOURNAL.md for full incident details.
 *
 * WHEN YOU CHANGE ANY VALUE HERE: run `npm test -- factLock` and make
 * sure Jerry confirms the change matches reality.
 */

/**
 * Canonical NAP for the public site, JSON-LD, llms.txt, and the
 * /kaohsiung-used-cars landing page.
 *
 * Keep every published name / address / phone / hours / LINE value here.
 * Other platforms currently list different phones and hours; the owner
 * has not confirmed which set is correct. Until that confirmation, this
 * object keeps the values the site already uses: 0936-812-818 and
 * 09:30–20:00.
 */
export const SHOP_NAP = {
  name: "崑家汽車",
  addressPlain: "高雄市三民區大順二路269號",
  address: "高雄市三民區大順二路269號（肯德基斜對面）",
  city: "高雄",
  district: "三民區",
  phone: "0936-812-818",
  phoneDigits: "0936812818",
  hours: "週一至週日 9:30-20:00",
  hoursPublic: "每日 09:30–20:00",
  hoursSchema: "Mo-Su 09:30-20:00",
  opens: "09:30",
  closes: "20:00",
  lineId: "@825oftez",
  lineUrl: "https://page.line.me/825oftez",
  mapUrl: "https://maps.google.com/?q=高雄市三民區大順二路269號",
} as const;

/** Shop display name (never shorten or abbreviate in customer-facing text) */
export const SHOP_NAME = SHOP_NAP.name;

/**
 * Founding year — single source of truth for shop age calculations.
 * All "在地 XX 年" claims MUST derive from this constant.
 * Jerry confirmed 2026-10-22: founded in 1986.
 */
export const FOUNDING_YEAR = 1986;

/** Calculate years in business dynamically */
export const yearsInBusiness = (): number => new Date().getFullYear() - FOUNDING_YEAR;

/** Shop city (used for location-sanity checks) */
export const SHOP_CITY = SHOP_NAP.city;

/** Shop district */
export const SHOP_DISTRICT = SHOP_NAP.district;

/** Full shop address — MUST match Google Maps + business registration */
export const SHOP_ADDRESS = SHOP_NAP.address;

/** Address without the landmark tail — for schema.org / machine-readable contexts */
export const SHOP_ADDRESS_PLAIN = SHOP_NAP.addressPlain;

/** Google Maps URL */
export const SHOP_MAP_URL = SHOP_NAP.mapUrl;

/** Primary contact number */
export const SHOP_PHONE = SHOP_NAP.phone;

/** Contact person for the phone number */
export const SHOP_CONTACT_PERSON = "賴先生";

/** Operating hours (human-readable, customer-facing in LINE replies) */
export const SHOP_HOURS = SHOP_NAP.hours;

/**
 * Operating hours (schema.org format, for BusinessHours structured data
 * in seo.ts). Must describe the same schedule as SHOP_HOURS, just in the
 * machine-readable syntax Google expects.
 *
 * Format reference: https://schema.org/OpeningHoursSpecification
 *   Mo / Tu / We / Th / Fr / Sa / Su (no commas for ranges)
 */
export const SHOP_HOURS_SCHEMA = SHOP_NAP.hoursSchema;

/** LINE Official Account ID */
export const SHOP_LINE_ID = SHOP_NAP.lineId;

/**
 * Dealership type — used-car only.
 * If the AI ever says "新車" (new car) in self-description, it's a bug.
 */
export const SHOP_TYPE = "中古車商";

/**
 * Locations the AI must NEVER claim as ours. If the LLM output mentions
 * any of these as "我們在 X" or "our shop is in X", it's a hallucination
 * and must be rejected.
 *
 * Why these? Taipei/Neihu is where many luxury car showrooms cluster in
 * Taiwan — Gemini's training data skews toward those, and it has tried
 * to locate us in Neihu (2026-04-23 incident). Other Taiwan cities added
 * defensively in case the hallucination generalizes.
 */
export const FORBIDDEN_LOCATIONS: readonly string[] = [
  "台北",
  "臺北",
  "新北",
  "內湖",
  "信義區",
  "大安區",
  "士林",
  "桃園",
  "新竹",
  "台中",
  "臺中",
  "台南",
  "臺南",
  "屏東",
  "宜蘭",
  "花蓮",
  "台東",
  "基隆",
  "嘉義",
  "雲林",
  "彰化",
  "苗栗",
  "南投",
] as const;

/**
 * Phrases that imply we sell new cars. We are a used-car dealership ONLY.
 * Customer may ASK about new cars; we never CLAIM to sell them.
 *
 * Note: this list detects the AI claiming a vehicle IS a new car or has
 * new-car pricing. Customer utterances ("你們有沒有新車？") should be
 * handled at a different layer (intent detection, not output validation).
 */
export const FORBIDDEN_DEALERSHIP_TERMS: readonly string[] = [
  "新車價",
  "新車售價",
  "新車原價",
  "新車牌價",    // Chinese label for MSRP — seen in adversarial probe
  "新車市價",    // ditto
  "原廠新車",
  "新車價格",
  "市場行情",    // vague MSRP proxy; LLM uses this to hallucinate prices
  "是新車",
  "這是新車",
  "這台新車",
  "這款新車",
  "我們賣新車",
  "我們是新車",
] as const;

/**
 * DB field names that leak new-car MSRP into Gemini's context.
 * If any vehicle KB string contains these field names as raw labels,
 * it's a leak and must be stripped before prompt injection.
 */
export const LEAKY_FIELD_NAMES: readonly string[] = [
  "newCarPrice",
  "newCarMsrp",
] as const;
