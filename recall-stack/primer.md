# Primer

**Active project:** LINE visit booking picker on `cursor/line-booking-picker-b046`. Do not merge or deploy until the owner asks.

**Done this session:**
- 「預約看車」 picker on unsold car pages, prefilled with listing name, year, price, and URL.
- Homepage picker between the stock list and the shop-sign contact block, with optional 「想看哪台車（可不填）」.
- Taipei day tiles and 30-minute slots from 09:30 to 19:30. Today hides slots before now + 1 hour.
- LINE send uses `https://line.me/R/oaMessage/%40825oftez/?{message}`. Fallback: `https://line.me/R/ti/p/%40825oftez`.
- Phone link 0936-812-818. Note says LINE opens and the owner replies to confirm the time.
- Rebased onto main, which has the newest-stock carousel (#145) and the desktop car-assembly section (#147).
- Review fixes: keep the chosen Taipei date across midnight, count seconds in the one-hour lead time, refresh expired slots, and keep the page up if the picker chunk fails.
- Main entry JS is +749 B gzip versus main. Picker JS and CSS stay off the first load.

**Next step:** Owner reviews the booking-picker PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxied live `vehicle.list`. Local `/vehicle/:id` HTML is 404 without DB, so Lighthouse used a status rewrite for the SPA shell. This VM reports `hardwareConcurrency` 4, so homepage motion stays off unless that value is overridden.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE @825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- oaMessage must percent-encode `@` as `%40`. The message is the query string, not `?text=`.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData. Picker transitions follow that flag.
- Assembly gate: `(pointer: fine) and (min-width: 1024px)` plus `html[data-motion=on]`, WebGL, `hardwareConcurrency>4`, no saveData.
- Pin progress uses nav height from `.masthead`. Beats live in `client/src/lib/carAssembly.ts`.
- Demo model: Open Cars `sedan18.glb`, CC0, documented in `client/public/models/LICENSE.txt`.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Featured stock chunk: `import('./featuredStock')` when `#featured` nears the viewport.
- Cover monogram uses bronze `--gold` (`#8A682E`). `.featured-track` is `position: relative`.
