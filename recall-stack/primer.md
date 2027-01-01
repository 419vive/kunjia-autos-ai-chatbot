# Primer

**Active project:** Stock card grid on `cursor/stock-card-grid-3ab3`, rebasing onto main `6072d61`. Do not merge or deploy until the owner asks.

**Done this session:**
- Rebase in progress onto main `6072d61` (vehicle gallery, cinematic chapters, desktop effects).
- Homepage `#stock` and list-page `VehicleListCard` grids: 1 column on phones, 2 from 768px, 3 from 1024px.
- Each in-stock card pre-renders its LINE message. Desktop hover or focus shows that bubble immediately.
- The gliding phone stays removed. Stock-card tilt, cinematic chapters, and the vehicle gallery stay.

**Next step:** Finish the rebase, then check, build, smoke, and remeasure against `6072d61`. Do not merge or deploy unless asked. Do not merge PRs #115 or #120.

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
