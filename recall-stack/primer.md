# Primer

**Active project:** Mobile homepage scroll effects on `cursor/mobile-scroll-effects-30fd`, merged with main `d284f13` (includes #150 phone glide, #152 assembly autoplay, and #154 autoplay review fixes). Do not merge or deploy until the owner asks.

**Done this session:**
- Added a CTA band after featured stock: three safe lines, live unsold count, tap-to-`#stock`.
- Line reveal runs one line at a time. Count-up goes 0→N in 800ms when visible. Photos scale 1.08→1.0 with fade. Sticky 「LINE 詢問」 shines once after the stock list, then at most once per 30s, max 3 per visit.
- CSS `view()` handles photos when supported. One IntersectionObserver is the fallback. Motion chunk is lazy. Reduced motion and no-JS show the final state.
- Kept desktop phone glide and assembly autoplay from main. Left HomeVehicleCard, StickyBookingBar, and main.tsx untouched by this PR.
- Blocked session storage still allows autoplay and the skip button. A hidden tab cancels the pending scroll and leaves the finished assembly until the next scroll.

**Next step:** Owner reviews the mobile-scroll-effects PR. Do not merge or deploy unless asked. Do not merge #115 or #120.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB. This VM reports `hardwareConcurrency` 4, so older motion stays off unless that value is overridden. New homepage effects ignore that low-end gate and follow `prefers-reduced-motion` only.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Homepage scroller on phones is `.home-stage`, not `window`.
- `vehicle.list` returns available cars. Count-up uses that unsold count.
- CTA copy stays factual: LINE, hours, address, real photos. No inspection, certification, fee, or founding claims in the new band.
- Homepage LINE prefill: `我想了解這台 ${brand} ${model} ${modelYear}年款 ${price}` in `client/src/lib/homeLineInquiry.ts`.
- Phone glide gate: `(pointer: fine) and (min-width: 1024px)`, not reduced motion, `html[data-motion=on]`.
- Assembly autoplay gate: desktop pointer, width >= 1024, `html[data-motion=on]`, pin visibility >= 0.6, first visit.
- Assembly gate: `(pointer: fine) and (min-width: 1024px)` plus `html[data-motion=on]`, WebGL, `hardwareConcurrency>4`, no saveData.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- LINE green stays on LINE CTAs. Count number uses `--gold`. Cover monogram uses bronze `--gold` (`#8A682E`).
