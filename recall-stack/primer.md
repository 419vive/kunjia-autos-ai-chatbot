# Primer

**Active project:** Kaohsiung used-car citation page on `cursor/kaohsiung-used-cars-geo-86c9`. Do not merge or deploy until the owner asks.

**Done this session:**
- Added `/kaohsiung-used-cars` with a quotable direct answer, live inventory summary, FAQ, FAQPage JSON-LD, and server-rendered HTML in `#root`.
- Homepage title/meta/H1 now name 高雄二手車 and 中古車. Homepage H1 is also in the first HTML.
- Published NAP lives in `SHOP_NAP`. Site still uses 0936-812-818 and 每日 09:30–20:00 pending owner confirmation.
- `sameAs` keeps LINE and Google Maps. 8891, carbesold, and Facebook stay TODO comments.
- Rewrote `llms.txt` and `llms-full.txt` around the landing page and current NAP. Sitemap includes the new path. AI crawlers remain allowed.
- Merged latest `main`, including desktop assembly autoplay.

**Next step:** Owner reviews the draft PR and confirms NAP. Do not merge or deploy unless asked. Do not merge PRs #115 or #120.

**Blockers:** NAP is unconfirmed across platforms (site/union 0936-812-818, carbesold 0956-607-498, 8891 0938-056-367; hours also differ). Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local CI preview uses a dummy DATABASE_URL, so inventory is empty there.

**Key knowledge:**
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`.
- Landing copy: `kun-auto-chatbot/shared/kaohsiungUsedCars.ts`.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Assembly autoplay gate: desktop pointer, width >= 1024, `html[data-motion=on]`, pin visibility >= 0.6, first visit.
- Landing offset clears the sticky masthead and the sticky filter bar.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
