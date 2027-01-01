# Primer

**Active project:** LINE visit booking picker on `cursor/line-booking-picker-b046`. Owner approved the merge, but this branch still must not be merged or deployed from here.

**Done this session:**
- 「預約看車」 picker on unsold car pages, prefilled with listing name, year, price, and URL.
- Homepage picker between the stock list and the shop-sign contact block, with optional 「想看哪台車（可不填）」.
- Taipei day tiles and 30-minute slots. Today hides slots before now + 1 hour.
- LINE send uses `https://line.me/R/oaMessage/%40825oftez/?{message}`. Fallback: `https://line.me/R/ti/p/%40825oftez`.
- Merged latest main, including PRs #147–#155: assembly autoplay, stock phone glide, and `/kaohsiung-used-cars`.
- Picker hours and phone read `SHOP_NAP`. Main entry JS is +765 B gzip versus main `6bace69`.

**Next step:** Push the merged branch and wait for CI. Do not merge or deploy from this agent.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxy live `vehicle.list`.

**Key knowledge:**
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00 until the owner confirms.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- oaMessage must percent-encode `@` as `%40`. The message is the query string, not `?text=`.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Assembly autoplay gate: desktop pointer, width >= 1024, `html[data-motion=on]`, pin visibility >= 0.6, first visit.
- Landing copy: `kun-auto-chatbot/shared/kaohsiungUsedCars.ts`.
