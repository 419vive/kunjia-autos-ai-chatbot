/**
 * Taiwan 自用小客車 tax tables — single source of truth for the calculator,
 * model guides, and crawler HTML.
 *
 * 牌照稅: 使用牌照稅法附表一（財政部）
 * 燃料費: 公路使用養護安全管理費費額表（原汽車燃料使用費；2026 年起改名，費額不變）
 * 純電動車: 牌照稅地方政府得免徵至 2030-12-31；燃料費免徵。油電車依排氣量比照汽油。
 */

export type FuelKind = "gasoline" | "hybrid" | "diesel" | "electric";

export interface DisplacementBracket {
  id: string;
  label: string;
  minCc: number;
  maxCc: number | null;
  licenseTax: number;
  fuelGasoline: number;
  fuelDiesel: number;
}

export const DISPLACEMENT_BRACKETS: DisplacementBracket[] = [
  { id: "le-500", label: "500cc以下", minCc: 0, maxCc: 500, licenseTax: 1620, fuelGasoline: 2160, fuelDiesel: 1296 },
  { id: "501-600", label: "501–600cc", minCc: 501, maxCc: 600, licenseTax: 2160, fuelGasoline: 2880, fuelDiesel: 1728 },
  { id: "601-1200", label: "601–1200cc", minCc: 601, maxCc: 1200, licenseTax: 4320, fuelGasoline: 4320, fuelDiesel: 2592 },
  { id: "1201-1800", label: "1201–1800cc", minCc: 1201, maxCc: 1800, licenseTax: 7120, fuelGasoline: 4800, fuelDiesel: 2880 },
  { id: "1801-2400", label: "1801–2400cc", minCc: 1801, maxCc: 2400, licenseTax: 11230, fuelGasoline: 6180, fuelDiesel: 3708 },
  { id: "2401-3000", label: "2401–3000cc", minCc: 2401, maxCc: 3000, licenseTax: 15210, fuelGasoline: 7200, fuelDiesel: 4320 },
  { id: "3001-3600", label: "3001–3600cc", minCc: 3001, maxCc: 3600, licenseTax: 28220, fuelGasoline: 8640, fuelDiesel: 5184 },
  { id: "3601-4200", label: "3601–4200cc", minCc: 3601, maxCc: 4200, licenseTax: 28220, fuelGasoline: 9810, fuelDiesel: 5886 },
  { id: "4201-4800", label: "4201–4800cc", minCc: 4201, maxCc: 4800, licenseTax: 46170, fuelGasoline: 11220, fuelDiesel: 6732 },
  { id: "4801-5400", label: "4801–5400cc", minCc: 4801, maxCc: 5400, licenseTax: 46170, fuelGasoline: 12180, fuelDiesel: 7308 },
  { id: "5401-6000", label: "5401–6000cc", minCc: 5401, maxCc: 6000, licenseTax: 69690, fuelGasoline: 13080, fuelDiesel: 7848 },
  { id: "6001-6600", label: "6001–6600cc", minCc: 6001, maxCc: 6600, licenseTax: 69690, fuelGasoline: 13950, fuelDiesel: 8370 },
  { id: "6601-7200", label: "6601–7200cc", minCc: 6601, maxCc: 7200, licenseTax: 117000, fuelGasoline: 14910, fuelDiesel: 8946 },
  { id: "7201-7800", label: "7201–7800cc", minCc: 7201, maxCc: 7800, licenseTax: 117000, fuelGasoline: 15720, fuelDiesel: 9432 },
  { id: "7801-up", label: "7801cc以上", minCc: 7801, maxCc: null, licenseTax: 151200, fuelGasoline: 15720, fuelDiesel: 9432 },
];

/** Common used-car scan table: 501–3600cc so 600cc lookups are included. */
export const COMMON_REFERENCE_BRACKETS = DISPLACEMENT_BRACKETS.filter(
  (b) => b.minCc >= 501 && (b.maxCc ?? 99999) <= 3600,
);

export const TRANSFER_FEES = {
  registrationCert: 200,
  newPlates: 600,
  inspectionOver10Years: 450,
} as const;

export const TAX_CALCULATOR_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "中古車過戶要帶什麼？",
    a: "買賣雙方身分證正本、印章、行車執照、原新領牌照登記書車主聯，以及新車主名下有效期間 30 日以上的強制汽車責任保險證。若委託汽車買賣業以外的人代辦，還需另備雙證件。欠稅、罰鍰與動產擔保須先結清。",
  },
  {
    q: "過戶當年的牌照稅與燃料費誰出？",
    a: "實務上多依過戶日按當年剩餘天數比例分攤：過戶日前由賣方負擔，過戶日起至 12 月 31 日由買方負擔。若賣方已繳清全年稅費，買方通常把剩餘天數對應的金額補給賣方。實際約定以買賣合約為準。",
  },
  {
    q: "幾年的車過戶要驗車？",
    a: "汽車出廠滿 10 年，辦理轉讓過戶前須先完成臨時檢驗合格。過戶日前 3 個月內已有定期檢驗或臨時檢驗合格紀錄者，可免再驗。單純過戶臨時檢驗依監理所規定可能免收檢驗費；若與定期檢驗併辦，小型汽車檢驗費為 450 元。",
  },
  {
    q: "1800cc、2000cc、2400cc 一年稅金多少？",
    a: "自用小客車汽油／油電：1800cc 屬 1201–1800cc，牌照稅 7,120 元＋燃料費 4,800 元，合計 11,920 元。2000cc 與 2400cc 同屬 1801–2400cc，牌照稅 11,230 元＋燃料費 6,180 元，合計 17,410 元。柴油車燃料費較低，請改選柴油對照。",
  },
  {
    q: "高雄買中古車怎麼過戶？",
    a: "可至高雄市區監理所或任一公路監理機關辦理。備妥證件、繳清稅費、確認強制險已過戶到新車主名下後，換發行照規費 200 元；若同時換領新車牌另加 600 元。崑家汽車位於高雄市三民區大順二路269號，可協助代辦過戶，電話 0936-812-818，LINE @825oftez，每日 09:30–20:00。",
  },
];

export function findBracketByCc(cc: number): DisplacementBracket | null {
  if (!Number.isFinite(cc) || cc <= 0) return null;
  return DISPLACEMENT_BRACKETS.find((b) => cc >= b.minCc && (b.maxCc == null || cc <= b.maxCc)) ?? null;
}

export function annualTaxesFor(cc: number, fuel: FuelKind): {
  bracket: DisplacementBracket | null;
  licenseTax: number;
  fuelFee: number;
  total: number;
  electricExempt: boolean;
} {
  if (fuel === "electric") {
    return { bracket: null, licenseTax: 0, fuelFee: 0, total: 0, electricExempt: true };
  }
  const bracket = findBracketByCc(cc);
  if (!bracket) {
    return { bracket: null, licenseTax: 0, fuelFee: 0, total: 0, electricExempt: false };
  }
  const fuelFee = fuel === "diesel" ? bracket.fuelDiesel : bracket.fuelGasoline;
  return {
    bracket,
    licenseTax: bracket.licenseTax,
    fuelFee,
    total: bracket.licenseTax + fuelFee,
    electricExempt: false,
  };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

/** Remaining days from the transfer date through 31 Dec, inclusive. */
export function remainingDaysInclusive(year: number, month: number, day: number): number {
  const start = Date.UTC(year, month - 1, day);
  const end = Date.UTC(year, 11, 31);
  if (Number.isNaN(start) || month < 1 || month > 12 || day < 1 || day > 31) return 0;
  const probe = new Date(start);
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return 0;
  }
  return Math.round((end - start) / 86_400_000) + 1;
}

export function prorateAnnual(annual: number, year: number, month: number, day: number): {
  daysInYear: number;
  remainingDays: number;
  buyerShare: number;
  sellerShare: number;
} {
  const totalDays = daysInYear(year);
  const remainingDays = remainingDaysInclusive(year, month, day);
  const buyerShare = remainingDays <= 0 ? 0 : Math.round((annual * remainingDays) / totalDays);
  return {
    daysInYear: totalDays,
    remainingDays,
    buyerShare,
    sellerShare: Math.max(0, annual - buyerShare),
  };
}

export interface TransferCostInput {
  displacementCc: number;
  fuel: FuelKind;
  year: number;
  month: number;
  day: number;
  replacePlates: boolean;
  vehicleAgeYears: number;
  chargeInspectionFee: boolean;
}

export interface TransferCostResult {
  licenseTax: number;
  fuelFee: number;
  annualTotal: number;
  electricExempt: boolean;
  bracketLabel: string;
  remainingDays: number;
  daysInYear: number;
  buyerLicenseShare: number;
  sellerLicenseShare: number;
  buyerFuelShare: number;
  sellerFuelShare: number;
  registrationCert: number;
  plateFee: number;
  inspectionFee: number;
  needsInspection: boolean;
  buyerCashAtTransfer: number;
}

export function clampTaxYear(year: number): number {
  if (!Number.isFinite(year)) return 2027;
  return Math.min(2030, Math.max(2026, Math.round(year)));
}

export function clampVehicleAge(age: number): number {
  if (!Number.isFinite(age)) return 0;
  return Math.min(40, Math.max(0, Math.round(age)));
}

export function calculateTransferCost(input: TransferCostInput): TransferCostResult | null {
  const year = clampTaxYear(input.year);
  const vehicleAgeYears = clampVehicleAge(input.vehicleAgeYears);
  const taxes = annualTaxesFor(input.displacementCc, input.fuel);
  if (input.fuel !== "electric" && !taxes.bracket) return null;
  const licenseProrate = prorateAnnual(taxes.licenseTax, year, input.month, input.day);
  const fuelProrate = prorateAnnual(taxes.fuelFee, year, input.month, input.day);
  if (licenseProrate.remainingDays <= 0) return null;

  const needsInspection = vehicleAgeYears >= 10;
  const plateFee = input.replacePlates ? TRANSFER_FEES.newPlates : 0;
  const inspectionFee = needsInspection && input.chargeInspectionFee ? TRANSFER_FEES.inspectionOver10Years : 0;
  const registrationCert = TRANSFER_FEES.registrationCert;

  return {
    licenseTax: taxes.licenseTax,
    fuelFee: taxes.fuelFee,
    annualTotal: taxes.total,
    electricExempt: taxes.electricExempt,
    bracketLabel: taxes.bracket?.label ?? "純電動車（免徵）",
    remainingDays: licenseProrate.remainingDays,
    daysInYear: licenseProrate.daysInYear,
    buyerLicenseShare: licenseProrate.buyerShare,
    sellerLicenseShare: licenseProrate.sellerShare,
    buyerFuelShare: fuelProrate.buyerShare,
    sellerFuelShare: fuelProrate.sellerShare,
    registrationCert,
    plateFee,
    inspectionFee,
    needsInspection,
    buyerCashAtTransfer:
      licenseProrate.buyerShare + fuelProrate.buyerShare + registrationCert + plateFee + inspectionFee,
  };
}

export function formatTwd(amount: number): string {
  return amount.toLocaleString("zh-TW");
}
