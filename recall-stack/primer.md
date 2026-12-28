# Primer

**Active project:** 崑家汽車 Week 1 SEO + AEO ranking attack on `cursor/seo-aeo-ranking-attack-ff5a`. Do not merge until the owner asks.

**Done this session:**
- `/blog/used-car-inspection-cost` now uses the 2027 title with Goo / SAVE / SGS, a 5-question FAQPage schema, matching visible Q&A, crawler `<noscript>` FAQ, and a warm-paper CTA to `/` and `/line`.
- `/loan-calculator` now uses the 2027 loan-term title and answers 可貸幾期 / 12～60 期 / 2019 年車款 / 頭期款 in visible FAQ, JSON-LD, and crawler HTML. Calculator UI is unchanged.
- Shared copy lives in `kun-auto-chatbot/shared/rankingAttackSeo.ts`. Existing cited inspection prices stay; Goo / SAVE / YES fees were not invented.
- Phone `0936-812-818`, hours `每日 09:30–20:00`, LINE `@825oftez`, and Railway URL unchanged.

**Next step:** Owner reviews the ranking-attack PR. Do not merge or deploy unless asked.

**Blockers:** Local full `npm test` still has pre-existing failures unrelated to SEO. `npm run check`, `npm run build`, and `npx vitest run server/seo.test.ts` (13/13) passed.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Warm-paper showroom stays intact. Crawler HTML lives in `<noscript>` so React hydration is unaffected.
- Inspection-cost article still cites 監理所 ~200 元、第三方 1,500–3,000 元、巨鎧 1,800–2,800 元、SGS 2,500–3,500 元.
