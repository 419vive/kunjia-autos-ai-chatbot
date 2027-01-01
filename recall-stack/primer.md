# Primer

**Active project:** Stock card grid on `cursor/stock-card-grid-3ab3`, rebased onto main `6072d61`. Do not merge or deploy until the owner asks.

**Done this session:**
- Rebased onto main `6072d61`. Kept the vehicle gallery, cinematic chapters, featured showcase, and desktop effects including stock-card tilt.
- Homepage `#stock` and list-page `VehicleListCard` grids: 1 column on phones, 2 from 768px, 3 from 1024px.
- Each card shows a 4:3 photo, brand, model, bronze price, and `年式 · 里程 · 外裝 · 排氣量`.
- Main action is 「LINE 詢問這台車」. Homepage also keeps 「看詳細」 and 「加入比較」.
- Fine-pointer hover and `:focus-within` draw a 2px `--accent-pop` outline and a soft gold glow in 180ms. Touch layouts skip that hover.
- Desktop hover or keyboard focus on an in-stock card shows that card's pre-rendered LINE bubble immediately.
- The gliding phone stays removed.
- Typecheck, focused tests, production build, and smoke 8/8 passed. Entry gzip +243 B versus `6072d61`. Mobile Lighthouse medians stayed inside the budget.

**Next step:** Owner review of PR #153. Do not merge or deploy unless asked. Do not merge PRs #115 or #120. Versus main `6072d61`, entry gzip is +243 B. Homepage mobile medians: perf 45→48, LCP 15840→15832, TBT 568→566, CLS 0.0006. Brand medians: perf 53→53, LCP 18554→18590, TBT 377→345, CLS 0.

**Blockers:** Full `npm test` still has pre-existing failures. This VM reports `hardwareConcurrency` 4, so decorative motion stays off unless that value is overridden. The LINE bubble does not depend on `data-motion`.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Homepage order is CineRail, DriveHero, WalkInShowroom, southern-dealer GSC answer, WelcomeBack, FeaturedAccordion, MobileCtaBand, desktop arrivals, filters, then `#stock`.
- Homepage LINE prefill: `我想了解這台 ${brand} ${model} ${modelYear}年款 ${price}` in `client/src/lib/homeLineInquiry.ts`.
- List-page LINE prefill: `我想了解這台 ${brand} ${model} ${year}年 ${price}` in `client/src/lib/listLineInquiry.ts`.
- LINE bubble gate: `(hover: hover) and (pointer: fine) and (min-width: 1024px)`, not reduced motion.
- Desktop effects gate: `(pointer: fine) and (min-width: 1024px)`, then `effects/boot`.
- Gold accent is `#FFC233` via `--accent-pop`.
- Production URL stays `https://claude-code-remote-production.up.railway.app`.
