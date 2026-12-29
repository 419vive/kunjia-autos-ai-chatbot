# Primer

**Active project:** 崑家汽車 nationwide SEO/AEO/GEO Phase 1 on `cursor/taiwan-seo-traffic-engine-ae54`. Do not merge until the owner asks.

**Done this session:**
- `/tax-transfer-calculator`: 2027 自用小客車牌照稅、燃料費、過戶規費與按日分攤試算。
- `/models` and 12 `/models/:slug` guides from `shared/carModelsData.ts`.
- Server title/description/canonical, WebApplication + FAQPage + BreadcrumbList JSON-LD, crawler `<noscript>`, sitemap, inner-page footer links.
- Unknown `/models/:slug` returns HTTP 404 + `noindex, follow`.
- Merged #132 so `/blog/used-car-inspection-cost` and `/loan-calculator` keep their 2027 ranking-attack titles, FAQs, and crawler HTML.
- Review fixes: model tax CTA passes cc/fuel, calculator defaults to 2027-01-01, taxes labeled by representative displacement, unknown model slugs skip inventory reads.

**Next step:** Owner reviews the Phase 1 PR. Do not merge or deploy unless asked.

**Blockers:** Local `vehicle.list` needs a working DATABASE_URL; SEO HTML does not. Full `npm test` still has pre-existing failures unrelated to these pages.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Tax tables live in `shared/taiwanCarTax.ts`. Model guides live in `shared/carModelsData.ts`. Ranking-attack copy lives in `shared/rankingAttackSeo.ts`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
- Inspection-cost article still cites 監理所 ~200 元、第三方 1,500–3,000 元、巨鎧 1,800–2,800 元、SGS 2,500–3,500 元.
