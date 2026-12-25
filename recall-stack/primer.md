# Primer

**Active project:** 崑家汽車 SEO / AEO / GEO fixes on `cursor/seo-aeo-geo-optimizations-991d`. Do not merge until the owner asks.

**Done this session:**
- Inner pages now ship page-specific crawler HTML in `<noscript>` for vehicles, blog, FAQ, about, booking, valuation, brand, area, and price routes.
- Unknown routes, missing vehicles/blog posts, and unknown brand slugs return HTTP 404 + `noindex, follow`.
- `/og-default.jpg` is a real JPEG; favicon SVG/PNG added; Umami `%VITE_ANALYTICS_ENDPOINT%` placeholder removed.
- Dead SUM URL removed from JSON-LD `sameAs`. Railway URL, phone `0936-812-818`, and hours `每日 09:30–20:00` unchanged.
- Sitemap includes `/about`, `/media`, `/car-valuation`, and area pages. Zero-stock brand pages are `noindex`. Sold cars keep `【已售出】`, `SoldOut`, and no booking FAQ.

**Next step:** Owner reviews the SEO PR. Do not merge or deploy unless asked.

**Blockers:** Local `npm test` still has 29 pre-existing failures (LINE secrets, intent/flex copy, `vehicle.list` shape). SEO tests 11/11 pass.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Warm-paper showroom and PR #124/#125 UI stay intact. Crawler HTML lives in `<noscript>` so React hydration is unaffected.
- Live inventory is the 8891 list. Sold Mazda CX-30 remains `/vehicle/2`.
