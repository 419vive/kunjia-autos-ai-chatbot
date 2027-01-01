# Primer

**Active project:** GSC long-question answers on `cursor/gsc-long-question-answers-8748`. Latest main is merged in. Do not merge or deploy unless the owner asks.

**Done this session:**
- Merged main at `6f91cdf` (PRs #145–#157) into the GSC answers branch.
- Kept homepage assembly, booking picker, Kaohsiung GEO page, `SHOP_NAP`, and `DESIGN.md`.
- Kept the five Search Console answers, FAQs, and FAQPage JSON-LD.
- Southern-dealer copy now reads store name, address, hours, and phone from `SHOP_NAP`.
- Homepage answer is in `shared/southernDealerSeo.ts` so entry JS stays within +1 KB gzip versus main.

**Next step:** Push the resolved branch, wait for CI. Do not merge unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests).

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00.
- Founding year 1986, years in business, and third-party certification on existing copy are confirmed and may stay.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Shared GSC copy lives in `kun-auto-chatbot/shared/rankingAttackSeo.ts`.
- LINE green is reserved for LINE elements. Warm-paper tokens stay in `index.css`. Homepage gold accent is `#FFC233`.
- Main entry JS budget is + ≤ 1 KB gzip versus main.
