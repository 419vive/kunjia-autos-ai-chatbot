# Primer

**Active project:** Homepage cinematic chapters on `cursor/homepage-cine-chapters-5461`, rebased onto main `6199e69`. Draft PR only. Do not merge or deploy unless the owner asks. Do not merge #115 or #120. Do not change Railway settings or env vars.

**Done this session:**
- Reused DriveHero, WalkInShowroom, MobileCtaBand, and FeaturedAccordion for cinematic chapters.
- Desktop fine-pointer + motion: H1 fly-through, chapter headlines, corner rail 夜景 → 店面 → 看車, showroom photo push-in, word-by-word statement, split featured wipe.
- Phone, coarse pointer, reduced motion, and Save-Data: static hero, swipe featured carousel, full statement at 16px+.
- Visit chapter and hours/address read `SHOP_NAP`. Featured LINE button is prefilled per car. No AI images, no fake speedometer.
- Motion stays in lazy `heroDriveScrub` and `cineMotion`. `FeaturedAccordion` is lazy so entry JS stays within +1 KB gzip.
- Rebased onto main `6199e69` and kept the vehicle listing-photo gallery from #160.

**Next step:** Finish rebase checks, push, and wait for CI. Owner reviews the draft PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures. Local preview has no database, so `vehicle.list` returns 0 cars unless a capture mocks inventory. Local dummy DB cannot render `/vehicle/:id`. 8891 photos have no smaller srcset variants. This VM reports `hardwareConcurrency` 4.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`. `#FFC233` is homepage-only.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`.
- Gallery code: `client/src/components/VehiclePhotoGallery.tsx`, `client/src/vehicle-gallery.css`, `client/src/lib/vehicleGallery.ts`.
- Vehicle SEO preload rewrite: `server/seo.ts`.
- LINE helper: `client/src/lib/homeLineInquiry.ts`.
- Production URL stays `https://claude-code-remote-production.up.railway.app`.
- Homepage order is DriveHero, WalkInShowroom, southern-dealer GSC answer, WelcomeBack, FeaturedAccordion, MobileCtaBand, filters, then `#stock`.
- Cine gate: width >= 768, fine pointer, no reduced motion, no Save-Data. Same gate as the hero scrub.
- Main entry JS budget is +1 KB gzip versus the PR base. Chapter math that paints motion stays out of the entry chunk. Gallery stays in the vehicle route chunk.
- Dark cinematic surfaces are hero, showroom, and statement. Lower page stays `#F8F6F1`.
- The homepage 3D car assembly is removed. Do not re-add `CarAssemblySection`, `assemblyAutoplay`, or Three.js assets.
