# Primer

**Active project:** 崑家汽車 inspection-cost internal links on `cursor/inspection-cost-internal-links-678d`. Do not merge or deploy until the owner asks.

**Done this session:**
- `/blog/used-car-inspection-cost`: added 「看完費用，下一步」 with SSR `<a href>` links (LINE prefill, `/car-valuation`, `/loan-calculator`, accident-car and third-party guides).
- Added FAQ 「認證報告上的事故等級 A/B/C 怎麼看？要不要買？」 to visible Q&A and FAQPage JSON-LD.
- Fixed crawler FAQ duplication: article HTML is emitted once in `<noscript>`; FAQPage JSON-LD stays single.
- LINE CTA uses existing `https://page.line.me/825oftez?openQrCodeReader=false&msg=` pattern, not `oaMessage`.

**Next step:** Owner reviews the inspection-cost PR. Do not merge or deploy unless asked.

**Blockers:** Local `vehicle.list` needs a working DATABASE_URL; SEO HTML does not. Full `npm test` still has pre-existing failures unrelated to these pages.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Ranking-attack copy lives in `shared/rankingAttackSeo.ts`. Inspection-cost crawler HTML is in `server/seoCrawlerHtml.ts`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
- Inspection-cost article still cites 監理所 ~200 元、第三方 1,500–3,000 元、巨鎧 1,800–2,800 元、SGS 2,500–3,500 元.
