/**
 * Homepage GSC answer for 「南部二手車行推薦」.
 * Kept separate from rankingAttackSeo so the homepage entry does not
 * pull inspection and loan FAQ copy into the main JS bundle.
 */

import { SHOP_NAP, yearsInBusiness } from "./shopConfig";

export const SOUTHERN_DEALER_QUESTION = "南部二手車行推薦";

export function southernDealerAnswer(): string {
  const years = yearsInBusiness();
  return `南部要找二手車行，可以先認識${SHOP_NAP.name}。我們是高雄三民區的二手車行，1986 年創立，在地經營超過${years}年，店址在${SHOP_NAP.addressPlain}，${SHOP_NAP.hoursPublic}，電話 ${SHOP_NAP.phone}，LINE ${SHOP_NAP.lineId}。來看車可以核對第三方認證報告、里程，以及實車實價。`;
}

export function southernDealerFaq(): { q: string; a: string } {
  return { q: SOUTHERN_DEALER_QUESTION, a: southernDealerAnswer() };
}
