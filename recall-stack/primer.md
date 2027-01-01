# Primer

**Active project:** Remove the homepage 3D car assembly on `cursor/remove-car-assembly-9bf6`. Do not merge or deploy until the owner asks.

**Done this session:**
- Removed the assembly section, autoplay, Three.js scene, fallback images, `family-sedan.glb`, studio HDRI, related CSS and tests, and the unused `three` dependency.
- Homepage order is hero, then `WelcomeBack` and `FeaturedAccordion`, then `#stock`, then the booking picker and the rest.
- Branch includes latest `main`: `/kaohsiung-used-cars`, the LINE visit booking picker, and `kun-auto-chatbot/DESIGN.md`.
- A Kaohsiung night-drive hero video is deferred to a later PR.

**Next step:** Owner reviews the removal PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms (site/union 0936-812-818, carbesold 0956-607-498, 8891 0938-056-367; hours also differ). Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview `vehicle.list` may return 0 cars.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00 until the owner confirms.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- LINE green is reserved for LINE elements. Warm-paper tokens stay in `index.css`. Homepage gold accent is `#FFC233`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Landing copy: `kun-auto-chatbot/shared/kaohsiungUsedCars.ts`.
