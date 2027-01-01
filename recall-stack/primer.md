# Primer

**Active project:** Remove the homepage 3D car assembly on `cursor/remove-car-assembly-9bf6`. Do not merge or deploy until the owner asks.

**Done this session:**
- Removed the assembly section, autoplay, Three.js scene, fallback images, `family-sedan.glb`, studio HDRI, related CSS and tests, and the unused `three` dependency.
- Homepage flow is hero, then the stock list area, then the rest. `#stock` stays the in-stock anchor.
- Branch is based on latest `main`, including `/kaohsiung-used-cars` and the LINE visit booking picker.
- A Kaohsiung night-drive hero video is deferred to a later PR.

**Next step:** Owner reviews the removal PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms (site/union 0936-812-818, carbesold 0956-607-498, 8891 0938-056-367; hours also differ). Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview `vehicle.list` may return 0 cars.

**Key knowledge:**
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00 until the owner confirms.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- oaMessage must percent-encode `@` as `%40`. The message is the query string, not `?text=`.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Landing copy: `kun-auto-chatbot/shared/kaohsiungUsedCars.ts`.
