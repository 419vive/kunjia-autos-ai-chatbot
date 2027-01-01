# Primer

**Active project:** Mobile homepage scroll effects on `cursor/mobile-scroll-effects-30fd`, merged with main `6f91cdf` (includes the LINE booking picker and the design-rules document). Do not merge or deploy from this agent unless the owner asks.

**Done this session:**
- Added a CTA band after featured stock: three safe lines, live unsold count, tap-to-`#stock`.
- Line reveal runs one line at a time. Count-up goes 0→N in 800ms when visible. Photos scale 1.08→1.0 with fade. Sticky 「LINE 詢問」 shines once after the stock list, then at most once per 30s, max 3 per visit.
- CSS `view()` handles photos when supported. One IntersectionObserver is the fallback. Motion chunk is lazy. Reduced motion and no-JS show the final state.
- Kept the booking picker, phone glide, assembly autoplay, `/kaohsiung-used-cars`, and `kun-auto-chatbot/DESIGN.md` from main.
- CTA hours and address read `SHOP_NAP`.

**Next step:** Push the merged branch and wait for CI. Do not merge or deploy from this agent. Do not merge #115 or #120.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses a local MariaDB. This VM reports `hardwareConcurrency` 4, so older motion stays off unless that value is overridden. New homepage effects ignore that low-end gate and follow `prefers-reduced-motion` only.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00 until the owner confirms.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Homepage scroller on phones is `.home-stage`, not `window`.
- `vehicle.list` returns available cars. Count-up uses that unsold count.
- CTA copy stays factual: LINE, hours, address, real photos. No inspection, certification, fee, or founding claims in the new band.
- Homepage LINE prefill: `我想了解這台 ${brand} ${model} ${modelYear}年款 ${price}` in `client/src/lib/homeLineInquiry.ts`.
- oaMessage must percent-encode `@` as `%40`. The message is the query string, not `?text=`.
- Phone glide gate: `(pointer: fine) and (min-width: 1024px)`, not reduced motion, `html[data-motion=on]`.
- Assembly autoplay gate: desktop pointer, width >= 1024, `html[data-motion=on]`, pin visibility >= 0.6, first visit.
- Assembly gate: `(pointer: fine) and (min-width: 1024px)` plus `html[data-motion=on]`, WebGL, `hardwareConcurrency>4`, no saveData.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- LINE green stays on LINE CTAs. Count number uses `--gold`. Cover monogram uses bronze `--gold` (`#8A682E`). Homepage gold accent is `#FFC233`.
- Landing copy: `kun-auto-chatbot/shared/kaohsiungUsedCars.ts`.
