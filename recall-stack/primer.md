# Primer

**Active project:** Homepage night-drive hero on `cursor/homepage-hero-drive-e543`, with main `059725a` merged in. Draft PR only. Do not merge or deploy unless the owner asks. Do not merge #115 or #120. Do not change Railway settings or env vars.

**Done this session:**
- Added the night-drive hero at the top of the homepage from `/hero/` assets.
- Desktop fine-pointer + motion: sticky 150vh scroll scrub, lazy `heroDriveScrub` chunk, webm then mp4.
- Phone, coarse pointer, reduced motion, and Save-Data: still image only, no video download.
- Overlay copy reads `SHOP_NAP`. Walk-in heading is now `h2` so the hero owns the page `h1`.
- End of the desktop scrub scales the last frame, fades it as the pin releases, and raises the `#stock` heading plus the first card row. Reduced motion skips that transition.
- Phone `#stock` scroll margin clears the sticky filter bar after 「看在售車輛」.
- Merged main `059725a`. Kept the southern-dealer GSC answer after the walk-in showroom.

**Next step:** Owner reviews the draft PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures. Local preview has no database, so `vehicle.list` returns 0 cars unless a capture mocks inventory. This VM reports `hardwareConcurrency` 4.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`.
- Production URL stays `https://claude-code-remote-production.up.railway.app`.
- Homepage order is DriveHero, WalkInShowroom, southern-dealer GSC answer, WelcomeBack, FeaturedAccordion, MobileCtaBand, filters, then `#stock`.
- Hero scrub gate: width >= 768, fine pointer, no reduced motion, no Save-Data. It does not use the 4-core `allowUiMotion()` gate.
- Main entry JS budget is +1 KB gzip versus the PR base. Scrub stays out of the entry chunk.
- Shared GSC copy lives in `kun-auto-chatbot/shared/rankingAttackSeo.ts`. Homepage answer lives in `shared/southernDealerSeo.ts`.
- The homepage 3D car assembly is removed. Do not re-add `CarAssemblySection`, `assemblyAutoplay`, or Three.js assets.
